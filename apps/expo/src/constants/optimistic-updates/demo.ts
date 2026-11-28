export type DemoMode = "before" | "after";

export const INITIAL_LATENCY_MS = 3000;

export function instanceKey(mode: DemoMode) {
	return ["instagram-instances", mode] as const;
}
export function writeKey(mode: DemoMode) {
	return [...instanceKey(mode), "likes"] as const;
}
// Keep versioned tab keys stable so pending allocations and likes survive the move.
export function referenceStorageKey(mode: DemoMode) {
	return `momo:instagram:likes:v1:${mode}`;
}
export function pendingLikeStorageKey(mode: DemoMode) {
	return `momo:instagram:pending-like:v1:${mode}`;
}
