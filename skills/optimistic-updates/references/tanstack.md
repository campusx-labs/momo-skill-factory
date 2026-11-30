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
4. For a pending-status projection, await revalidation in `onSuccess` and start
   background revalidation in `onError`. Do not await revalidation in
   `onSettled`. The overlay stays until settlement, then the canonical value
   shows unless a newer intent is pending. Check read errors explicitly because
   a resolved promise alone does not prove a successful refetch.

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
`renameTask` sends the desired name and returns the canonical name. For a lost
response, [refetch the task or resend that name](assessment.md#recover-unknown-outcomes)
under the same gate. Use rollback for definitive rejection. Mark the cached
field with a client-only patch token. Other writers of that field replace the
marker with their own update. Use a fresh input object for each attempt.
Keep `reportReadError` non-throwing. Where
incoming reads can overwrite pending values, use the
[pending projection](#pending-read-projection) as the owner-level solution.
For same-record overlap, use operation-aware projection over a canonical base
so a snapshot taken under an earlier operation cannot resurrect rejected intent.

```ts
import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { useRef } from "react";

type Task = { id: string; name: string; renameToken?: string | undefined };
type Rename = { id: string; name: string };
type RenameOperation = Rename & { patchToken: string };

export function usePatchTaskRename(
  renameTask: (input: Rename) => Promise<{ name: string }>,
  reportReadError: (error: unknown) => void,
) {
  const client = useQueryClient();
  const accepted = useRef(new WeakSet<RenameOperation>()).current;
  const reads = { queryKey: ["tasks"] };
  const lists = { queryKey: ["tasks", "list"] };
  const detail = (id: string) => ["tasks", "detail", id] as const;
  const revalidate = () => client.invalidateQueries(reads, { throwOnError: true })
    .catch(reportReadError);

  return useMutation({
    mutationKey: ["rename-task"],
    mutationFn: async (input: RenameOperation) => {
      const saved = await renameTask({ id: input.id, name: input.name });
      accepted.add(input);
      return saved;
    },
    retry: false,
    onMutate: async ({ id, name, patchToken }) => {
      await client.cancelQueries(reads);
      const saved = new Map<QueryKey, string>();
      for (const [key, rows] of client.getQueriesData<Task[]>(lists)) {
        const row = rows?.find((task) => task.id === id);
        if (row) saved.set(key, row.name);
      }
      const detailName = client.getQueryData<Task>(detail(id))?.name;
      const patch = (task: Task) =>
        task.id === id ? { ...task, name, renameToken: patchToken } : task;
      client.setQueriesData<Task[]>(lists, (rows) => rows?.map(patch));
      client.setQueryData<Task>(detail(id), (task) => task && patch(task));
      return { saved, detailName };
    },
    onError: (error, input, snapshot) => {
      if (accepted.has(input)) {
        reportReadError(error);
        void revalidate();
        return;
      }
      if (!snapshot) return;
      const restore = (task: Task, previousName: string) =>
        task.id === input.id && task.renameToken === input.patchToken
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
      void revalidate();
    },
    onSuccess: async ({ name }, { id, patchToken }) => {
      try {
        const confirm = (task: Task) =>
          task.id === id && task.renameToken === patchToken
            ? { ...task, name, renameToken: undefined }
            : task;
        client.setQueriesData<Task[]>(lists, (rows) => rows?.map(confirm));
        client.setQueryData<Task>(detail(id), (task) => task && confirm(task));
      } catch (error) {
        reportReadError(error);
      }
      await revalidate();
    },
  });
}
```

## Pending Read Projection

**Use when (React Query v5):** a GET or first mount can encounter an unconfirmed
write. Put the overlay in the existing shared per-record read layer. If that
layer is missing, name a shared read-hook refactor in the proposal and get
approval for it. Make every affected reader use the projection. Do not rely on
a screen-local overlay or `setQueriesData` alone to cover a future key.

**Adapt:** these list/detail queries return compatible complete tasks and reflect
the accepted write after success (read-your-writes). If reads lag, prove how to
recognize that they have caught up before clearing the pending layer. A shared
gate serializes conflicting writes per task. Use the same mutation key for the
owning mutation and all readers. Apply the projection before filtering, sorting,
or deriving values. If `renameTask` loses a response, [refetch the authoritative
task or resend the same name](assessment.md#recover-unknown-outcomes) within
the current conflict policy.

This example requires non-throwing post-commit callbacks, including global
`MutationCache` callbacks, and a non-throwing `reportReadError`. With fallible
callbacks, use the [per-operation acceptance rule](#concurrency-and-lifecycle)
to recover the read path without repeating the write. Keep error and settled
callbacks free of awaited work on rejection. On success, cancel stale reads,
apply canonical data, and await mounted revalidation, including detail's first
GET if cancelled. Keep provisional names out of raw query results.
`setQueriesData` patches existing entries and `useMutationState` supplies
variables for the read overlay.

```ts
import { useMutation, useMutationState, useQuery, useQueryClient } from "@tanstack/react-query";

type Task = { id: string; name: string; done: boolean };
type Rename = { id: string; name: string };
type PendingRename = Rename & { order: number };

export const projectRenameKey = ["rename-task"] as const;
const taskListKey = ["tasks", "list", "all"] as const;
const taskDetailKey = (id: string) => ["tasks", "detail", id] as const;

function isRename(value: unknown): value is Rename {
  return typeof value === "object" && value !== null &&
    "id" in value && typeof value.id === "string" &&
    "name" in value && typeof value.name === "string";
}

function usePendingRenames() {
  const operations = useMutationState({
    filters: { mutationKey: projectRenameKey, exact: true, status: "pending" },
    select: (mutation) => ({
      order: mutation.mutationId,
      input: mutation.state.variables,
    }),
  });
  const latestByTask = new Map<string, PendingRename>();
  for (const { order, input } of operations) {
    if (!isRename(input)) continue;
    const current = latestByTask.get(input.id);
    if (!current || order > current.order) {
      latestByTask.set(input.id, { ...input, order });
    }
  }
  return latestByTask;
}

function projectTask(task: Task, pending: ReadonlyMap<string, PendingRename>): Task {
  const rename = pending.get(task.id);
  return rename ? { ...task, name: rename.name } : task;
}

export function useTask(
  id: string,
  getTask: (id: string, signal: AbortSignal) => Promise<Task | null>,
) {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: taskDetailKey(id),
    queryFn: ({ signal }) => getTask(id, signal),
  });
  const pending = usePendingRenames();
  const compatible = pending.has(id)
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

export function useProjectTaskRename(
  renameTask: (input: Rename) => Promise<Task>,
  reportReadError: (error: unknown) => void,
) {
  const client = useQueryClient();
  const reads = { queryKey: ["tasks"] };
  const revalidate = () => client.invalidateQueries(reads, { throwOnError: true })
    .catch(reportReadError);

  return useMutation({
    mutationKey: projectRenameKey,
    mutationFn: renameTask,
    retry: false,
    onError: () => {
      void revalidate();
    },
    onSuccess: async (saved) => {
      try {
        await client.cancelQueries(reads);
        client.setQueryData<Task | null>(taskDetailKey(saved.id), (task) =>
          task === undefined ? saved : task && { ...task, name: saved.name },
        );
        client.setQueryData<Task[]>(taskListKey, (rows) => rows?.map((task) =>
          task.id === saved.id ? { ...task, name: saved.name } : task,
        ));
      } catch (error) {
        reportReadError(error);
      }
      await revalidate();
    },
  });
}
```

Render the projected `task` when available, even while the detail GET loads.
Keep that GET enabled and project each response. Do not substitute a list seed
for authoritative `null` or use a partial list row as a complete detail.
If a seed arrives through another key after mount, subscribe to that key
or use the existing shared record observer.
Use the [first-mount, stale GET and held-revalidation check](verification.md#manual-pending-reader-script).

## Overlapping Toggle

**Use when (React Query v5):** each event supplies an explicit desired boolean,
even while other writes are pending. The API returns the authoritative task and
later reads reflect the accepted value.

**Adapt:** share the scope across writers and use the app's actual keys and
shapes. This example uses one detail and uniform lists whose membership and
order are independent of `done`. Apply the projection wherever the field
appears. For an invert button, derive the explicit next value from the latest
projection at click time. A value captured from the last render can miss an
intent queued between renders. Read the shared latest intent synchronously or
gate clicks if that can happen. If `setDone` loses a response, [refetch the task
or resend the same boolean](assessment.md#recover-unknown-outcomes) under the
same scope. Keep local and global rejection callbacks free of awaited work.
Keep `reportReadError` non-throwing.

```ts
import { useMutation, useMutationState, useQueryClient } from "@tanstack/react-query";

type Task = { id: string; name: string; done: boolean };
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
  setDone: (id: string, done: boolean) => Promise<Task>,
  reportReadError: (error: unknown) => void,
) {
  const client = useQueryClient();
  const reads = { queryKey: ["tasks"] };
  const revalidate = () => client.invalidateQueries(reads, { throwOnError: true })
    .catch(reportReadError);

  return useMutation({
    mutationKey: toggleKey(id),
    scope: { id: `task:${id}` },
    mutationFn: (done: boolean) => setDone(id, done),
    retry: false,
    onError: () => {
      void revalidate(); // let rejection remove this operation before the GET returns
    },
    onSuccess: async (saved) => {
      try {
        await client.cancelQueries(reads);
        client.setQueryData(["tasks", "detail", id], saved);
        client.setQueriesData<Task[]>({ queryKey: ["tasks", "list"] }, (rows) =>
          rows?.map((task) => task.id === id ? { ...task, done: saved.done } : task),
        );
      } catch (error) {
        reportReadError(error);
      }
      await revalidate();
    },
  });
}
```

Keep authoritative values in the query cache. A definitive rejection exits
pending immediately while its GET runs in the background. A newer queued intent
stays visible across that GET. Hold revalidation open and verify both cases.
Report read failures separately from write outcomes.

## Create with Temporary Identity

**Use when (React Query v5):** the canonical newest-first list is loaded before
submission and stays cached through reconciliation. The server deduplicates
a request ID and returns it in reads. Enable this pattern only once that list
is loaded, including a loaded-empty list. Disable submission while loading and
guard against a missing list at the submit boundary.

**Adapt:** thread an approved request ID and complete authoritative result
through the actual API. Reuse one attempt ID on safe retry and keep the draft
on failure. Give all affected readers the shared projection using their
membership/count rules. Use the parent's existing route intent/focus guard.
A known confirmed row does not establish the contents of an unloaded list.
For creation before list load, keep that row separately by request ID under the
same owner until an authoritative list includes it.
This example assumes an authoritative newest-first sequence and read-your-writes
after acceptance. For a lost create response, `createTask` looks up the outcome
if supported or [resends the same request ID under the server's deduplication
contract](assessment.md#recover-unknown-outcomes). Keep unresolved outcomes
distinct from rejection.

```ts
import { useMutation, useMutationState, useQueryClient, type QueryClient } from "@tanstack/react-query";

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
    rows.push({ key: attempt.requestId, name: attempt.name, serverId: null });
  }
  return rows.concat(saved.map((task) => ({
    key: task.requestId, name: task.name, serverId: task.id,
  })));
}

export function useCreateTask(
  createTask: (attempt: Attempt) => Promise<SavedTask>,
  reportReadError: (error: unknown) => void,
) {
  const client = useQueryClient();
  return useMutation({
    mutationKey: createKey,
    mutationFn: createTask,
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
  client: QueryClient,
  attempt: Attempt, // allocate requestId once before the first submission
  create: (attempt: Attempt) => Promise<SavedTask>,
  openIfStillIntended: (serverId: string) => void,
) {
  if (client.getQueryData<SavedTask[]>(newestTasks) === undefined) return;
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

**Adapt:** select the build guard for the target. Metro does not provide
`import.meta.env`. Wire the fixture and sandbox checks through existing
test/dev-only setup. Use the app's definitive rejection type for a write
stopped before sending, and control stale GET responses separately.

```ts
const isDevelopment = import.meta.env.DEV; // Vite
// Expo and React Native: replace the line above with const isDevelopment = __DEV__;

export function controlledWrite<T, R>(
  realWrite: (input: T) => Promise<R>,
  fixture: { wait: Promise<"send" | "reject">; rejection: Error } | undefined,
  isIsolatedFixture: boolean,
): (input: T) => Promise<R> {
  if (!isDevelopment || !isIsolatedFixture || !fixture) return realWrite;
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
