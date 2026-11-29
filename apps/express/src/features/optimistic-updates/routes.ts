import { setTimeout as delay } from "node:timers/promises";
import type {
	InstagramErrorCode,
	InstanceAllocationRequest,
	LikePostRequest,
	Post,
} from "@momo/contracts/optimistic-updates";
import express, { type RequestHandler, Router } from "express";
import { getInitialPostState, getInstagramInstance } from "./data";

/** Mutable post fields retained per instance, without duplicating feed content. */
type PostState = Pick<Post, "liked" | "revision">;

/** Retained outcome of a write; successful retries reconstruct the original snapshot. */
type WriteResult =
	| { status: 200; changes: ReadonlyMap<string, PostState> }
	| {
			status: number;
			body: { error: string; rejected: true; code?: InstagramErrorCode };
	  };

/** Router-private allocation, like changes, expiry, and idempotency bookkeeping. */
type InstanceState = {
	owner: string;
	/** Recent allocation targets mapped to their reset source, or null for creation. */
	allocations: Map<string, string | null>;
	changes: Map<string, PostState>;
	expiresAt: number;
	busy: boolean;
	operations: Map<
		string,
		{ fingerprint: string; result: Promise<WriteResult> }
	>;
};

/**
 * Private allocation, expiry, retry-history, and admission limits; durations use milliseconds.
 * The per-peer instance allowance supports four separate Before/After tab pairs.
 */
const INSTANCE_LIFETIME_MS = 60 * 60 * 1000;
const MAX_INSTANCES = 64;
const MAX_INSTANCES_PER_CLIENT = 8;
const MAX_OPERATIONS = 40;
const MAX_ALLOCATION_REQUESTS = 40;
const REQUEST_WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_CLIENT = 120;
const MAX_TRACKED_CLIENTS = 256;
const MAX_ACTIVE_REQUESTS = 64;
const MAX_ACTIVE_REQUESTS_PER_CLIENT = 8;

/** Validates a client-chosen UUID before allocating any instance state. */
function parseAllocation(value: unknown): InstanceAllocationRequest | null {
	if (
		typeof value !== "object" ||
		value === null ||
		!("instanceId" in value) ||
		typeof value.instanceId !== "string" ||
		!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(
			value.instanceId,
		)
	)
		return null;
	return { instanceId: value.instanceId };
}

/** Validates an untrusted JSON payload and returns only supported like fields. */
function parseLikePost(value: unknown): LikePostRequest | null {
	if (typeof value !== "object" || value === null || Array.isArray(value))
		return null;
	const record = value as Record<string, unknown>;
	if (
		typeof record.postId !== "string" ||
		!record.postId.length ||
		record.postId.length > 40 ||
		typeof record.liked !== "boolean" ||
		typeof record.expectedRevision !== "number" ||
		!Number.isSafeInteger(record.expectedRevision) ||
		record.expectedRevision < 0 ||
		typeof record.operationId !== "string" ||
		!/^[a-zA-Z0-9-]{8,80}$/.test(record.operationId) ||
		typeof record.delayMs !== "number" ||
		!Number.isInteger(record.delayMs) ||
		record.delayMs < 0 ||
		record.delayMs > 5000 ||
		typeof record.reject !== "boolean"
	)
		return null;
	return {
		postId: record.postId,
		liked: record.liked,
		expectedRevision: record.expectedRevision,
		operationId: record.operationId,
		delayMs: record.delayMs,
		reject: record.reject,
	};
}

/** Applies one delayed write after revision checks, retaining a compact result for retries. */
async function performChange(
	state: InstanceState,
	change: LikePostRequest,
): Promise<WriteResult> {
	state.busy = true;
	try {
		await delay(change.delayMs);
		const post =
			state.changes.get(change.postId) ?? getInitialPostState(change.postId);
		if (!post)
			return {
				status: 404,
				body: { error: "Post not found", rejected: true },
			};
		if (post.revision !== change.expectedRevision) {
			return {
				status: 409,
				body: {
					error: "This post changed. Reload the feed before trying again.",
					code: "revision_conflict",
					rejected: true,
				},
			};
		}
		if (change.reject) {
			return {
				status: 422,
				body: {
					error:
						"The demo server rejected this change. Your likes are unchanged.",
					rejected: true,
				},
			};
		}
		state.changes.set(change.postId, {
			liked: change.liked,
			revision: post.revision + 1,
		});
		return { status: 200, changes: new Map(state.changes) };
	} finally {
		state.busy = false;
		state.expiresAt = Date.now() + INSTANCE_LIFETIME_MS;
	}
}

/**
 * Creates an independent Instagram API router with bounded instances and request admission.
 * Public JSON contracts come from @momo/contracts/optimistic-updates.
 * Runtime state belongs to this router instance.
 */
export function createInstagramRouter() {
	const router = Router();
	const instances = new Map<string, InstanceState>();
	const clients = new Map<
		string,
		{ requests: number; resetsAt: number; active: number }
	>();
	let activeRequests = 0;

	/** Reclaims idle instances while preserving any write still in progress. */
	function pruneExpired() {
		for (const [id, state] of instances) {
			if (!state.busy && state.expiresAt < Date.now()) instances.delete(id);
		}
	}

	/**
	 * Enforces peer quotas before body parsing, using the direct socket address.
	 * Throttled retries stay non-definitive because the original write may have committed.
	 */
	const admitRequest: RequestHandler = (request, response, next) => {
		pruneExpired();
		const now = Date.now();
		for (const [id, client] of clients) {
			if (client.resetsAt <= now && client.active === 0) clients.delete(id);
		}
		const owner = request.socket.remoteAddress ?? "unknown";
		let client = clients.get(owner);
		if (!client && clients.size < MAX_TRACKED_CLIENTS) {
			client = { requests: 0, resetsAt: now + REQUEST_WINDOW_MS, active: 0 };
			clients.set(owner, client);
		}
		if (client && client.resetsAt <= now) {
			client.requests = 0;
			client.resetsAt = now + REQUEST_WINDOW_MS;
		}
		if (!client || client.requests >= MAX_REQUESTS_PER_CLIENT) {
			response.set(
				"Retry-After",
				String(
					Math.max(
						1,
						Math.ceil(
							((client?.resetsAt ?? now + REQUEST_WINDOW_MS) - now) / 1000,
						),
					),
				),
			);
			response
				.status(429)
				.json({ error: "Too many demo requests. Try again shortly." });
			return;
		}
		client.requests += 1;
		if (
			activeRequests >= MAX_ACTIVE_REQUESTS ||
			client.active >= MAX_ACTIVE_REQUESTS_PER_CLIENT
		) {
			response
				.set("Retry-After", "1")
				.status(503)
				.json({ error: "Demo is busy. Try again shortly." });
			return;
		}
		activeRequests += 1;
		const admittedClient = client;
		admittedClient.active += 1;
		let released = false;
		/** Releases admission once, whether the response finishes or disconnects. */
		const release = () => {
			if (released) return;
			released = true;
			activeRequests -= 1;
			admittedClient.active -= 1;
		};
		response.once("finish", release);
		response.once("close", release);
		next();
	};

	/** Resolves retained allocation IDs to the live instance, including after later resets. */
	function findAllocation(id: string) {
		for (const [instanceId, state] of instances) {
			if (state.allocations.has(id)) return { instanceId, state };
		}
		return undefined;
	}

	/** Replays a known creation before applying quotas; new allocations require available capacity. */
	const createInstance: RequestHandler = (request, response) => {
		const allocation = parseAllocation(request.body);
		if (!allocation) {
			response
				.status(400)
				.json({ error: "A client-generated instanceId UUID is required" });
			return;
		}
		const existing = findAllocation(allocation.instanceId);
		if (existing) {
			if (existing.state.allocations.get(allocation.instanceId) !== null) {
				response
					.status(409)
					.json({ error: "Instance ID already used for another allocation" });
				return;
			}
			existing.state.expiresAt = Date.now() + INSTANCE_LIFETIME_MS;
			response.json(
				getInstagramInstance(existing.instanceId, existing.state.changes),
			);
			return;
		}

		const owner = request.socket.remoteAddress ?? "unknown";
		const owned = [...instances.values()].filter(
			(state) => state.owner === owner,
		);
		if (
			owned.length >= MAX_INSTANCES_PER_CLIENT ||
			instances.size >= MAX_INSTANCES
		) {
			const candidates =
				owned.length >= MAX_INSTANCES_PER_CLIENT
					? owned
					: [...instances.values()];
			const earliestExpiry = Math.min(
				...candidates.map((state) => state.expiresAt),
			);
			response.set(
				"Retry-After",
				String(Math.max(1, Math.ceil((earliestExpiry - Date.now()) / 1000))),
			);
			response.status(429).json({
				error:
					"Demo instance limit reached. Reuse an instance or try again later.",
			});
			return;
		}
		const id = allocation.instanceId;
		const state: InstanceState = {
			owner,
			allocations: new Map([[id, null]]),
			changes: new Map(),
			expiresAt: Date.now() + INSTANCE_LIFETIME_MS,
			busy: false,
			operations: new Map(),
		};
		instances.set(id, state);
		response.status(201).json(getInstagramInstance(id, state.changes));
	};

	/** Returns the current snapshot and renews the instance inactivity deadline. */
	const readInstance: RequestHandler<{ id: string }> = (request, response) => {
		const state = instances.get(request.params.id);
		if (!state) {
			response.status(404).json({
				error: "This demo instance expired. Start a new demo.",
				code: "instance_expired",
			});
			return;
		}
		state.expiresAt = Date.now() + INSTANCE_LIFETIME_MS;
		response.json(getInstagramInstance(request.params.id, state.changes));
	};

	/** Replays a retained reset, or replaces an idle instance in its existing quota slot. */
	const resetInstance: RequestHandler<{ id: string }> = (request, response) => {
		const allocation = parseAllocation(request.body);
		if (!allocation || allocation.instanceId === request.params.id) {
			response
				.status(400)
				.json({ error: "A new client-generated instanceId UUID is required" });
			return;
		}
		const existing = findAllocation(allocation.instanceId);
		if (existing) {
			if (
				existing.state.allocations.get(allocation.instanceId) !==
				request.params.id
			) {
				response
					.status(409)
					.json({ error: "Instance ID already used for another allocation" });
				return;
			}
			existing.state.expiresAt = Date.now() + INSTANCE_LIFETIME_MS;
			response.json(
				getInstagramInstance(existing.instanceId, existing.state.changes),
			);
			return;
		}

		const state = instances.get(request.params.id);
		if (!state) {
			response.status(404).json({
				error: "This demo instance expired. Start a new demo.",
				code: "instance_expired",
			});
			return;
		}
		if (state.busy) {
			response.status(409).json({ error: "A like change is already pending" });
			return;
		}
		const id = allocation.instanceId;
		state.allocations.set(id, request.params.id);
		if (state.allocations.size > MAX_ALLOCATION_REQUESTS) {
			const oldest = [...state.allocations.keys()].find(
				(key) => state.allocations.get(key) !== null,
			);
			if (oldest) state.allocations.delete(oldest);
		}
		instances.delete(request.params.id);
		state.changes.clear();
		state.operations.clear();
		state.expiresAt = Date.now() + INSTANCE_LIFETIME_MS;
		instances.set(id, state);
		response.json(getInstagramInstance(id, state.changes));
	};

	/**
	 * Validates a like, rejects overlapping writes, and reuses identical operation results.
	 * Reusing an operation ID with another payload is rejected rather than executed.
	 */
	const likePost: RequestHandler<{ id: string }> = async (
		request,
		response,
	) => {
		const state = instances.get(request.params.id);
		const change = parseLikePost(request.body);
		if (!state) {
			response.status(404).json({
				error: "This demo instance expired. Start a new demo.",
				code: "instance_expired",
				rejected: true,
			});
			return;
		}
		if (!change) {
			response
				.status(400)
				.json({ error: "Invalid like change", rejected: true });
			return;
		}
		const fingerprint = JSON.stringify(change);
		const existing = state.operations.get(change.operationId);
		if (existing && existing.fingerprint !== fingerprint) {
			response
				.status(409)
				.json({ error: "Operation ID already used", rejected: true });
			return;
		}
		if (!existing && state.busy) {
			response.status(409).json({
				error: "A like change is already pending",
				rejected: true,
			});
			return;
		}
		if (!existing && state.operations.size >= MAX_OPERATIONS) {
			const oldest = state.operations.keys().next().value;
			if (oldest) state.operations.delete(oldest);
		}
		const operation = existing ?? {
			fingerprint,
			result: performChange(state, change),
		};
		state.operations.set(change.operationId, operation);
		const result = await operation.result;
		response
			.status(result.status)
			.json(
				"changes" in result
					? getInstagramInstance(request.params.id, result.changes)
					: result.body,
			);
	};

	/** Admission must precede JSON buffering and route execution. */
	router.use(admitRequest);
	router.use(express.json({ limit: "16kb" }));
	router.post("/", createInstance);
	router.get("/:id", readInstance);
	router.post("/:id/reset", resetInstance);
	router.patch("/:id/likes", likePost);
	return router;
}
