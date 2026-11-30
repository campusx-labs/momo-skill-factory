# Create with Temporary Identity

## Contents

- [When to use it](#when-to-use-it)
- [Copyable hooks and submission](#copyable-hooks-and-submission)

## When to Use It

**Use when (React Query v5):** the newest-first list is loaded and stays
cached through reconciliation. The server deduplicates creation by request
ID and includes it in each returned row. Reads after acceptance include the
write. HTTP 422 proves rejection of that request ID.

**Adapt:** allocate a request ID once using the app's existing ID generator.
Reuse it on safe retry and keep the draft. The example checks authoritative
request status first on a lost response. Its resend is safe only under the
[deduplication contract](../assessment.md#recover-unknown-outcomes). Keep an
unresolved row display-only with an outcome-unknown label. Recheck that ID. The
request-status endpoint returns 200 with a committed row. If the existing API
only offers deduplication, use it directly.

Disable submission until the list loads. A known row cannot stand in for an
unloaded list. For creation before list load, retain confirmed rows under the
same owner by request ID until the authoritative list includes them. Adapt
counts, filters, and order for every affected reader. Pass the actual route
handler to `submitCreate` only while navigation is still intended. The
display key remains stable through confirmation. Gate links and dependent
actions on `serverId`. Use the
[acceptance rule](../tanstack.md#concurrency-and-lifecycle) with fallible
post-commit callbacks.

## Copyable Hooks and Submission

```ts
import {
  useMutation, useMutationState, useQuery, useQueryClient, type QueryClient,
} from "@tanstack/react-query";

type Attempt = { requestId: string; name: string };
type SavedTask = Attempt & { id: string; sequence: number };
type TaskRow = { key: string; name: string; serverId: string | null; unresolved: boolean };
class RejectedCreate extends Error {}
export class UnresolvedCreate extends Error {}

const createKey = ["create-task"] as const;
const unresolvedKey = ["create-task", "unresolved"] as const;
const newestTasks = ["tasks", "newest"] as const;
const tasksUrl = "/api/tasks";
const observed = new WeakMap<QueryClient, WeakSet<Attempt>>();

function retire(client: QueryClient, ids: Set<string>) {
  client.setQueryData<Attempt[]>(unresolvedKey, (rows) =>
    rows?.filter((row) => !ids.has(row.requestId)),
  );
}

function recordObserved(client: QueryClient, ids: Set<string>) {
  let attempts = observed.get(client);
  if (!attempts) observed.set(client, attempts = new WeakSet());
  for (const mutation of client.getMutationCache().findAll({ mutationKey: createKey, status: "pending" })) {
    const input = mutation.state.variables;
    if (isAttempt(input) && ids.has(input.requestId)) attempts.add(input);
  }
  retire(client, ids);
}

function post(attempt: Attempt) {
  return fetch(tasksUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(attempt),
  });
}

async function createTask(attempt: Attempt): Promise<SavedTask> {
  let response: Response | undefined;
  try {
    response = await post(attempt);
    if (response.status === 200 || response.status === 201) return await response.json();
  } catch {
    // A missing response may follow a committed create.
  }
  if (response?.status === 422) throw new RejectedCreate("The server rejected creation");

  try {
    const status = await fetch(tasksUrl + "/by-request/" + encodeURIComponent(attempt.requestId));
    if (status.status === 200) return await status.json();
  } catch {
    // The same request ID can still be retried under the server's deduplication contract.
  }
  let retry: Response | undefined;
  try {
    retry = await post(attempt);
    if (retry.status === 200 || retry.status === 201) return await retry.json();
  } catch {
    // Preserve the same attempt for later recovery.
  }
  if (retry?.status === 422) throw new RejectedCreate("The server rejected creation");
  throw new UnresolvedCreate("Creation outcome is unknown");
}

function isAttempt(value: unknown): value is Attempt {
  return typeof value === "object" && value !== null &&
    "requestId" in value && typeof value.requestId === "string" &&
    "name" in value && typeof value.name === "string";
}

export function useTaskRows() {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: newestTasks,
    queryFn: async ({ signal }): Promise<SavedTask[]> => {
      const response = await fetch(tasksUrl, { signal });
      if (!response.ok) throw new Error("Task list failed");
      const rows: SavedTask[] = await response.json();
      recordObserved(client, new Set(rows.map((row) => row.requestId)));
      return rows;
    },
  });
  const pending = useMutationState({
    filters: { mutationKey: createKey, exact: true, status: "pending" },
    select: (mutation) => mutation.state.variables,
  }).filter(isAttempt).reverse();
  const { data: unresolved } = useQuery({
    queryKey: unresolvedKey,
    queryFn: async (): Promise<Attempt[]> => [],
    initialData: [],
    enabled: false,
    gcTime: Infinity,
  });
  if (!query.data) return { query, rows: undefined };
  const seen = new Set(query.data.map((task) => task.requestId));
  const rows: TaskRow[] = [];
  for (const attempt of [...pending, ...unresolved]) {
    if (seen.has(attempt.requestId)) continue;
    seen.add(attempt.requestId);
    rows.push({
      key: attempt.requestId, name: attempt.name, serverId: null,
      unresolved: !pending.some((operation) => operation.requestId === attempt.requestId),
    });
  }
  return { query, rows: rows.concat(query.data.map((task) => ({
    key: task.requestId, name: task.name, serverId: task.id, unresolved: false,
  }))) };
}

export function useCreateTask() {
  const client = useQueryClient();
  return useMutation({
    mutationKey: createKey,
    mutationFn: createTask,
    retry: false,
    onError: (error, attempt) => {
      if (error instanceof RejectedCreate) retire(client, new Set([attempt.requestId]));
      if (error instanceof UnresolvedCreate && !observed.get(client)?.has(attempt)) {
        client.setQueryData<Attempt[]>(unresolvedKey, (rows = []) => [
          attempt, ...rows.filter((row) => row.requestId !== attempt.requestId),
        ]);
      }
    },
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
        retire(client, new Set([created.requestId]));
        await client.invalidateQueries({ queryKey: newestTasks }, { throwOnError: true });
      } catch (error) {
        console.error(error);
      }
    },
  });
}

export async function submitCreate(
  client: QueryClient,
  attempt: Attempt,
  mutateAsync: (attempt: Attempt) => Promise<SavedTask>,
  openIfStillIntended: (serverId: string) => void,
) {
  if (client.getQueryData<SavedTask[]>(newestTasks) === undefined) return;
  const saved = await mutateAsync(attempt);
  openIfStillIntended(saved.id);
}
```
