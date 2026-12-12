import type {
	LikePostRequest,
	PostFeedInstance,
} from "@momo/contracts/optimistic-updates";
import {
	type MutationOptions,
	type QueryClient,
	useIsMutating,
	useMutation,
	useMutationState,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";
import { randomUUID } from "expo-crypto";
import { useRef } from "react";
import {
	ApiError,
	changeLiked,
	isPostFeedError,
	loadInstance,
	restartInstance,
} from "@/api/optimistic-updates/post-api";
import {
	type DemoMode,
	instanceKey,
	writeKey,
} from "@/constants/optimistic-updates/demo";

export type { DemoMode } from "@/constants/optimistic-updates/demo";

type Variables = {
	instanceId: string;
	change: LikePostRequest;
	previous: PostFeedInstance;
	queue?: LikeQueue;
	intentId?: number;
};
type LikeIntent = {
	id: number;
	liked: boolean;
	delayMs: number;
	/** Retained through coalescing, then consumed when this queued command is sent. */
	reject: boolean;
};
type LikeQueue = {
	confirmed: PostFeedInstance;
	intents: Map<string, LikeIntent>;
	nextId: number;
	active: boolean;
};

/** Reads cannot settle an uncertain write; replay its original operation before recovery. */
function canRecoverInstance(client: QueryClient, mode: DemoMode) {
	if (client.isMutating({ mutationKey: instanceKey(mode) })) return false;
	const latest = client
		.getMutationCache()
		.findAll({ mutationKey: writeKey(mode), exact: true })
		.at(-1);
	return (
		latest?.state.status !== "error" ||
		(latest.state.error instanceof ApiError && latest.state.error.definitive)
	);
}

/**
 * Loads one mode's local feed regardless of internet status.
 * Manual refetches return the rendered snapshot while writes or recovery block safe reads.
 * `expired` reports that the server no longer holds this mode's instance.
 */
export function usePostFeed(mode: DemoMode) {
	const client = useQueryClient();
	const query = useQuery({
		queryKey: instanceKey(mode),
		networkMode: "always",
		queryFn: ({ signal }) =>
			loadInstance(
				mode,
				client.getQueryData<PostFeedInstance>(instanceKey(mode))?.id,
				signal,
			),
	});
	return {
		...query,
		expired: isPostFeedError(query.error, "instance_expired"),
		refetch: (...args: Parameters<typeof query.refetch>) =>
			canRecoverInstance(client, mode)
				? query.refetch(...args)
				: Promise.resolve(query),
	};
}

/**
 * Replaces this mode's feed after a safe reload or retryable instance restart.
 * `expired` reports a recovery the server refused because the instance expired.
 */
export function useInstanceRecovery(mode: DemoMode) {
	const client = useQueryClient();
	const recovery = useMutation({
		mutationKey: [...instanceKey(mode), "recovery"],
		mutationFn: (action: "reload" | "restart") => {
			const id = client.getQueryData<PostFeedInstance>(instanceKey(mode))?.id;
			if (action === "reload" && !id)
				throw new Error("No feed is available to reload.");
			return action === "restart"
				? restartInstance(mode, id)
				: loadInstance(mode, id);
		},
		onMutate: () =>
			client.cancelQueries({ queryKey: instanceKey(mode), exact: true }),
		/** Replaces only this mode's instance and clears its settled like history. */
		onSuccess: (instance) => {
			for (const write of client.getMutationCache().findAll({
				mutationKey: writeKey(mode),
				exact: true,
			})) {
				if (write.state.status !== "pending")
					client.getMutationCache().remove(write);
			}
			client.setQueryData(instanceKey(mode), instance);
		},
	});

	function recover(action: "reload" | "restart", onSuccess?: () => void) {
		if (!canRecoverInstance(client, mode)) return;
		recovery.mutate(action, { onSuccess });
	}

	return {
		...recovery,
		expired: isPostFeedError(recovery.error, "instance_expired"),
		recover,
	};
}

/**
 * Serializes writes per mode while After coalesces each post's latest choice immediately.
 * Uncertain outcomes keep their command and provisional state until the original retry settles.
 * One definitive failure stays retryable across unrelated successes; a newer failure replaces it.
 */
function useModeLikeChange(mode: DemoMode) {
	const client = useQueryClient();
	const queues = useRef(new Map<DemoMode, LikeQueue>());
	const pendingCount = useIsMutating({
		mutationKey: writeKey(mode),
		exact: true,
	});
	const recovering = useIsMutating({
		mutationKey: [...instanceKey(mode), "recovery"],
		exact: true,
	});
	const history = useMutationState({
		filters: { mutationKey: writeKey(mode), exact: true },
		select: (mutation) => ({
			status: mutation.state.status,
			error: mutation.state.error,
			variables: mutation.state.variables as Variables | undefined,
		}),
	});
	const latest = history.at(-1);
	const rejection = history.findLast(
		(write) =>
			write.status === "error" &&
			write.error instanceof ApiError &&
			write.error.definitive,
	);
	const failure = latest?.status === "error" ? latest : rejection;
	const failedChange = failure?.variables?.change;
	const activeChange =
		latest?.status === "pending" ? latest.variables?.change : undefined;
	const uncertain =
		latest?.status === "error" &&
		!(latest.error instanceof ApiError && latest.error.definitive);
	const needsReload =
		latest?.status === "error" &&
		isPostFeedError(latest.error, "revision_conflict");
	const expired =
		latest?.status === "error" &&
		isPostFeedError(latest.error, "instance_expired");
	const mutationOptions: MutationOptions<
		PostFeedInstance,
		Error,
		Variables,
		{ applied: boolean }
	> = {
		mutationKey: writeKey(mode),
		gcTime: Infinity,
		mutationFn: (variables: Variables) =>
			changeLiked(mode, variables.instanceId, variables.change),
		onMutate: async (variables) => {
			if (client.isMutating({ mutationKey: writeKey(mode), exact: true }) > 1)
				throw new ApiError("Another feed change is already pending", 409, true);
			await client.cancelQueries({ queryKey: instanceKey(mode), exact: true });
			const cache = client.getMutationCache();
			const writes = cache.findAll({
				mutationKey: writeKey(mode),
				exact: true,
			});
			const rejection = writes.findLast(
				(write) =>
					write.state.status === "error" &&
					write.state.error instanceof ApiError &&
					write.state.error.definitive,
			);
			for (const previous of writes) {
				if (previous.state.status !== "pending" && previous !== rejection)
					cache.remove(previous);
			}
			if (variables.queue) renderIntents(variables.queue);
			return { applied: mode === "after" };
		},
		onSuccess: (instance, variables) => {
			const cache = client.getMutationCache();
			for (const previous of cache.findAll({
				mutationKey: writeKey(mode),
				exact: true,
			})) {
				const failed = previous.state.variables as Variables | undefined;
				if (
					previous.state.status === "error" &&
					failed?.instanceId === variables.instanceId &&
					failed.change.postId === variables.change.postId
				)
					cache.remove(previous);
			}
			const queue = variables.queue;
			if (!queue) {
				client.setQueryData(instanceKey(mode), instance);
				return;
			}
			queue.confirmed = instance;
			for (const post of instance.posts) {
				if (queue.intents.get(post.id)?.liked === post.liked)
					queue.intents.delete(post.id);
			}
			renderIntents(queue);
		},
		onError: (error, variables, context) => {
			if (error instanceof ApiError && error.definitive) {
				const cache = client.getMutationCache();
				for (const previous of cache.findAll({
					mutationKey: writeKey(mode),
					exact: true,
				})) {
					if (previous.state.status === "error") cache.remove(previous);
				}
			}
			const queue = variables.queue;
			if (
				!context?.applied ||
				!queue ||
				!(error instanceof ApiError && error.definitive)
			)
				return;
			if (
				isPostFeedError(error, "revision_conflict") ||
				isPostFeedError(error, "instance_expired")
			)
				queue.intents.clear();
			else if (
				queue.intents.get(variables.change.postId)?.id === variables.intentId
			)
				queue.intents.delete(variables.change.postId);
			renderIntents(queue);
		},
	};

	/** Overlays bounded, latest per-post choices on the last confirmed server snapshot. */
	function renderIntents(queue: LikeQueue) {
		client.setQueryData<PostFeedInstance>(instanceKey(mode), {
			...queue.confirmed,
			posts: queue.confirmed.posts.map((post) => {
				const intent = queue.intents.get(post.id);
				return intent
					? {
							...post,
							liked: intent.liked,
							likes: post.likes + Number(intent.liked) - Number(post.liked),
						}
					: post;
			}),
		});
	}

	/** Cache-owned writes finish across mode switches; the same cache exposes failures to the UI. */
	function mutate(variables: Variables) {
		if (variables.queue) {
			variables.queue.active = true;
			const intent = variables.queue.intents.get(variables.change.postId);
			if (intent && intent.id === variables.intentId) intent.reject = false;
		}
		const mutation = client.getMutationCache().build(client, mutationOptions);
		void mutation
			.execute(variables)
			.catch(() => {})
			.finally(() => {
				if (!variables.queue) return;
				variables.queue.active = false;
				drain(variables.queue);
			});
	}

	/** Sends one change at a time; unresolved outcomes pause unsent choices until retry. */
	function drain(queue: LikeQueue) {
		if (queue.active || !canRecoverInstance(client, mode)) return;
		for (const [postId, intent] of queue.intents) {
			const post = queue.confirmed.posts.find((item) => item.id === postId);
			if (!post || post.liked === intent.liked) {
				queue.intents.delete(postId);
				continue;
			}
			mutate({
				instanceId: queue.confirmed.id,
				previous: queue.confirmed,
				queue,
				intentId: intent.id,
				change: {
					postId,
					liked: intent.liked,
					expectedRevision: post.revision,
					operationId: randomUUID(),
					delayMs: intent.delayMs,
					reject: intent.reject,
				},
			});
			return;
		}
	}

	/** Accepts queued choices in After; Before waits for each server-confirmed change. */
	function setLiked(
		postId: string,
		liked: boolean,
		delayMs: number,
		reject: boolean,
	) {
		if (
			(mode === "before" &&
				client.isMutating({ mutationKey: instanceKey(mode) })) ||
			client.isMutating({
				mutationKey: [...instanceKey(mode), "recovery"],
				exact: true,
			}) ||
			uncertain ||
			needsReload ||
			expired ||
			isPostFeedError(
				client.getQueryState(instanceKey(mode))?.error,
				"instance_expired",
			)
		)
			return false;
		const instance = client.getQueryData<PostFeedInstance>(instanceKey(mode));
		const post = instance?.posts.find((item) => item.id === postId);
		if (!instance || !post || post.liked === liked) return false;
		if (mode === "after") {
			let queue = queues.current.get(mode);
			if (!queue || queue.confirmed.id !== instance.id) {
				queue = {
					confirmed: instance,
					intents: new Map(),
					nextId: 0,
					active: false,
				};
				queues.current.set(mode, queue);
			} else if (!queue.active && !queue.intents.size)
				queue.confirmed = instance;
			queue.intents.set(postId, {
				id: ++queue.nextId,
				liked,
				delayMs,
				reject: reject || (queue.intents.get(postId)?.reject ?? false),
			});
			renderIntents(queue);
			drain(queue);
			return true;
		}
		mutate({
			instanceId: instance.id,
			previous: instance,
			change: {
				postId,
				liked,
				expectedRevision: post.revision,
				operationId: randomUUID(),
				delayMs,
				reject,
			},
		});
		return true;
	}

	/** Replays uncertain commands unchanged; a definite rejection starts a new, non-rejected attempt. */
	function retry() {
		if (
			!failure?.variables ||
			client.isMutating({ mutationKey: instanceKey(mode) }) ||
			needsReload ||
			expired
		)
			return;
		const instance = client.getQueryData<PostFeedInstance>(instanceKey(mode));
		if (!instance || instance.id !== failure.variables.instanceId) return;
		if (uncertain) {
			mutate(failure.variables);
			return;
		}
		const post = instance.posts.find(
			(item) => item.id === failure.variables?.change.postId,
		);
		if (!post) return;
		if (mode === "after") {
			setLiked(
				post.id,
				failure.variables.change.liked,
				failure.variables.change.delayMs,
				false,
			);
			return;
		}
		mutate({
			instanceId: instance.id,
			previous: instance,
			change: {
				...failure.variables.change,
				expectedRevision: post.revision,
				operationId: randomUUID(),
				reject: false,
			},
		});
	}

	return {
		setLiked,
		retry,
		isPending: pendingCount > 0,
		retryingFailure:
			failedChange !== undefined &&
			activeChange?.postId === failedChange.postId &&
			activeChange.liked === failedChange.liked,
		blocked:
			pendingCount > 0 || recovering > 0 || uncertain || needsReload || expired,
		likesBlocked:
			(mode === "before" && pendingCount > 0) ||
			recovering > 0 ||
			uncertain ||
			needsReload ||
			expired,
		uncertain,
		needsReload,
		expired,
		status: failure ? "error" : latest?.status,
		failedChange,
		variables: latest?.variables,
	};
}

/**
 * Keeps each mode's subscriptions and queues mounted with a fixed mutation key.
 * Changing useMutationState filters can retain the previous snapshot until a cache event;
 * select between stable controllers instead so retries never inherit another mode's failure.
 */
export function useLikeChange(mode: DemoMode) {
	const before = useModeLikeChange("before");
	const after = useModeLikeChange("after");
	return mode === "before" ? before : after;
}
