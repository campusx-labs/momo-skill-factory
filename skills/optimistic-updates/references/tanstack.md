# TanStack Query: Ordinary API Data

## Contents

- [Approved foundation](#approved-foundation)
- [Required migration](#required-migration)
- [Concurrency and lifecycle](#concurrency-and-lifecycle)
- [Multi-reader cache patch](#multi-reader-cache-patch)
- [Pending read projection](#pending-read-projection)
- [Overlapping toggle](#overlapping-toggle)
- [Create with temporary identity](#create-with-temporary-identity)
- [Development-only response control](#development-only-response-control)
- [Sources and version lookup](#sources-and-version-lookup)

## Approved Foundation

Verify React Query v5 against the executable app's resolved dependencies,
React (v5 requires 18+), web/native framework, and transport. Choose a compatible
release for any proposed install. Trace the actual `QueryClientProvider`,
client instance, and navigation coverage. Keep a stable
client across browser/native renders and isolate server clients per SSR request.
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
Retire competing ownership for the migrated records.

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

## Concurrency and Lifecycle

Pick shared single-flight gating for the entire conflict domain (all callers,
including rename/delete) or operation-aware overlap. Reconcile and roll back
only the relevant operation and fields. Whole-query snapshots can erase writes
to other records even when same-entity writes are gated. Scope IDs serialize
execution; queued optimistic callbacks can already have run.

Keep shared callbacks on the mutation configuration. Per-call callbacks may
disappear on unmount or differ for consecutive calls. Preserve existing
local/global callbacks and their ordering.

1. `onMutate`: await cancellation of conflicting reads where supported, snapshot
   only what recovery needs, and patch each cached shape immutably or use a
   shared pending projection.
2. `onError`: remove definitively rejected intent while retaining retry input.
   Reconcile unknown outcomes through the authoritative contract and keep
   conflicting writes gated while unresolved.
3. `onSuccess`: apply canonical fields and IDs in operation order. Make
   committed results visible before removing the pending layer. Keep acceptance
   distinct from client reconciliation.
4. `onSettled`: revalidate at a safe point or protect pending operations during
   refetch. Await required reads and check errors as well as completion.

Record confirmed success per operation at the `mutationFn`/transport boundary.
An awaited local or global callback can throw after success and enter
`onError`. Catch/report reconciliation and refetch failures separately and
recover that client path, preserving acceptance and avoiding repeat writes.

Query cancellation concerns reads. A server mutation can still commit. Verify
that transport uses `AbortSignal` and check Suspense limitations. Start a background
GET, rename, unmount the last observer, and remount while pending. Check the
installed minor version's cancellation/revert behavior and the cross-caller
gate. Last-observer cancellation can restore an older snapshot. Unlimited
`gcTime` and mutation scope alone leave this risk unresolved.
Use an owner-level pending policy when cancellation alone leaves stale reads.

## Multi-Reader Cache Patch

**Use when (React Query v5):** detail and uniform list variants already hold the
record. An approved read policy covers first mounts and protects in-flight
patches from refetches. Names affect neither membership nor order.

**Adapt:** use the app's scoped keys, shared per-record gate and transport.
`renameWithResolvedOutcome` confirms acceptance (returning canonical name) or
rejects definitively, resolving ambiguity inside the operation. Mark the cached
field with the operation's unique token. Other writers of that field replace
the marker with their own update. Use a fresh input object for each attempt.
Keep `reportReadError` non-throwing. Where
incoming reads can overwrite pending values, use the
[pending projection](#pending-read-projection) as the owner-level solution.
For same-record overlap, use operation-aware projection over a canonical base
so a snapshot taken under an earlier operation cannot resurrect rejected intent.

```ts
import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { useRef } from "react";

type Task = { id: string; name: string; renameToken?: string };
type Rename = { id: string; name: string; operationId: string };

export function usePatchTaskRename(
  renameWithResolvedOutcome: (input: Rename) => Promise<{ name: string }>,
  reportReadError: (error: unknown) => void,
) {
  const client = useQueryClient();
  const accepted = useRef(new WeakSet<Rename>()).current;
  const lists = { queryKey: ["tasks", "list"] };
  const detail = (id: string) => ["tasks", "detail", id] as const;

  return useMutation({
    mutationKey: ["rename-task"],
    mutationFn: async (input: Rename) => {
      const saved = await renameWithResolvedOutcome(input);
      accepted.add(input);
      return saved;
    },
    retry: false,
    onMutate: async ({ id, name, operationId }) => {
      await client.cancelQueries({ queryKey: ["tasks"] });
      const saved = new Map<QueryKey, string>();
      for (const [key, rows] of client.getQueriesData<Task[]>(lists)) {
        const row = rows?.find((task) => task.id === id);
        if (row) saved.set(key, row.name);
      }
      const detailName = client.getQueryData<Task>(detail(id))?.name;
      const patch = (task: Task) =>
        task.id === id ? { ...task, name, renameToken: operationId } : task;
      client.setQueriesData<Task[]>(lists, (rows) => rows?.map(patch));
      client.setQueryData<Task>(detail(id), (task) => task && patch(task));
      return { saved, detailName };
    },
    onError: (error, input, snapshot) => {
      if (accepted.has(input)) {
        reportReadError(error);
        return;
      }
      if (!snapshot) return;
      const restore = (task: Task, previousName: string) =>
        task.id === input.id && task.renameToken === input.operationId
          ? { ...task, name: previousName, renameToken: undefined }
          : task;
      for (const [key, previousName] of snapshot.saved) {
        client.setQueryData<Task[]>(key, (rows) =>
          rows?.map((task) => restore(task, previousName)),
        );
      }
      const previousName = snapshot.detailName;
      if (previousName !== undefined) {
        client.setQueryData<Task>(detail(input.id), (task) =>
          task && restore(task, previousName),
        );
      }
    },
    onSuccess: ({ name }, { id, operationId }) => {
      try {
        const confirm = (task: Task) =>
          task.id === id && task.renameToken === operationId
            ? { ...task, name, renameToken: undefined }
            : task;
        client.setQueriesData<Task[]>(lists, (rows) => rows?.map(confirm));
        client.setQueryData<Task>(detail(id), (task) => task && confirm(task));
      } catch (error) {
        reportReadError(error);
      }
    },
    onSettled: async () => {
      try {
        await client.invalidateQueries({ queryKey: ["tasks"] }, { throwOnError: true });
      } catch (error) {
        reportReadError(error);
      }
    },
  });
}
```

## Pending Read Projection

**Use when (React Query v5):** a GET or first mount can encounter an unconfirmed
write. Put the overlay in the existing shared per-record read layer. If that
layer is missing, name a shared read-hook refactor in the proposal and get
approval for it. Make every affected reader use the projection.

**Adapt:** these list/detail queries return compatible complete tasks; a shared
gate allows one unresolved rename per task. Use the actual compatible keys and
handle projection before filter, sort, or derivation. Wire the same mutation key
to the owning mutation; it keeps ambiguity pending until resolved, cancels stale
reads and reconciles canonical data on success, then clears pending. This is an
alternative to storing provisional names in raw query results. `setQueriesData`
patches only existing entries and `useMutationState` supplies variables to readers
rather than updating cache data itself.

```ts
import { useMutationState, useQuery, useQueryClient } from "@tanstack/react-query";

type Task = { id: string; name: string; done: boolean };
type Rename = { id: string; name: string };

export const projectRenameKey = ["rename-task"] as const;
const taskListKey = ["tasks", "list", "all"] as const;

function isRename(value: unknown): value is Rename {
  return typeof value === "object" && value !== null &&
    "id" in value && typeof value.id === "string" &&
    "name" in value && typeof value.name === "string";
}

function usePendingRenames() {
  return useMutationState({
    filters: { mutationKey: projectRenameKey, exact: true, status: "pending" },
    select: (mutation) => mutation.state.variables,
  }).filter(isRename);
}

function projectTask(task: Task, pending: Rename[]): Task {
  const rename = pending.find((operation) => operation.id === task.id);
  return rename ? { ...task, name: rename.name } : task;
}

export function useTask(
  id: string,
  getTask: (id: string, signal: AbortSignal) => Promise<Task | null>,
) {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: ["tasks", "detail", id],
    queryFn: ({ signal }) => getTask(id, signal),
  });
  const pending = usePendingRenames();
  const compatible = pending.some((rename) => rename.id === id)
    ? client.getQueryData<Task[]>(taskListKey)?.find((task) => task.id === id)
    : undefined;
  const base = query.data === undefined ? compatible : query.data;
  return { query, task: base ? projectTask(base, pending) : base };
}

export function useTaskList(getTasks: (signal: AbortSignal) => Promise<Task[]>) {
  const query = useQuery({
    queryKey: taskListKey,
    queryFn: ({ signal }) => getTasks(signal),
  });
  const pending = usePendingRenames();
  return { query, tasks: query.data?.map((task) => projectTask(task, pending)) };
}
```

Render the projected `task` when available, even while the detail GET loads.
Keep that GET enabled and project each response. Keep authoritative `null`
distinct from missing cache data. If a seed arrives through another key after
mount, subscribe to that key (or use the existing shared record observer).
Use the [first mount and stale GET check](verification.md#manual-pending-reader-script).

## Overlapping Toggle

**Use when (React Query v5):** users can set a boolean repeatedly while earlier
writes are pending. The API accepts the desired boolean and reads after
settlement reflect the accepted result.

**Adapt:** every writer of this field shares the scope for the record. Supply
explicit desired values. For an invert button, calculate each next value from
the latest intent at click time, including queued operations between renders.
Use scoped keys and apply the reader helper wherever the field appears.
`setDoneWithResolvedOutcome` resolves unknown outcomes before the next write
runs. `reconcileDone` immutably applies the confirmed boolean to the actual
affected query shapes under the same client.

```ts
import { useMutation, useMutationState, useQueryClient, type QueryClient } from "@tanstack/react-query";

const toggleKey = (id: string) => ["task", id, "set-done"] as const;

export function usePendingDone(id: string, base: boolean): boolean {
  const operations = useMutationState({
    filters: { mutationKey: toggleKey(id), exact: true, status: "pending" },
    select: (mutation) => ({
      order: mutation.mutationId,
      done: mutation.state.variables,
    }),
  });
  const latest = operations.reduce<(typeof operations)[number] | undefined>(
    (last, op) => !last || op.order > last.order ? op : last,
    undefined,
  );
  return typeof latest?.done === "boolean" ? latest.done : base;
}

export function useToggleTask(
  id: string,
  setDoneWithResolvedOutcome: (id: string, done: boolean) => Promise<boolean>,
  reconcileDone: (client: QueryClient, id: string, done: boolean) => void,
  reportReadError: (error: unknown) => void,
) {
  const client = useQueryClient();
  return useMutation({
    mutationKey: toggleKey(id),
    scope: { id: `task:${id}` },
    mutationFn: (done: boolean) => setDoneWithResolvedOutcome(id, done),
    retry: false,
    onSuccess: async (confirmedDone) => {
      try {
        await client.cancelQueries({ queryKey: ["tasks"] });
        reconcileDone(client, id, confirmedDone);
      } catch (error) {
        reportReadError(error);
      }
    },
    onSettled: async () => {
      try {
        await client.invalidateQueries({ queryKey: ["tasks"] }, { throwOnError: true });
      } catch (error) {
        reportReadError(error);
      }
    },
  });
}
```

Keep authoritative values in the query cache. A rejected update drops only its
own intent when the mutation settles. A queued newer intent keeps displaying
its value across revalidation. If a refetch fails, expose the read error and
repair the read path. Keep the confirmed data applied by `reconcileDone`.

## Create with Temporary Identity

**Use when (React Query v5):** an unfiltered newest-first view can show a pending
row, and the server deduplicates a request ID and returns that ID in reads.

**Adapt:** thread an approved request ID and complete authoritative result
through the actual API. Reuse one attempt ID on safe retry and keep the draft
on failure. Give all affected readers the shared projection using their
membership/count rules. Use the parent's existing route intent/focus guard.
This example assumes an authoritative newest-first sequence, read-your-writes
after acceptance, and a transport resolving ambiguous results before settlement.

```ts
import { useMutation, useMutationState, useQueryClient } from "@tanstack/react-query";

type Attempt = { requestId: string; name: string };
type SavedTask = Attempt & { id: string; sequence: number };
type TaskRow = { key: string; name: string; serverId: string | null };

const createKey = ["create-task"] as const;
const newestTasks = ["tasks", "newest"] as const;

function isAttempt(value: unknown): value is Attempt {
  return typeof value === "object" && value !== null &&
    "requestId" in value && typeof value.requestId === "string" &&
    "name" in value && typeof value.name === "string";
}

export function useTaskRows(saved: SavedTask[]): TaskRow[] {
  const pending = useMutationState({
    filters: { mutationKey: createKey, exact: true, status: "pending" },
    select: (mutation) => mutation.state.variables,
  }).filter(isAttempt).reverse();
  const seen = new Set(saved.map((task) => task.requestId));
  const rows: TaskRow[] = [];
  for (const attempt of pending) {
    if (seen.has(attempt.requestId)) continue;
    seen.add(attempt.requestId);
    rows.push({ key: `temp:${attempt.requestId}`, name: attempt.name, serverId: null });
  }
  return rows.concat(saved.map((task) => ({
    key: task.id, name: task.name, serverId: task.id,
  })));
}

export function useCreateTask(
  createWithResolvedOutcome: (attempt: Attempt) => Promise<SavedTask>,
  reportReadError: (error: unknown) => void,
) {
  const client = useQueryClient();
  return useMutation({
    mutationKey: createKey,
    mutationFn: createWithResolvedOutcome,
    retry: false,
    onSuccess: async (created) => {
      try {
        await client.cancelQueries({ queryKey: newestTasks, exact: true });
        client.setQueryData<SavedTask[]>(newestTasks, (rows) => {
          if (!rows) return rows;
          const others = rows.filter((task) =>
            task.id !== created.id && task.requestId !== created.requestId,
          );
          return [created, ...others].sort((a, b) => b.sequence - a.sequence);
        });
        await client.invalidateQueries({ queryKey: newestTasks }, { throwOnError: true });
      } catch (error) {
        reportReadError(error);
      }
    },
  });
}

export async function submitCreate(
  attempt: Attempt, // allocate requestId once before the first submission
  create: (attempt: Attempt) => Promise<SavedTask>,
  openIfStillIntended: (serverId: string) => void,
) {
  const saved = await create(attempt); // pass mutation.mutateAsync
  openIfStillIntended(saved.id);
}
```

Keep pending rows display-only until confirmed. For overlapping creates, derive
order from the server's real sort key or revalidate before claiming canonical
order. Preserve an acceptance record at the transport boundary if global
callbacks can turn it into a client error. Handle rejection through the existing
action flow, preserving the attempted input.

## Development-Only Response Control

**Use when (React Query v5):** existing test tooling can swap in a transport
for a disposable target and needs a deterministic hold and rejection.

**Adapt:** shown with Vite's `import.meta.env.DEV`. On native, use the target's
`__DEV__` build guard. Wire the fixture and sandbox checks through existing
test/dev-only setup. Use the app's definitive rejection type for a write stopped
before sending, and control stale GET responses separately.

```ts
export function controlledWrite<T, R>(
  realWrite: (input: T) => Promise<R>,
  fixture: { wait: Promise<"send" | "reject">; rejection: Error } | undefined,
  isIsolatedFixture: boolean,
): (input: T) => Promise<R> {
  if (!import.meta.env.DEV || !isIsolatedFixture || !fixture) return realWrite;
  return async (input) => {
    const decision = await fixture.wait;
    if (decision === "reject") throw fixture.rejection;
    return realWrite(input);
  };
}
```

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
