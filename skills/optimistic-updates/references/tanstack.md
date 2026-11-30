# TanStack Query: Ordinary API Data

## Contents

- [Foundation, migration and official sources](tanstack-setup.md)
- [Concurrency and lifecycle](#concurrency-and-lifecycle)
- [Lost responses and stale reads](#lost-responses-and-stale-reads)
- [Favorite](tanstack-examples/toggle.md), [pending rename](tanstack-examples/pending-rename.md),
  [cache patch](tanstack-examples/cache-patch.md), [create](tanstack-examples/create.md),
  [development controls](tanstack-examples/dev-controls.md)

## Concurrency and Lifecycle

Gate all conflicting writers or make overlap operation-aware. Scope IDs
serialize writes. Queued optimism can already run. Whole-query rollback can
erase other work. Group entries only when their shapes support the same
transformation. Preserve infinite-query `pages` and `pageParams`.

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

Recover inside `mutationFn` with the scope or gate held. Prefer operation
status lookup. Otherwise require [final-outcome evidence](assessment.md#recover-unknown-outcomes).
The example's `X-Task-Writes-Fenced: 1` marks authoritative final state and
guarantees earlier attempts cannot commit later. Use an existing guarantee. A plain GET or value match
is insufficient. Raise an explicit unresolved error and block same-record
writes until verified refresh. For `error instanceof UnresolvedWrite`, show
“Outcome unknown. Refresh to verify.” For `data.status === "observed-different"`,
show the current server value. Classify only the API's definitive 4xx responses
as rejection.

Verify read-your-writes for every affected reader. With lagging reads, retain
the confirmed value until revision or equivalent evidence shows catch-up.
The examples compare monotonic revisions for complete task rows. Keep accepted
revisions cached through catch-up. Treat null
as definitive absence only under the read contract. Cancel only affected keys
or restart any cancelled active reads. Match list shapes before prefix updates.
