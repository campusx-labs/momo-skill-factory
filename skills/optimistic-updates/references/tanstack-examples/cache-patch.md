# Multi-Reader Cache Patch

## Contents

- [When to use it](#when-to-use-it)
- [Copyable hook](#copyable-hook)

## When to Use It

**Use when (React Query v5):** detail and uniform list variants already hold
the record. The app has a verified read policy protecting refetches and
future mounts. Names affect neither membership nor order.

**Adapt:** use the app's actual scoped keys and transport. Route every
conflicting writer through the same gate. This example's `rename(name)`
blocks overlapping calls for the same task. For required overlap, use the
[shared projection](pending-rename.md). Keep each patch token client-local.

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

## Copyable Hook

```ts
import { useMutation, useQueryClient, type QueryClient, type QueryKey } from "@tanstack/react-query";
import { useRef } from "react";

type Task = { id: string; name: string; favorite: boolean; patch?: number | undefined };
type Result = { task: Task; status: "accepted" | "observed-match" | "observed-different" };
class RejectedWrite extends Error {}
export class UnresolvedWrite extends Error {}

const reads = { queryKey: ["tasks"] };
const lists = { queryKey: ["tasks", "list"] };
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

async function write(client: QueryClient, id: string, name: string): Promise<Result> {
  if (blocked(client).has(id)) throw new UnresolvedWrite("Resolve the earlier write first");

  let response: Response | undefined;
  try {
    response = await fetch(taskUrl(id), {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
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
      status: task.name === name ? "observed-match" : "observed-different",
    };
  } catch {
    const error = new UnresolvedWrite("Write outcome is unknown. Refresh before trying again.");
    blocked(client).set(id, error);
    throw error;
  }
}

function applyTask(client: QueryClient, task: Task) {
  const apply = (current: Task) => ({ ...current, name: task.name, patch: undefined });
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

type Intent = { name: string; token: number };
let nextToken = 0;

export function usePatchTaskRename(id: string) {
  const client = useQueryClient();
  const resolved = useRef(new WeakSet<Intent>()).current;
  const mutationKey = ["patch-task-name", id] as const;
  const revalidate = () => client.invalidateQueries(reads, { throwOnError: true })
    .catch(console.error);

  const mutation = useMutation({
    mutationKey,
    retry: false,
    mutationFn: async (intent: Intent) => {
      const result = await write(client, id, intent.name);
      resolved.add(intent);
      return result;
    },
    onMutate: async ({ name, token }) => {
      await client.cancelQueries(reads);
      const saved = new Map<QueryKey, string>();
      for (const [key, rows] of client.getQueriesData<Task[]>(lists)) {
        const previous = rows?.find((task) => task.id === id);
        if (previous) saved.set(key, previous.name);
      }
      const detail = client.getQueryData<Task | null>(detailKey(id));
      const patch = (task: Task) => task.id === id ? { ...task, name, patch: token } : task;
      client.setQueriesData<Task[]>(lists, (rows) => rows?.map(patch));
      client.setQueryData<Task | null>(detailKey(id), (task) => task && patch(task));
      return { saved, detail };
    },
    onError: (error, intent, snapshot) => {
      if (resolved.has(intent)) {
        console.error(error);
        void revalidate();
        return;
      }
      if (!(error instanceof RejectedWrite) || !snapshot) return;
      const restore = (task: Task, name: string) =>
        task.id === id && task.patch === intent.token ? { ...task, name, patch: undefined } : task;
      for (const [key, name] of snapshot.saved) {
        client.setQueryData<Task[]>(key, (rows) => rows?.map((task) => restore(task, name)));
      }
      const detail = snapshot.detail;
      if (detail) {
        client.setQueryData<Task | null>(detailKey(id), (task) => task && restore(task, detail.name));
      }
      void revalidate();
    },
    onSuccess: async ({ task }, intent) => {
      try {
        const confirm = (current: Task) => current.id === id && current.patch === intent.token
          ? { ...current, name: task.name, patch: undefined }
          : current;
        client.setQueriesData<Task[]>(lists, (rows) => rows?.map(confirm));
        client.setQueryData<Task | null>(detailKey(id), (current) => current && confirm(current));
      } catch (error) {
        console.error(error);
      }
      await revalidate();
    },
  });

  function rename(name: string) {
    if (blocked(client).has(id) || client.isMutating({ mutationKey, exact: true })) return;
    mutation.mutate({ name, token: ++nextToken });
  }
  return { rename, isPending: mutation.isPending, error: mutation.error, data: mutation.data };
}
```
