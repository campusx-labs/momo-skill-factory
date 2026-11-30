# TanStack Query: Ordinary API Data

## Contents

- [Foundation and migration](tanstack-setup.md)
- [Concurrency and lifecycle](#concurrency-and-lifecycle)
- [Start here for explicit favorite toggles](tanstack-examples/toggle.md)
- [Pending rename and first mounts](tanstack-examples/pending-rename.md)
- [Multi-reader cache patch](tanstack-examples/cache-patch.md)
- [Create with temporary identity](tanstack-examples/create.md)
- [Development-only response control](tanstack-examples/dev-controls.md)
- [Sources and version lookup](#sources-and-version-lookup)

## Required Migration

Read [foundation and migration](tanstack-setup.md) for provider or reader work.

## Concurrency and Lifecycle

Pick shared single-flight gating for the entire conflict domain (all callers,
including rename/delete) or operation-aware overlap. Reconcile and roll back
only the relevant operation and fields. Do not restore a whole-query snapshot:
it can erase writes to other records even with a per-record gate. Scope IDs
serialize execution. They do not stage optimistic callbacks or order rollback.

Keep shared callbacks on the mutation configuration. Do not rely on per-call
callbacks for shared correctness. They can disappear on unmount. When
consecutive `mutate` calls overlap, only the latest call's per-call callbacks fire.
Preserve existing local/global callbacks and their ordering.

1. `onMutate`: await cancellation of conflicting reads where supported, snapshot
   only what recovery needs, and patch each cached shape immutably or use a
   shared pending projection.
2. `onError`: remove definitively rejected intent while retaining retry input.
   If the projection selects pending mutations, start revalidation in the
   background and keep local and global callbacks on rejection free of awaited
   work. v5 leaves the mutation pending until the error and settled callbacks finish.
   Use [write repeatability](assessment.md#recover-unknown-outcomes) to
   reconcile unknown outcomes. Keep conflicting writes gated while unresolved.
   Do not retry a confirmed write after a client reconciliation failure.
3. `onSuccess`: apply canonical fields and IDs in operation order. Make
   committed results visible before removing the pending layer and await any
   required read reconciliation. Keep acceptance distinct from client reconciliation.
4. Revalidate affected reads at a point that preserves newer intent. For a
   pending-status projection, await revalidation in `onSuccess` and start
   background revalidation in `onError`. Do not await revalidation in
   `onSettled`. The overlay stays until settlement, then the canonical value
   shows unless a newer intent is pending. Check read errors explicitly because
   a resolved promise alone does not prove a successful refetch.

Record confirmed success per operation at the `mutationFn`/transport boundary.
An awaited local or global callback can throw after success and enter
`onError`. Catch/report reconciliation and refetch failures separately and
recover that client path, preserving acceptance and avoiding repeat writes.

Resolve a lost response inside `mutationFn` so the projection and conflict
gate stay active. Prefer status lookup. Otherwise apply the proven
[repeatability rule](assessment.md#recover-unknown-outcomes). Return observed
state separately from accepted writes. Throw a definitive rejection or an
explicitly unresolved error. Keep conflict writes blocked while unresolved,
and use rollback only for definitive rejection.

Query cancellation concerns reads. A server mutation can still commit. Verify
that transport uses `AbortSignal` and check Suspense limitations. Start a background
GET, rename, unmount the last observer, and remount while pending. Check the
installed minor version's cancellation/revert behavior and the cross-caller
gate. Last-observer cancellation can restore an older snapshot. Unlimited
`gcTime` and mutation scope alone leave this risk unresolved.
Use an owner-level pending policy when cancellation alone leaves stale reads.

## Sources and Version Lookup

Start with installed types/source and local patterns. Use targeted official
guidance for unresolved API or version questions.

- [Installation](https://tanstack.com/query/latest/docs/framework/react/installation)
- [Optimistic updates](https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates)
- [Mutations](https://tanstack.com/query/latest/docs/framework/react/guides/mutations)
- [QueryClient](https://tanstack.com/query/latest/docs/framework/react/reference/classes/QueryClient)
- [Query cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation)
- [Native lifecycle](https://tanstack.com/query/latest/docs/framework/react/react-native)
- [SSR](https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr)
- [Infinite queries](https://tanstack.com/query/latest/docs/framework/react/guides/infinite-queries)
