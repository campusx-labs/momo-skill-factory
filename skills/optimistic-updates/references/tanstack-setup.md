# TanStack Foundation and Migration

## Approved Foundation

Verify React Query v5 against the executable app's resolved dependencies,
React (v5 requires 18+), web/native framework, and transport. Choose a compatible
release for any proposed install. Trace the actual `QueryClientProvider`,
client instance, and navigation coverage. Keep a stable client across
browser/native renders and isolate server clients per SSR request.
Expose affected static SSR values through an approved reactive client reader.
Keep server auth and validation on the server.

Reuse key factories incorporating tenant, ID, filter, sort, and other fetch
inputs. Group entries only when their shapes support the same transformation.
Preserve infinite-query `pages` and `pageParams`; use only established positions
and cursors. For native app focus and connectivity, inspect and reuse compatible
`focusManager`, `onlineManager`, AppState and NetInfo/Expo wiring. Treat screen
focus as a separate lifecycle.

## Required Migration

Use the [approval and decline rules](../SKILL.md#contract). For affected
ordinary API records, name provider changes, packages, and every reader/writer
that must move. List compatibility upgrades separately. Preserve the transport
(including GraphQL), API, unrelated domains, and dependencies/caches they still use.
Retire competing ownership for the migrated records. Do not claim the current
client is inherently incapable of optimism.

| Current path | Preserve during cutover |
| --- | --- |
| Fetch hooks | Auth/session inputs, cancellation, errors, shared keys and provider coverage |
| Apollo / Relay | Operations, variables, normalized fragment readers, connections, partial-data errors and subscriptions |
| RTK Query | Endpoint arguments, hook callers, tags and selectors. Keep unrelated Redux UI state. |
| SWR | Provider boundaries, keys, mutate callers and focus/reconnect |
| Router loaders/actions | Pending navigation, redirects, action errors and revalidation. Loaders can prefetch the shared client. |
| Next.js / SSR | Request isolation, hydration, server-only auth/validation and reactive client reads |

Preserve existing offline persistence, operation identity, retry and conflict
guarantees. Evidence for delivery after restart requires a durable queue,
reconnect policy and authoritative deduplication/outcome handling beyond the
in-memory cache.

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
