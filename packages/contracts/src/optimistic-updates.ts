/**
 * @file JSON contracts for the optimistic-updates API and its Instagram presentation.
 * Both applications consume these types with `import type`; this package has no runtime dependencies.
 */

/** Stable image IDs resolved by the frontend's bundled asset registry. */
export type ArtworkId =
	| "night"
	| "coast"
	| "bloom"
	| "mountain"
	| "concert"
	| "lake"
	| "notes"
	| "trek"
	| "valley";

/** Image choice with its editable display title. */
export type ArtworkOption = { id: ArtworkId; title: string };

/** Feed content combined with the current instance's liked state and revision. */
export type Post = {
	id: string;
	author: string;
	location: string;
	caption: string;
	/** Fixed display age from the sample content, independent of the current clock. */
	postedAgo: string;
	artworkId: ArtworkId;
	slideLabels?: string[];
	likes: number;
	liked: boolean;
	revision: number;
};

/** Complete API snapshot containing the feed and composer choices. */
export type InstagramInstance = {
	id: string;
	posts: Post[];
	artworks: ArtworkOption[];
};

/** Like command with concurrency protection and explicit demo simulation controls. */
export type LikePostRequest = {
	postId: string;
	liked: boolean;
	/** The last observed post revision; stale writes are rejected. */
	expectedRevision: number;
	/** Reuse this ID and the identical payload when retrying an uncertain outcome. */
	operationId: string;
	/** Simulated server delay in milliseconds, limited to 0–5000. */
	delayMs: number;
	/** Requests a deliberate rejection to demonstrate optimistic rollback. */
	reject: boolean;
};

/** Error codes that select feed reload or instance-restart recovery. */
export type InstagramErrorCode = "instance_expired" | "revision_conflict";

/** Stable client-generated ID, reused when creating or resetting a demo instance. */
export type InstanceAllocationRequest = { instanceId: string };
