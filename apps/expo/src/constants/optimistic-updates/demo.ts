export type DemoMode = "before" | "after";

export const INITIAL_LATENCY_MS = 3000;

export function instanceKey(mode: DemoMode) {
	return ["optimistic-updates", "instances", mode] as const;
}
export function writeKey(mode: DemoMode) {
	return [...instanceKey(mode), "likes"] as const;
}
// Versioned tab keys. The legacy keys hold values saved before the rename;
// readers move them once so pending allocations and likes survive.
export function referenceStorageKey(mode: DemoMode) {
	return `momo:optimistic-updates:likes:v1:${mode}`;
}
export function legacyReferenceStorageKey(mode: DemoMode) {
	return `momo:instagram:likes:v1:${mode}`;
}
export function pendingLikeStorageKey(mode: DemoMode) {
	return `momo:optimistic-updates:pending-like:v1:${mode}`;
}
export function legacyPendingLikeStorageKey(mode: DemoMode) {
	return `momo:instagram:pending-like:v1:${mode}`;
}
