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

Use the [shared recovery rules](../tanstack.md#lost-responses-and-stale-reads).
Here, 200 confirms, 422 rejects, and a fenced GET proves final state.

Use a verified read policy that preserves confirmed values through lagging
refetches. Other writers of the name replace the patch marker with their own
update. Revalidate only the affected task and compatible lists.

## Copyable Hook

```ts
import { useMutation, useQueryClient, type Query, type QueryClient, type QueryKey } from "@tanstack/react-query";
import { useRef } from "react";

type Task = { id: string; name: string; favorite: boolean; revision: number; patch?: number | undefined };
type Result = { task: Task; status: "accepted" | "observed-match" | "observed-different" };
class RejectedWrite extends Error {}
export class UnresolvedWrite extends Error {}

const lists = { queryKey: ["tasks", "list"] };
const detailKey = (id: string) => ["tasks", "detail", id] as const;
const affected = (id: string) => ({
  predicate: ({ queryKey: key }: Query) => key[0] === "tasks" &&
    (key[1] === "list" || key[1] === "detail" && key[2] === id),
});
const exactDetail = (id: string) => ({ queryKey: detailKey(id), exact: true });
const taskUrl = (id: string) => "/api/tasks/" + encodeURIComponent(id);

const gates = ["task-write-gate"] as const;
const gate = (id: string) => [...gates, id] as const;
const scopeFor = (id: string) => ({ id: "task:" + id });
function block(client: QueryClient, id: string, error: UnresolvedWrite): never {
  client.setQueryDefaults(gates, { gcTime: Infinity });
  client.setQueryData(gate(id), Symbol());
  throw error;
}

async function read<T>(url: string, signal: AbortSignal | null = null, fenced = false): Promise<T> {
  const response = await fetch(url, { cache: "no-store", signal });
  if (!response.ok || fenced && response.headers.get("X-Task-Writes-Fenced") !== "1") {
    throw new Error("Task read failed or older writes can still commit");
  }
  return response.json();
}

async function write(client: QueryClient, id: string, name: string): Promise<Result> {
  if (client.getQueryData(gate(id))) throw new UnresolvedWrite("Resolve the earlier write first");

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
    const task = await read<Task>(taskUrl(id), null, true);
    return {
      task,
      status: task.name === name ? "observed-match" : "observed-different",
    };
  } catch {
    const error = new UnresolvedWrite("Write outcome is unknown. Refresh before trying again.");
    return block(client, id, error);
  }
}

function applyTask(client: QueryClient, task: Task) {
  const apply = (current: Task) => current.revision > task.revision ? current : task;
  client.setQueryData<Task | null>(detailKey(task.id), (current) =>
    current === undefined ? task : current && apply(current),
  );
  client.setQueriesData<Task[]>(lists, (rows) => rows?.map((current) =>
    current.id === task.id ? apply(current) : current,
  ));
}

export async function resolveTaskWrite(client: QueryClient, id: string) {
  const unresolved = client.getQueryData(gate(id));
  if (!unresolved) return;
  const task = await read<Task>(taskUrl(id), null, true);
  await client.cancelQueries(exactDetail(id));
  if (client.getQueryData(gate(id)) !== unresolved) return;
  applyTask(client, task);
  client.removeQueries({ queryKey: gate(id), exact: true });
  return task;
}

type Intent = { name: string; token: number };
let nextToken = 0;

export function usePatchTaskRename(id: string) {
  const client = useQueryClient();
  const resolved = useRef(new WeakSet<Intent>()).current;
  const mutationKey = ["patch-task-name", id] as const;
  const revalidate = () => client.invalidateQueries(affected(id), { throwOnError: true })
    .catch(console.error);

  const mutation = useMutation({
    mutationKey,
    scope: scopeFor(id),
    retry: false,
    mutationFn: async (intent: Intent) => {
      const result = await write(client, id, intent.name);
      resolved.add(intent);
      return result;
    },
    onMutate: async ({ name, token }) => {
      await client.cancelQueries({
        predicate: (query) => affected(id).predicate(query) && (
          query.queryKey[1] === "detail"
            ? Boolean(query.state.data)
            : (query.state.data as Task[] | undefined)?.some((task) => task.id === id) === true
        ),
      });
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
        const confirm = (current: Task) => current.id === id &&
          current.patch === intent.token && current.revision <= task.revision
          ? task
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
    if (client.getQueryData(gate(id)) || client.isMutating({ predicate: (write) => write.options.scope?.id === scopeFor(id).id })) return;
    mutation.mutate({ name, token: ++nextToken });
  }
  return { rename, isPending: mutation.isPending, error: mutation.error, data: mutation.data };
}
```
