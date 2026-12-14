import type {
	ArtworkId,
	LikePostRequest,
	PostFeedErrorCode,
	PostFeedInstance,
} from "@momo/contracts/optimistic-updates";
import { randomUUID } from "expo-crypto";
import { artworkAssets } from "@/constants/optimistic-updates/artwork";
import {
	type DemoMode,
	legacyPendingLikeStorageKey,
	legacyReferenceStorageKey,
	pendingLikeStorageKey,
	referenceStorageKey,
} from "@/constants/optimistic-updates/demo";
import { getApiUrl } from "../api-url";
import { requestJson } from "../request-json";

type InstanceReference = { id: string; confirmed: boolean; from?: string };
type PendingLike = { instanceId: string; change: LikePostRequest };
const references = new Map<DemoMode, InstanceReference>();
const pendingLikes = new Map<DemoMode, PendingLike | undefined>();
const uuidPattern =
	/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

/** Classifies API failures so uncertain outcomes retain their pending command for replay. */
export class ApiError extends Error {
	/** Whether the response permits rollback and clearing the pending command. */
	readonly definitive: boolean;
	readonly status: number;
	readonly code?: PostFeedErrorCode;
	constructor(
		message: string,
		status: number,
		definitive: boolean,
		code?: PostFeedErrorCode,
	) {
		super(message);
		this.status = status;
		this.definitive = definitive;
		this.code = code;
	}
}

export function isPostFeedError(error: unknown, code: PostFeedErrorCode) {
	return error instanceof ApiError && error.code === code;
}

function isArtworkId(value: unknown): value is ArtworkId {
	return typeof value === "string" && Object.hasOwn(artworkAssets, value);
}

/** Validates API snapshots and asset IDs before any response enters the query cache. */
function parseInstance(value: unknown): PostFeedInstance {
	if (
		typeof value !== "object" ||
		value === null ||
		!("id" in value) ||
		typeof value.id !== "string" ||
		!("posts" in value) ||
		!Array.isArray(value.posts) ||
		!("artworks" in value) ||
		!Array.isArray(value.artworks) ||
		!value.artworks.every(
			(option: unknown) =>
				typeof option === "object" &&
				option !== null &&
				"id" in option &&
				isArtworkId(option.id) &&
				"title" in option &&
				typeof option.title === "string",
		) ||
		!value.posts.every(
			(post: unknown) =>
				typeof post === "object" &&
				post !== null &&
				"id" in post &&
				typeof post.id === "string" &&
				"author" in post &&
				typeof post.author === "string" &&
				"location" in post &&
				typeof post.location === "string" &&
				"caption" in post &&
				typeof post.caption === "string" &&
				"postedAgo" in post &&
				typeof post.postedAgo === "string" &&
				"artworkId" in post &&
				isArtworkId(post.artworkId) &&
				(!("slideLabels" in post) ||
					(Array.isArray(post.slideLabels) &&
						post.slideLabels.length ===
							(artworkAssets[post.artworkId].slides?.length ?? 1) &&
						post.slideLabels.every(
							(label: unknown) => typeof label === "string",
						))) &&
				"likes" in post &&
				typeof post.likes === "number" &&
				Number.isSafeInteger(post.likes) &&
				post.likes >= 0 &&
				"liked" in post &&
				typeof post.liked === "boolean" &&
				"revision" in post &&
				typeof post.revision === "number" &&
				Number.isSafeInteger(post.revision) &&
				post.revision >= 0,
		)
	)
		throw new Error("Unexpected demo instance response");
	return value as PostFeedInstance;
}

async function requestInstance(
	path: string,
	options: RequestInit,
): Promise<PostFeedInstance> {
	const { response, body } = await requestJson(
		`${getApiUrl()}/api/instagram/instances${path}`,
		options,
	);
	if (!response.ok) {
		const record = typeof body === "object" && body !== null ? body : {};
		throw new ApiError(
			"error" in record && typeof record.error === "string"
				? record.error
				: "The demo API is unavailable",
			response.status,
			"rejected" in record && record.rejected === true,
			"code" in record &&
				(record.code === "instance_expired" ||
					record.code === "revision_conflict")
				? record.code
				: undefined,
		);
	}
	return parseInstance(body);
}

/** Reads a tab value, moving one saved under its legacy key on first read. */
function readTabValue(key: string, legacyKey: string) {
	const storage = window.sessionStorage;
	const value = storage.getItem(key);
	if (value !== null) return value;
	const legacy = storage.getItem(legacyKey);
	if (legacy === null) return null;
	storage.setItem(key, legacy);
	storage.removeItem(legacyKey);
	return legacy;
}

/** Restores a tab reference; pending allocation IDs survive reloads and response loss. */
function readReference(mode: DemoMode): InstanceReference | undefined {
	const existing = references.get(mode);
	if (existing) return existing;
	try {
		if (typeof window === "undefined") return undefined;
		const value: unknown = JSON.parse(
			readTabValue(
				referenceStorageKey(mode),
				legacyReferenceStorageKey(mode),
			) ?? "null",
		);
		if (
			typeof value !== "object" ||
			value === null ||
			!("id" in value) ||
			typeof value.id !== "string" ||
			!uuidPattern.test(value.id) ||
			!("confirmed" in value) ||
			typeof value.confirmed !== "boolean" ||
			("from" in value &&
				(typeof value.from !== "string" || !uuidPattern.test(value.from)))
		)
			return undefined;
		const reference: InstanceReference = {
			id: value.id,
			confirmed: value.confirmed,
			...("from" in value ? { from: value.from as string } : {}),
		};
		references.set(mode, reference);
		return reference;
	} catch {
		return undefined;
	}
}

/** Records the identity before sending an allocation, even when browser storage is unavailable. */
function writeReference(mode: DemoMode, reference: InstanceReference) {
	references.set(mode, reference);
	try {
		if (typeof window !== "undefined")
			window.sessionStorage.setItem(
				referenceStorageKey(mode),
				JSON.stringify(reference),
			);
	} catch {
		return;
	}
}

/** Replays creation/reset with the same target ID; an expired reset starts a new allocation. */
async function allocateInstance(
	mode: DemoMode,
	reference: InstanceReference,
	signal?: AbortSignal,
): Promise<PostFeedInstance> {
	let instance: PostFeedInstance;
	try {
		instance = await requestInstance(
			reference.from ? `/${encodeURIComponent(reference.from)}/reset` : "",
			{
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ instanceId: reference.id }),
				signal,
			},
		);
	} catch (error) {
		if (!reference.from || !isPostFeedError(error, "instance_expired"))
			throw error;
		const fresh = { id: randomUUID(), confirmed: false };
		writeReference(mode, fresh);
		return allocateInstance(mode, fresh, signal);
	}
	const current = readReference(mode);
	if (current?.id === reference.id && !current.confirmed) {
		writeReference(mode, { id: instance.id, confirmed: true });
	}
	return instance;
}

/** Resumes loaded instances; only stale references on initial load recover automatically. */
export async function loadInstance(
	mode: DemoMode,
	id?: string,
	signal?: AbortSignal,
) {
	if (id) return requestInstance(`/${encodeURIComponent(id)}`, { signal });
	await reconcilePendingLike(mode, signal);
	let reference = readReference(mode);
	if (reference?.confirmed) {
		try {
			return await requestInstance(`/${encodeURIComponent(reference.id)}`, {
				signal,
			});
		} catch (error) {
			if (!isPostFeedError(error, "instance_expired")) throw error;
		}
	} else if (reference) return allocateInstance(mode, reference, signal);
	reference = { id: randomUUID(), confirmed: false };
	writeReference(mode, reference);
	return allocateInstance(mode, reference, signal);
}

/** Keeps a pending reset target stable across retries instead of allocating another quota slot. */
export async function restartInstance(mode: DemoMode, id?: string) {
	const existing = readReference(mode);
	if (existing && !existing.confirmed) return allocateInstance(mode, existing);
	const reference = {
		id: randomUUID(),
		confirmed: false,
		...(id ? { from: id } : {}),
	};
	writeReference(mode, reference);
	return allocateInstance(mode, reference);
}

/** Validates the one outstanding like retained for this mode across browser reloads. */
function readPendingLike(mode: DemoMode): PendingLike | undefined {
	if (pendingLikes.has(mode)) return pendingLikes.get(mode);
	try {
		if (typeof window === "undefined") return undefined;
		const value: unknown = JSON.parse(
			readTabValue(
				pendingLikeStorageKey(mode),
				legacyPendingLikeStorageKey(mode),
			) ?? "null",
		);
		if (
			typeof value !== "object" ||
			value === null ||
			!("instanceId" in value) ||
			typeof value.instanceId !== "string" ||
			!uuidPattern.test(value.instanceId) ||
			!("change" in value) ||
			typeof value.change !== "object" ||
			value.change === null
		)
			return undefined;
		const change = value.change;
		if (
			!("postId" in change) ||
			typeof change.postId !== "string" ||
			!change.postId.length ||
			change.postId.length > 40 ||
			!("liked" in change) ||
			typeof change.liked !== "boolean" ||
			!("operationId" in change) ||
			typeof change.operationId !== "string" ||
			!/^[a-zA-Z0-9-]{8,80}$/.test(change.operationId) ||
			!("expectedRevision" in change) ||
			typeof change.expectedRevision !== "number" ||
			!Number.isSafeInteger(change.expectedRevision) ||
			change.expectedRevision < 0 ||
			!("delayMs" in change) ||
			typeof change.delayMs !== "number" ||
			!Number.isInteger(change.delayMs) ||
			change.delayMs < 0 ||
			change.delayMs > 5000 ||
			!("reject" in change) ||
			typeof change.reject !== "boolean"
		)
			return undefined;
		const pending: PendingLike = {
			instanceId: value.instanceId,
			change: {
				postId: change.postId,
				liked: change.liked,
				operationId: change.operationId,
				expectedRevision: change.expectedRevision,
				delayMs: change.delayMs,
				reject: change.reject,
			},
		};
		pendingLikes.set(mode, pending);
		return pending;
	} catch {
		return undefined;
	}
}

/** Updates bounded in-memory bookkeeping before attempting best-effort tab storage. */
function writePendingLike(mode: DemoMode, pending: PendingLike | undefined) {
	pendingLikes.set(mode, pending);
	try {
		if (typeof window === "undefined") return;
		const key = pendingLikeStorageKey(mode);
		if (pending) window.sessionStorage.setItem(key, JSON.stringify(pending));
		else window.sessionStorage.removeItem(key);
	} catch {
		return;
	}
}

/** Confirms the original command before initial reads can expose a stale server snapshot. */
async function reconcilePendingLike(mode: DemoMode, signal?: AbortSignal) {
	const pending = readPendingLike(mode);
	if (!pending) return;
	try {
		await changeLiked(mode, pending.instanceId, pending.change, signal);
	} catch (error) {
		if (!(error instanceof ApiError && error.definitive)) throw error;
	}
}

/** Compares commands independently of JSON property order. */
function pendingLikeIdentity(pending: PendingLike) {
	const change = pending.change;
	return JSON.stringify([
		pending.instanceId,
		change.postId,
		change.liked,
		change.expectedRevision,
		change.operationId,
		change.delayMs,
		change.reject,
	]);
}

/** A late duplicate response must not clear a newer outstanding command. */
function clearPendingLike(mode: DemoMode, pending: PendingLike) {
	const current = readPendingLike(mode);
	if (current && pendingLikeIdentity(current) === pendingLikeIdentity(pending))
		writePendingLike(mode, undefined);
}

/** Journals a like before transport; uncertain outcomes retain the exact original command. */
export async function changeLiked(
	mode: DemoMode,
	instanceId: string,
	change: LikePostRequest,
	signal?: AbortSignal,
) {
	const pending = { instanceId, change };
	const existing = readPendingLike(mode);
	if (
		existing &&
		pendingLikeIdentity(existing) !== pendingLikeIdentity(pending)
	)
		throw new Error("Confirm the pending like before starting another change.");
	writePendingLike(mode, pending);
	try {
		const instance = await requestInstance(
			`/${encodeURIComponent(instanceId)}/likes`,
			{
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(change),
				signal,
			},
		);
		clearPendingLike(mode, pending);
		return instance;
	} catch (error) {
		if (error instanceof ApiError && error.definitive)
			clearPendingLike(mode, pending);
		throw error;
	}
}
