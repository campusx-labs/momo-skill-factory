# Set a Favorite Across List, Detail, and Count

## Contents

- [When to use it](#when-to-use-it)
- [Copyable hook](#copyable-hook)

## When to Use It

**Use when (React Query v5):** a task's favorite flag is displayed in an
unfiltered list, a detail view and a count of that list. The field changes
neither membership nor order. This is the default pattern for explicit field writes.

**Adapt:** use the app's authenticated client and scoped keys. Call
`useSetFavorite(id)` during render. Pass the checkbox's desired boolean to
`mutate` in its event handler. An invert button needs the latest intent at click time. A render
can predate a queued intent, so read the owner synchronously or gate clicks.
Use `useFavoriteCount` for the list-derived count.

The fixture has no status endpoint. Prefer one when the app provides it.
The handler only sets the field. HTTP 200 confirms the write and 422 proves
rejection. The recovery
GET is authoritative for the final state after a lost response.
The recovery GET runs inside the mutation and keeps its scope held.
A matching GET means display agreement. Only an accepted response gives
`status: "accepted"`. If recovery fails, the owner blocks further writes to
that task until `resolveTaskWrite` reads the authoritative task. Surface that
error and offer an explicit refresh. Use the [repeatability rule](../assessment.md#recover-unknown-outcomes)
for revision conflicts, retries and side effects. Keep post-commit callbacks
non-throwing or use the [acceptance rule](../tanstack.md#concurrency-and-lifecycle).
Keep rejection callbacks free of awaited work.

Pass the desired value to the mutation. All conflicting writers share its scope. Existing and new readers use the shared projection.
Render a compatible cached task even if detail is loading. A separate complete
seed that can arrive later needs a subscription. Apply the projection before
deriving counts, membership, or order. Preserve authoritative `null`; keep
missing fields loading. Check [first mount, stale reads and rejection](../verification-examples/pending-readers.md).

## Copyable Hook

```ts
import { useMutation, useMutationState, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";

type Task = { id: string; name: string; favorite: boolean };
type Result = { task: Task; status: "accepted" | "observed-match" | "observed-different" };
class RejectedWrite extends Error {}
export class UnresolvedWrite extends Error {}

const reads = { queryKey: ["tasks"] };
const lists = { queryKey: ["tasks", "list"] };
const listKey = ["tasks", "list", "all"] as const;
const detailKey = (id: string) => ["tasks", "detail", id] as const;
const taskUrl = (id: string) => "/api/tasks/" + encodeURIComponent(id);

const blockedTasks = new WeakMap<QueryClient, Map<string, UnresolvedWrite>>();
function blocked(client: QueryClient) {
  let ids = blockedTasks.get(client);
  if (!ids) blockedTasks.set(client, ids = new Map());
  return ids;
}

async function read<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { cache: "no-store", signal: signal ?? null });
  if (!response.ok) throw new Error("Task read failed");
  return response.json();
}

async function write(client: QueryClient, id: string, favorite: boolean): Promise<Result> {
  if (blocked(client).has(id)) throw new UnresolvedWrite("Resolve the earlier write first");

  let response: Response | undefined;
  try {
    response = await fetch(taskUrl(id) + "/favorite", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ favorite }),
    });
    if (response.status === 200) return { task: await response.json(), status: "accepted" };
  } catch {
    // A missing response or result can follow a committed write.
  }
  if (response?.status === 422) throw new RejectedWrite("The server rejected the change");

  try {
    const task = await read<Task>(taskUrl(id));
    return {
      task,
      status: task.favorite === favorite ? "observed-match" : "observed-different",
    };
  } catch {
    const error = new UnresolvedWrite("Write outcome is unknown. Refresh before trying again.");
    blocked(client).set(id, error);
    throw error;
  }
}

function applyTask(client: QueryClient, task: Task) {
  const apply = (current: Task) => ({ ...current, favorite: task.favorite });
  client.setQueryData<Task | null>(detailKey(task.id), (current) =>
    current === undefined ? task : current && apply(current),
  );
  client.setQueriesData<Task[]>(lists, (rows) => rows?.map((current) =>
    current.id === task.id ? apply(current) : current,
  ));
}

export async function resolveTaskWrite(client: QueryClient, id: string) {
  const ids = blocked(client);
  const unresolved = ids.get(id);
  if (!unresolved) return;
  const task = await read<Task>(taskUrl(id));
  await client.cancelQueries(reads);
  if (ids.get(id) !== unresolved) return;
  applyTask(client, task);
  ids.delete(id);
  return task;
}

const mutationKey = ["write-task-favorite"] as const;
function useTaskProjection() {
  const operations = useMutationState({
    filters: { mutationKey, status: "pending" },
    select: (mutation) => ({
      id: mutation.options.mutationKey?.[1],
      value: mutation.state.variables,
      order: mutation.mutationId,
    }),
  });
  const latest = new Map<string, { value: boolean; order: number }>();
  for (const { id, value, order } of operations) {
    if (typeof id !== "string" || typeof value !== "boolean") continue;
    const current = latest.get(id);
    if (!current || current.order < order) latest.set(id, { value, order });
  }
  return {
    has: (id: string) => latest.has(id),
    task: (task: Task) => {
      const pending = latest.get(task.id);
      return pending ? { ...task, favorite: pending.value } : task;
    },
  };
}

export function useTaskList() {
  const query = useQuery({
    queryKey: listKey,
    queryFn: ({ signal }) => read<Task[]>("/api/tasks", signal),
  });
  const project = useTaskProjection();
  return { query, tasks: query.data?.map(project.task) };
}

export function useTask(id: string) {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: detailKey(id),
    queryFn: ({ signal }) => read<Task | null>(taskUrl(id), signal),
  });
  const project = useTaskProjection();
  const base = query.data === undefined && project.has(id)
    ? client.getQueryData<Task[]>(listKey)?.find((task) => task.id === id)
    : query.data;
  return { query, task: base && project.task(base) };
}

export function useSetFavorite(id: string) {
  const client = useQueryClient();
  const revalidate = () => client.invalidateQueries(reads, { throwOnError: true })
    .catch(console.error);
  return useMutation({
    mutationKey: [...mutationKey, id],
    scope: { id: "task:" + id },
    retry: false,
    mutationFn: (favorite: boolean) => write(client, id, favorite),
    onError: (error) => {
      if (error instanceof RejectedWrite) void revalidate();
    },
    onSuccess: async ({ task }) => {
      try {
        await client.cancelQueries(reads);
        applyTask(client, task);
      } catch (error) {
        console.error(error);
      }
      await revalidate();
    },
  });
}

export function useFavoriteCount() {
  return useTaskList().tasks?.filter((task) => task.favorite).length;
}
```
