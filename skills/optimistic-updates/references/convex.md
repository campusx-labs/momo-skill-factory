# Convex: Reactive Data

## Contents

- [Native optimistic layer](#native-optimistic-layer)
- [Read coverage](#read-coverage)
- [Rename](convex-examples/rename.md)
- [Toggle](convex-examples/toggle.md)
- [Create in a paginated list](convex-examples/paginated-create.md)
- [Recoverable delete](convex-examples/delete.md)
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
