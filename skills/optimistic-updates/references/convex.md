# Convex: Reactive Data

Use native Convex mutation optimism when Convex reactive results own the data.
Inspect the target app's manifest, installed Convex version, generated APIs,
providers, and actual read path. These are React client API patterns, not an
instruction to install Convex or migrate ordinary API reads to it.

## Native Optimistic Layer

Use `useMutation(api.function).withOptimisticUpdate((localStore, args) => ...)`.
The optimistic handler must be synchronous and operate on cached query results:
no network calls, async work, external side effects, or mutation of cached objects.

Convex runs the update at mutation initiation, reapplies it when local query
results change, and removes its layer when the mutation fully completes and
queries catch up. Keep the transformation replay-safe; derive it from arguments
and current results rather than unstable random values or external mutable state.
Generate any permitted display-only temporary identity once outside the handler
and retain it in immutable per-invocation client metadata, such as a captured
closure. Do not add it to mutation arguments unless the server already accepts it
or an argument-contract change is explicitly approved; undeclared arguments are
sent to the server and can fail validation. Do not use it as a real Convex ID for
dependent writes.

Do not add TanStack-style snapshot restoration or patch a second cache for the
same Convex data. Handle the rejected mutation promise, preserve input needed to
retry, and reconcile product-specific pending identity/selection behavior. Native
layer management does not settle every domain conflict between overlapping edits.

## Read Coverage

- `getQuery(function, args)` reads one loaded argument variant and may return
  `undefined` when absent/loading.
- `getAllQueries(function)` returns known argument/result variants for that one
  function; values may be `undefined`. It does not find every query reading a table.
- `setQuery(function, args, value)` updates that result. Setting `undefined` removes
  it and represents loading; do not treat that as confirmed empty data.

Map every affected list/detail/summary function and argument variant. Preserve
the original result shape. Handle missing results without manufacturing a complete
document. Verify that newly mounted queries are covered when results arrive and
the optimistic handler is replayed. Filters, order, counts, and pages need their
own transformations. An approved narrower claim may omit provisional fields or
effects, not readers of those fields. Retain CONDITIONAL if any affected reader
cannot observe the pending result. Server-rendered snapshots/static result props
are not reactive readers merely because a Convex provider is present.

## Example: Rename in Loaded Detail and Lists

Assume generated `api.items.get`, `api.items.list`, and `api.items.rename` APIs,
complete item documents containing `_id` and `name`, and unfiltered list variants
whose membership/order do not depend on `name`. Import `api` from the consuming
app's actual generated API path; do not invent backend functions to match this
example. With those assumptions, the local handler is:

```ts
const rename = useMutation(api.items.rename).withOptimisticUpdate(
  (localStore, { id, name }) => {
    const item = localStore.getQuery(api.items.get, { id });
    if (item) {
      localStore.setQuery(api.items.get, { id }, { ...item, name });
    }
    for (const { args, value } of localStore.getAllQueries(api.items.list)) {
      if (value) {
        localStore.setQuery(
          api.items.list,
          args,
          value.map((entry) => (entry._id === id ? { ...entry, name } : entry)),
        );
      }
    }
  },
);
```

Import `useMutation` from `convex/react` and use generated argument/document
types. The example covers only those two query functions; add actual affected
readers and handle their shapes. Do not apply this mapping unchanged to filtered
or name-sorted lists. Catch `rename` rejection in the app's existing action/error
flow, even though Convex removes the rejected optimistic layer automatically.

For create, generate display identity once outside the replayed handler, map only
eligible list variants, and derive sorting/counts from the same provisional record.
Use request correlation/idempotency only if the server contract provides it; dedupe
when a committed record arrives before the mutation completes. Replace temporary
identity on acceptance and keep real-ID routes/dependent writes unavailable until
then. Keep retry input on failure without declaring an unknown outcome rejected.

For recoverable delete, map active, detail, trash and count readers according to
their real shapes. Do not set a detail to undefined to mean deleted: that is loading.
Coordinate rename/delete when required and let native layer removal recover current
data. Never restore a whole-list snapshot or invent a complete trash document.

## Pagination and Concurrent Work

For native paginated queries, verify helper availability/signatures in the
installed `convex/react` package rather than treating every result as an array:

- `optimisticallyUpdateValueInPaginatedQuery` updates matching items across loaded
  pages of a query, not all other functions.
- `insertAtTop` is appropriate only for a server order that agrees with that edge.
- `insertAtBottomIfLoaded` inserts only when the last page has been loaded.
- `insertAtPosition` requires the real sort order/key contract.

Helper eligibility does not prove every mounted pagination group is covered.
In inspected Convex 1.40.0 and 1.46.0 implementations, the top/bottom helpers
choose one matching page even when
separate readers have distinct pagination IDs and identical business arguments;
`insertAtPosition` skips loaded-empty pages. These are version-specific observed
limits, not guarantees about other releases. Inspect the installed implementation
and exercise multiple reader groups and loaded-empty results. Map every affected
group through the native local store where needed, or retain CONDITIONAL; do not
claim a single helper call establishes all-reader coverage.

Preserve page metadata, filters, totals, and ordering. Do not assert an item is
present in unloaded pages or fabricate cursors. For create/delete/rename overlap,
prove layer replay, order of server outcomes, identity reconciliation, navigation,
and retry semantics. Do not bolt on old-snapshot rollback when an observed gap
belongs to the query mapping or domain contract.

## Convex/TanStack Adapter

Prefer Convex mutation optimism for reactive adapter reads. Verify a shared
`ConvexReactClient`, the `ConvexQueryClient` connection to the actual `QueryClient`,
provider coverage, and the actual mutation hook (`useConvexMutation` is the native
Convex hook). Package presence or both providers alone is not behavioral proof.

The documented adapter is beta; check the installed version/current guidance.
Do not assume an ordinary TanStack cache patch survives incoming subscriptions,
or ordinary invalidation/refetch semantics apply to reactive queries. Prove that
each native and adapter reader sees pending, success, and rejection, including
navigation while pending. If that cannot be established, remain CONDITIONAL.
An independent REST/TanStack copy is not automatically an adapter-backed reader.

## Sources and Version Lookup

Use installed APIs and generated types first. Fetch only the relevant official
guidance if signatures or behavior are uncertain; no particular MCP is required.

- [Optimistic updates](https://docs.convex.dev/client/react/optimistic-updates)
- [Local store API](https://docs.convex.dev/api/interfaces/browser.OptimisticLocalStore)
- [React mutation API](https://docs.convex.dev/api/interfaces/react.ReactMutation)
- [React pagination helpers](https://docs.convex.dev/api/modules/react)
- [Pagination](https://docs.convex.dev/database/pagination)
- [TanStack adapter](https://docs.convex.dev/client/tanstack/tanstack-query)

## Implementation example

After approval, read the one example that matches the write.

- [Set-to-value favorite across query variants](./patterns/convex-favorite.md)
