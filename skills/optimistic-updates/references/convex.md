# Convex: Reactive Data

## Contents

- [Native optimistic layer](#native-optimistic-layer)
- [Read coverage](#read-coverage)
- [Rename](#rename)
- [Toggle](#toggle)
- [Create in a paginated list](#create-in-a-paginated-list)
- [Recoverable delete](#recoverable-delete)
- [Pagination and concurrent work](#pagination-and-concurrent-work)
- [Convex/TanStack adapter](#convextanstack-adapter)
- [Sources and version lookup](#sources-and-version-lookup)

## Native Optimistic Layer

Start with the executable app's installed Convex version, generated APIs,
providers, and actual reactive reads. For broken Convex setup, propose repairing
the existing client/provider and reader coverage under the
[approval workflow](../SKILL.md#3-propose-and-obtain-approval).

Use `useMutation(api.function).withOptimisticUpdate((localStore, args) => …)`.
Keep the handler synchronous and side-effect-free. Return new cache values from
the arguments and current results. Convex reapplies the handler as local query
results change and removes the layer when the mutation fully completes and
queries catch up. Hold display identity in immutable per-invocation metadata
(for example, a closure). Send only arguments declared by the server.
Use native layer removal for rollback. Handle the rejected mutation promise,
preserve retry input, and reconcile display identity/selection in the action
flow. Coordinate conflicting operations when replay alone leaves a domain gap.

## Read Coverage

- `getQuery(function, args)` reads one variant. `undefined` means absent/loading.
- `getAllQueries(function)` enumerates known variants of that function only.
  Values can be `undefined`.
- `setQuery(function, args, value)` writes one result. Use `undefined` to clear
  it to loading. Use the query's actual empty/deleted shape, such as `null`,
  for an absent document.

Map every affected function and variant. Preserve shapes, filters, ordering,
counts and pagination. Verify replay on a reader's first result and apply the
[coverage evidence rules](assessment.md#coverage-evidence) while it loads.
For a pending detail with compatible complete data in another reactive read,
use that owner's established shared read path to provide it during loading.
If that fallback is missing, name a shared detail read path in the plan and
obtain approval before implementing it.
Check static snapshots and server-rendered props separately from subscriptions.

The examples import the consuming app's generated `api` and ID types. Adapt to
existing functions and verified contracts before proposing any server change.

## Rename

**Use when (Convex 1.51):** `items.get` and `items.list` return complete items,
and list membership and order are independent of the name. A shared detail
read path already falls back to the compatible reactive list while detail loads.

**Adapt:** map the actual functions, including summaries or filtered/sorted
variants affected by the text. Apply the [shared read path rule](#read-coverage)
if detail lacks a compatible fallback. Preserve the existing action's error flow.

```ts
import { useMutation } from "convex/react";
import { api } from "./_generated/api";

export function useRenameItem() {
  return useMutation(api.items.rename).withOptimisticUpdate(
    (store, { id, name }) => {
      const item = store.getQuery(api.items.get, { id });
      if (item) store.setQuery(api.items.get, { id }, { ...item, name });

      for (const { args, value } of store.getAllQueries(api.items.list)) {
        if (value === undefined) continue;
        store.setQuery(api.items.list, args, value.map((entry) =>
          entry._id === id ? { ...entry, name } : entry,
        ));
      }
    },
  );
}
```

## Toggle

**Use when (Convex 1.51):** the existing mutation accepts a desired boolean.
Detail and all shown list variants already use that field, with unchanged
membership and order. A shared detail read path already falls back to the
compatible reactive list while detail loads.

**Adapt:** pass the intended next value at the event boundary. Add any affected
count, filtered or paginated readers using their own membership rules. Apply
the [shared read path rule](#read-coverage) if detail lacks a compatible
fallback. Verify overlap against the real ordering contract.

```ts
import { useMutation } from "convex/react";
import { api } from "./_generated/api";

export function useSetItemDone() {
  return useMutation(api.items.setDone).withOptimisticUpdate(
    (store, { id, done }) => {
      const item = store.getQuery(api.items.get, { id });
      if (item) store.setQuery(api.items.get, { id }, { ...item, done });

      for (const { args, value } of store.getAllQueries(api.items.list)) {
        if (value === undefined) continue;
        store.setQuery(api.items.list, args, value.map((entry) =>
          entry._id === id ? { ...entry, done } : entry,
        ));
      }
    },
  );
}
```

## Create in a Paginated List

**Use when (Convex 1.51):** an existing paginated view returns newest-created
rows first, filtered by project. The API deduplicates by request ID and
subscriptions expose that correlation. The row view model uses the request ID
as its stable display key both before and after confirmation and has a nullable
server ID.

**Adapt:** match every affected project/filter and other affected functions.
Keep each group's page metadata. Handle count and membership through the same
provisional claim. In this example the server puts accepted rows at the
newest edge, and `usePaginatedQuery` sends a pagination ID per reader group.
The generated query args come from the standard `paginationOptsValidator`.
`paginationOpts.id` may be undefined outside `usePaginatedQuery`. Establish
the actual grouping in that case. Do not group separate readers by an
undefined ID.

**Adapt for Doc rows:** map them to a client view model in the shared read
projection, or propose an approved server change to return the row view model.
Never cast a temporary display key to `Id<"tasks">`.

```ts
import { useMutation } from "convex/react";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";

type CreateAttempt = { projectId: Id<"projects">; requestId: string; name: string };
type TaskRow = { key: string; serverId: Id<"tasks"> | null; requestId: string; name: string };

export function useCreateTask() {
  const create = useMutation(api.tasks.create);
  return (attempt: CreateAttempt) => {
    const preview: TaskRow = {
      key: attempt.requestId,
      serverId: null,
      requestId: attempt.requestId,
      name: attempt.name,
    };
    return create.withOptimisticUpdate((store) => {
      const pages = store.getAllQueries(api.tasks.paginated)
        .filter(({ args }) => args.projectId === attempt.projectId);
      const confirmedGroups = new Set(
        pages.filter(({ value }) =>
          value?.page.some((row) =>
            row.requestId === attempt.requestId && row.serverId !== null,
          ),
        ).map(({ args }) => args.paginationOpts.id),
      );
      for (const { args, value } of pages) {
        if (args.paginationOpts.cursor !== null || value === undefined) continue;
        if (confirmedGroups.has(args.paginationOpts.id)) continue;
        if (value.page.some((row) => row.requestId === attempt.requestId)) continue;
        store.setQuery(api.tasks.paginated, args, {
          ...value,
          page: [preview, ...value.page],
        });
      }
    })(attempt);
  };
}
```

Allocate and retain the request ID at submission. Use the confirmed ID returned
by the mutation for real-ID navigation and dependent work. Keep the preview
display-only, retain failed input and reconcile uncertain outcomes before retry.
The subscription and native layer replace the preview with the confirmed row.

## Recoverable Delete

**Use when (Convex 1.51):** active list variants can hide a record reversibly and
the detail query uses `null` for absence.

**Adapt:** coordinate delete/rename across callers. Map any trash, count or
summary readers with their real shapes and derivations. For this example, any
displayed list count derives from its returned active rows.

```ts
import { useMutation } from "convex/react";
import { api } from "./_generated/api";

export function useRemoveItem() {
  return useMutation(api.items.remove).withOptimisticUpdate(
    (store, { id }) => {
      const item = store.getQuery(api.items.get, { id });
      if (item) store.setQuery(api.items.get, { id }, null);

      for (const { args, value } of store.getAllQueries(api.items.list)) {
        if (value === undefined) continue;
        store.setQuery(api.items.list, args, value.filter((entry) => entry._id !== id));
      }
    },
  );
}
```

Use authoritative trash data if the preview needs fields absent from the source.
Native layer removal restores current reactive results after rejection.

## Pagination and Concurrent Work

Check installed helper source/signatures and group behavior:

- `optimisticallyUpdateValueInPaginatedQuery` maps loaded pages of one function.
- `insertAtTop` requires the server order to put the item at that edge.
- `insertAtBottomIfLoaded` requires a loaded last page.
- `insertAtPosition` requires the actual sort-key and order contract.

In inspected Convex 1.40.0, 1.46.0 and 1.51.0, top/bottom helpers choose one
matching page, and positional insertion skips loaded-empty pages. Check the
target release with multiple reader groups and loaded-empty results, then map
each uncovered group through the native local store or reassess coverage.
Preserve metadata, filters, totals and ordering. Leave unloaded pages and
unknown cursors to the server. For create/delete/rename overlap, prove replay,
server outcome ordering, identity reconciliation, navigation, and retry.

## Convex/TanStack Adapter

Use native Convex mutation optimism for reactive adapter reads. Verify the
shared `ConvexReactClient`, the installed beta adapter's `ConvexQueryClient`
connection to the actual `QueryClient`, provider coverage, and the native
mutation hook (often aliased as `useConvexMutation`). An independent REST
query is a separate read path. Do not assume a TanStack cache patch survives
incoming Convex adapter subscriptions. Do not assume ordinary TanStack
invalidation or refetch semantics apply to reactive adapter reads. Verify how
the installed adapter revalidates and reconcile through Convex subscription
results. Prove pending, success and rejection in each native and adapter reader,
including navigation while pending.

## Sources and Version Lookup

Use installed APIs and generated types first. Consult relevant official
guidance for unresolved signatures and behavior.

- [Optimistic updates](https://docs.convex.dev/client/react/optimistic-updates)
- [Local store API](https://docs.convex.dev/api/interfaces/browser.OptimisticLocalStore)
- [React mutation API](https://docs.convex.dev/api/interfaces/react.ReactMutation)
- [React pagination helpers](https://docs.convex.dev/api/modules/react)
- [Pagination](https://docs.convex.dev/database/pagination)
- [TanStack adapter](https://docs.convex.dev/client/tanstack/tanstack-query)
