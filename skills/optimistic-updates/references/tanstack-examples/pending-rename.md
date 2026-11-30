# Pending Rename and First Mount

## Contents

- [When to use it](#when-to-use-it)
- [Copyable hook](#copyable-hook)

## When to Use It

**Use when (React Query v5):** a detail view can mount while a rename is
pending and the list holds compatible complete records. Membership and order
are independent of the name.

**Adapt:** place this in the shared read layer. Name and approve that refactor
if it is missing. Use the app's actual keys and transport. Call
`useRenameTask(id)` during render and pass the desired name to `mutate` on submit.

Use the [shared recovery rules](../tanstack.md#lost-responses-and-stale-reads).
Here, 200 confirms, 422 rejects, and a fenced GET proves final state.

Project every reader, including a compatible cached detail seed. Subscribe
if that seed can arrive later. Preserve authoritative null and loading fields.
Check [first mount and stale reads](../verification-examples/pending-readers.md).

## Copyable Hook

```ts
import { useMutation, useMutationState, useQuery, useQueryClient, type Query, type QueryClient } from "@tanstack/react-query";

type Task = { id: string; name: string; favorite: boolean; revision: number };
type Result = { task: Task; status: "accepted" | "observed-match" | "observed-different" };
class RejectedWrite extends Error {}
export class UnresolvedWrite extends Error {}

const lists = { queryKey: ["tasks", "list"] };
const listKey = ["tasks", "list", "all"] as const;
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

function newer(task: Task, cached?: Task | null) {
  return cached && cached.revision > task.revision ? cached : task;
}

function applyTask(client: QueryClient, task: Task) {
  client.setQueryData<Task | null>(detailKey(task.id), (current) =>
    current === null ? null : newer(task, current),
  );
  client.setQueriesData<Task[]>(lists, (rows) => rows?.map((current) =>
    current.id === task.id ? newer(task, current) : current,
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

const mutationKey = ["write-task-name"] as const;
function useTaskProjection() {
  const operations = useMutationState({
    filters: { mutationKey, status: "pending" },
    select: (mutation) => ({
      id: mutation.options.mutationKey?.[1],
      value: mutation.state.variables,
      order: mutation.mutationId,
    }),
  });
  const latest = new Map<string, { value: string; order: number }>();
  for (const { id, value, order } of operations) {
    if (typeof id !== "string" || typeof value !== "string") continue;
    const current = latest.get(id);
    if (!current || current.order < order) latest.set(id, { value, order });
  }
  return {
    has: (id: string) => latest.has(id),
    task: (task: Task) => {
      const pending = latest.get(task.id);
      return pending ? { ...task, name: pending.value } : task;
    },
  };
}

export function useTaskList() {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: listKey,
    queryFn: ({ signal }) => read<Task[]>("/api/tasks", signal),
    structuralSharing: (old, data) => (data as Task[]).map((task) =>
      newer(
        newer(task, (old as Task[] | undefined)?.find((row) => row.id === task.id)),
        client.getQueryData<Task | null>(detailKey(task.id)),
      ),
    ),
  });
  const project = useTaskProjection();
  return { query, tasks: query.data?.map(project.task) };
}

export function useTask(id: string) {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: detailKey(id),
    queryFn: ({ signal }) => read<Task | null>(taskUrl(id), signal),
    structuralSharing: (old, data) => data && newer(data as Task, old as Task | null),
  });
  const project = useTaskProjection();
  const base = query.data === undefined && project.has(id)
    ? client.getQueryData<Task[]>(listKey)?.find((task) => task.id === id)
    : query.data;
  return { query, task: base && project.task(base) };
}

export function useRenameTask(id: string) {
  const client = useQueryClient();
  const revalidate = () => client.invalidateQueries(affected(id), { throwOnError: true })
    .catch(console.error);
  return useMutation({
    mutationKey: [...mutationKey, id],
    scope: scopeFor(id),
    retry: false,
    mutationFn: (name: string) => write(client, id, name),
    onError: (error) => {
      if (error instanceof RejectedWrite) void revalidate();
    },
    onSuccess: async ({ task }) => {
      try {
        await client.cancelQueries(exactDetail(id));
        applyTask(client, task);
      } catch (error) {
        console.error(error);
      }
      await revalidate();
    },
  });
}
```
