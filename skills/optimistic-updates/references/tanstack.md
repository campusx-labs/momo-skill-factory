# TanStack Query: Ordinary API Data

Use the owning QueryClient and shared read layer. These patterns target React
Query v5. Verify the app's installed version, types and transport.

## Establish the Approved Foundation

Confirm the installed or proposed release supports the app's React, ReactDOM
or React Native, Expo or web framework versions before selecting packages.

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

Include packages, providers, reader migrations and verification in the plan for
adoption or setup repair. Follow the [approval and decline rules](../SKILL.md#contract).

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
remove a dependency still used elsewhere. See the [decline rule](../SKILL.md#contract).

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

`setQueriesData` patches matching existing entries. Use the owning read layer
to project pending operations over refetched data and complete compatible
records for new keys, even before the first GET resolves. Keep unavailable fields
loading instead of seeding a partial record into a full detail cache.
`useMutationState` exposes shared mutation state without patching query data.
Reuse the app's established mechanism before adding metadata to its QueryClient.

Check installed cancellation behavior by exercising last-reader unmount/remount
when pending data or a write gate depends on that query entry.

## Example: Rename with a Shared Detail Reader

Assume one unfiltered list and detail with the same complete item shape, a stable
QueryClient, and an existing shared gate serializing writes across the item
queries. No external actor changes the same name during the attempt. The server returns a
normalized item and post-acceptance GETs reflect it. Use the app's API helpers:
`getItem` consumes the signal, `rejectedByServer` recognizes only a definitive
rejection from `saveName`, and `reportRecoveryNeeded` reports without throwing.
For unknown outcomes, keep the gate and preview metadata live until authoritative
recovery. Each affected reader projects that metadata over incoming records.

```ts
import { skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getItem, saveName, rejectedByServer, reportRecoveryNeeded, type Item } from "./items-api";
type Preview = { known: Item | undefined; name: string };
type NameFor = (item: Item, source: "list" | "detail") => string;
const list = ["items"] as const;
const detail = (id: string) => [...list, id] as const;
const preview = (id: string) => ["item-rename-preview", id] as const;

export function useRename() {
  const client = useQueryClient();
  const reads = { queryKey: list };
  const cancel = () => client.cancelQueries(reads);
  const patch = (id: string, nameFor: NameFor, saved?: Item) => {
    client.setQueryData<Item[]>(list, (rows) => rows?.map((row) =>
      row.id === id ? { ...row, name: nameFor(row, "list") } : row));
    client.setQueryData<Item>(detail(id), (row) =>
      saved ?? (row && { ...row, name: nameFor(row, "detail") }));
  };
  const finish = async (id: string, nameFor: NameFor, saved?: Item) => {
    await cancel();
    patch(id, nameFor, saved);
    client.setQueryData(preview(id), null);
  };
  return useMutation({
    mutationFn: saveName,
    onMutate: async ({ id, name }) => {
      await cancel();
      const fromList = client.getQueryData<Item[]>(list)?.find((row) => row.id === id);
      const fromDetail = client.getQueryData<Item>(detail(id));
      client.setQueryData<Preview>(preview(id), { known: fromDetail ?? fromList, name });
      patch(id, () => name);
      return { list: fromList?.name, detail: fromDetail?.name };
    },
    onSuccess: (saved, { id }) => finish(id, () => saved.name, saved),
    onError: (error, { id, name }, before) => {
      if (!rejectedByServer(error)) return reportRecoveryNeeded(error);
      return finish(id, (row, source) => row.name === name ? before?.[source] ?? row.name : row.name);
    },
    onSettled: (_saved, error) => {
      if (!error || rejectedByServer(error)) {
        return client.invalidateQueries(reads, { throwOnError: true }).catch(reportRecoveryNeeded);
      }
    },
  });
}

export function useItem(id: string) {
  const query = useQuery({ queryKey: detail(id), queryFn: ({ signal }) => getItem(id, signal) });
  const { data: pending } = useQuery<Preview | null>({ queryKey: preview(id), queryFn: skipToken });
  const item = query.data ?? pending?.known;
  return item && pending ? { ...item, name: pending.name } : item;
}
```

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
