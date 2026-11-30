# TanStack Query: Ordinary API Data

## Contents

- [Foundation, migration and official sources](tanstack-setup.md)
- [Concurrency and lifecycle](#concurrency-and-lifecycle)
- [Lost responses and stale reads](#lost-responses-and-stale-reads)
- [Favorite](tanstack-examples/toggle.md), [pending rename](tanstack-examples/pending-rename.md),
  [cache patch](tanstack-examples/cache-patch.md), [create](tanstack-examples/create.md),
  [development controls](tanstack-examples/dev-controls.md)

## Concurrency and Lifecycle

Share one scope and unresolved gate per client and record across writers.
The examples use `task:<id>` and `["task-write-gate", id]` throughout.
Scope IDs serialize writes, and queued optimism can run. Whole-query rollback
erases unrelated work. Group compatible shapes. Preserve `pages` and `pageParams`.

Use mutation options for shared callbacks. Per-call callbacks can disappear on
unmount. Only the latest overlapping call receives them. Preserve local/global
ordering.

1. **`onMutate`** — await targeted cancellation where supported. Snapshot needed
   fields and patch immutably, or project from shared pending operations.
2. **`onError`** — remove definitively rejected intent and preserve retry input.
   For status-based projections, leave rejection callbacks free of awaited work
   so v5 exits pending promptly.
3. **`onSuccess`** — apply canonical fields/IDs in operation order. Record
   acceptance at the transport boundary when callbacks can throw. Recover read
   failures separately without replaying confirmed writes.
4. Revalidate without erasing newer intent. For pending-status projection,
   await success reads in `onSuccess`, start background reads in `onError`,
   and keep `onSettled` free of awaited refetch. The overlay clears at
   settlement. A fulfilled refetch promise does not prove success. Inspect read
   errors explicitly.

Cancellation affects reads. Check the transport's `AbortSignal`, installed
version and Suspense limits. Last-observer cancellation can restore old data.
Test GET → rename → unmount/remount and the shared gate. Scope and infinite
`gcTime` do not fix this. Protect pending state in the owner.

## Lost Responses and Stale Reads

Recover inside `mutationFn` with the gate held. Use the
[lookup, fenced read or same-value resend rules](assessment.md#recover-unknown-outcomes).
`X-Task-Writes-Fenced: 1` denotes final state under a verified API contract.
On `UnresolvedWrite`, show outcome unknown and block edits. For
`observed-different`, show the server value. Only definitive 4xx means rejection.

Require read-your-writes or keep confirmed detail revisions cached through
catch-up, including first list loads. Treat null as definitive only by contract.
Cancel affected initialized keys or restart cancelled active reads.
`setQueriesData` touches existing entries only. New queries or refetches can
show old data while pending. `useMutationState` alone updates neither subscribed
query data nor future keys.
