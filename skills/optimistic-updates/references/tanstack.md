# TanStack Query: Ordinary API Data

Use shared-cache optimism for the skill's all-reader contract. A projection
centralized in the owning read layer is valid only when every affected reader
uses it and the pending operation is owned by that same TanStack client. A single-view
pending-variable projection is not a fallback for unrelated screens. This
reference targets React Query v5 APIs; verify the target app's installed version,
types, and transport before applying it.

## Establish the Approved Foundation

Inspect the executable app's own `package.json`, workspace/lockfile resolution,
React version, React Native/Expo or web framework versions, package manager, and
existing query/mutation hooks. React Query currently supports React 18+ and
ReactDOM/React Native; confirm compatibility for the installed or proposed release
instead of installing `latest` by habit.

Package presence is not setup. Trace `QueryClientProvider` and the exact client
used by affected readers. Keep a stable client for the browser/native app's
lifetime and provider coverage across navigation. For SSR, isolate server clients
per request and keep the browser client stable; do not introduce a server singleton
shared between users or create a new client on each render.

Server-rendered snapshots do not subscribe to client cache changes. If an affected
header/count remains server-rendered, establish an approved reactive read path or
retain CONDITIONAL; client/provider stability alone does not cover that reader.

Query keys include variables affecting fetched data, such as tenant, ID, filter,
and sort. Inspect existing key factories and fetch-result shapes. List/detail
keys and filtered/infinite keys are separate cache entries; a key prefix alone
does not prove that every matched result can accept the same patch.

When adoption or setup repair is required, include packages, providers, reader
migrations, and verification in the approval plan. Do not install or edit setup
until that concrete plan is approved. If required adoption is declined, stop
implementation for the invocation without a local-state or other-library fallback.
Do not offer Context/custom-store coordination as an alternate approval path
after the refusal; report the stopped action rather than continuing negotiation.

Validate ordinary reads, writes, navigation, and errors before adding optimism.
For native lifecycle integration, inspect existing connectivity and AppState
wiring. Use compatible `onlineManager`/`focusManager` integrations where relevant;
reuse an existing NetInfo or Expo network dependency rather than adding duplicate
libraries/listeners. Native app focus and screen focus are different boundaries.

## Required Migration

For non-Convex data owned by fetch hooks, another client, or framework loaders,
propose TanStack adoption for the affected records and every reader/writer of them.
Keep the transport, server API and unrelated domains where possible; GraphQL does
not need to become REST. Remove competing ownership of the migrated records.

| Current path | Preserve during the approved cutover |
| --- | --- |
| Fetch hooks | Auth/session inputs, cancellation, errors, shared keys and provider coverage |
| Apollo / Relay | Operations, variables, normalized fragment readers, connections, partial-data errors and subscriptions |
| RTK Query | Endpoint arguments, hook callers, tag invalidation and selectors; unrelated Redux UI state may remain |
| SWR | Provider boundaries, keys, mutate callers and focus/reconnect behavior |
| Router loaders/actions | Pending navigation, redirects, action errors and revalidation; loaders can prefetch the shared client |
| Next.js / SSR | Request isolation, hydration, server-only auth/validation and a reactive client path for affected values |

Name compatibility upgrades separately. Verify ordinary reads, writes, rejection
and navigation after migration, before optimism. Do not clear an old cache or
remove a dependency still used elsewhere. If adoption is declined, stop.

An in-memory cache does not provide offline delivery after restart. Preserve any
existing durable queue, correlation, retry and conflict guarantees during migration;
otherwise keep durable-offline claims conditional rather than silently losing them.

## Define the Concurrency Policy Before Lifecycle Code

Choose the smallest policy that meets the interaction's needs:

- Shared single-flight gating for conflicting writes can bound complexity, but
  every writer in that entity/conflict domain must honor the gate. Disabling one
  button does not coordinate another screen or rename versus delete.
- Allowing overlap requires operation-aware provisional state, rejection recovery,
  and canonical reconciliation that preserve newer pending operations. An old
  whole-query snapshot is not safe rollback across overlapping entity writes.

Mutations can execute concurrently and resolve out of order. `scope.id` can
serialize execution, but queued mutations' optimistic work must still be checked;
it is not automatically an optimistic layering or rollback solution. Even
single-flight per entity does not make restoring an entire list safe when other
entities in that list can change.

## Mutation Lifecycle

Put shared correctness in the owning mutation configuration, not solely in
callbacks passed to `mutate`. Per-call callbacks can disappear on unmount and
behave differently for consecutive calls. Preserve existing lifecycle callbacks
and understand their ordering when extending an established hook.

1. `onMutate`: cancel conflicting reads where supported, await that cancellation,
   collect safe recovery information, and immutably patch each affected cached
   shape. Include all relevant keys, not just the current screen.
2. `onError`: classify the source of the error, not just the mutation's status.
  A definitive server rejection, unknown transport outcome, and a committed
  write whose client reconciliation failed require different recovery. Remove
  only the rejected operation without erasing newer edits; do not roll back or
  repeat a confirmed write merely because a client callback failed.
3. `onSuccess`: reconcile authoritative normalized fields and generated identities.
   Replace provisional identities without duplicate rows or navigation using a
   fake server ID. Do not overwrite newer pending work with an older response.
4. `onSettled`: revalidate the appropriate affected reads at a point that cannot
   erase related pending operations. Await required reconciliation, inspect its
   result/errors, and do not claim refetch succeeded merely because a promise
   resolved. Avoid premature invalidation while conflicting writes remain pending.

TanStack can invoke `onError` and mark a mutation errored when an awaited
`onSuccess` or `onSettled` callback throws after `mutationFn` succeeds. Record
authoritative success per operation at the API/mutation-function boundary, before
those callbacks; a hook-global success flag is unsafe across overlapping writes.
Catch and report client reconciliation/refetch failures in their own callbacks.
When a write is confirmed but reconciliation fails, recover the read/reconciliation
path without automatically retrying the write or reporting server rejection.
Account for existing global mutation callbacks as well as the local hook.

Client query cancellation does not cancel a server mutation. Whether an in-flight
read is actually aborted depends on the transport consuming `AbortSignal`; inspect
it. Suspense query hooks have documented cancellation limitations. If cancellation
cannot protect provisional data, establish another owner-level pending policy or
leave the plan conditional.

## Query Shapes and Newly Mounted Readers

Handle filtering, sort order, membership, counts, and projections deliberately.
Do not update arbitrary prefix matches as though they all have the same shape.
For infinite queries preserve `pages` and `pageParams`; do not invent page
boundaries, cursors, or insertion positions without the server's contract.

`setQueriesData` touches only existing matching entries. A query created or
refetched during pending work can otherwise render old server data. Establish a
shared owner-level mechanism that reapplies pending operations to incoming data
and reaches every reader, or an equivalent verified read-lifecycle policy. Reuse
an existing implementation where suitable; do not create a second independent
cache or copy screen-local drafts as the shared server result.
Refetching only the old server value or delaying the new reader until settlement
does not satisfy pending visibility. If no viable owner-level approach is
established, retain CONDITIONAL rather than proposing those as compliant options.
A GET issued while the PATCH is pending can return the previous name. Do not
assume the GET is already canonical for that unconfirmed write, or promise the
list/header projection reaches a detail query that has not been created.
For a newly mounted key, check whether the owner already has a complete compatible
record. If it does, project that record immediately while the key's GET is pending;
do not hide the known pending name behind `query.data` being absent. Do not copy a
partial list shape into a complete detail cache. Hold the first GET unresolved in
the reader test, then release a stale response and check the projection again.

Do not claim that `useMutationState` alone updates subscribed query data or future
keys. It can expose shared pending variables, but an isolated UI projection does
not satisfy this skill's default all-reader contract. Verify screen unmount,
navigation, focus/refetch, overlapping writes, normalization, and safe recovery.

Pending-operation metadata and canonical data can share the existing QueryClient,
with read hooks projecting the current operation over compatible records. Reuse an
established mechanism first; this is not a requirement to add a generic cache
framework. Prove it against the app's actual response and conflict contracts.

Check the installed minor version's cancellation behavior: a cancelled background
GET can restore an older snapshot when the last reader unmounts. Unlimited gcTime
or mutation scope alone does not prevent that rollback. Exercise background GET →
rename → last-reader unmount/remount with the transport consuming AbortSignal.

## Sources and Version Lookup

Start with installed types/source and local patterns. Consult the targeted
official page when an API, compatibility claim, or behavior is uncertain; use
whatever documentation capability the host provides, not a required MCP.

- [Installation](https://tanstack.com/query/latest/docs/framework/react/installation)
- [Optimistic updates](https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates)
- [Mutations and callback behavior](https://tanstack.com/query/latest/docs/framework/react/guides/mutations)
- [QueryClient cache methods](https://tanstack.com/query/latest/docs/framework/react/reference/classes/QueryClient)
- [Query cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation)
- [Native lifecycle](https://tanstack.com/query/latest/docs/framework/react/react-native)
- [SSR boundaries](https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr)
- [Infinite queries](https://tanstack.com/query/latest/docs/framework/react/guides/infinite-queries)

## Implementation example

After approval, read the one example that matches the write.

- [Set-to-value favorite](./patterns/tanstack-favorite.md)
- [Rename with a newly mounted reader](./patterns/tanstack-rename.md)
