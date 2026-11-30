# TanStack rename and pending readers

Reuse the scoped mutation key across every reader. This overlay leaves query
data authoritative. Adapt the ID, canonical title, error UI and refresh behavior.

```ts
import { useMutation, useMutationState, useQuery, useQueryClient } from "@tanstack/react-query";

type Task = { id: string; title: string };
const listKey = ["tasks"] as const;
const renameKey = ["tasks", "rename"] as const;

export function useRename(write: (input: Task) => Promise<Task>) {
  const client = useQueryClient();
  const mutation = useMutation({
    mutationKey: renameKey,
    mutationFn: write,
    onSuccess: saved => {
      client.setQueryData<Task[]>(listKey, rows =>
        rows?.map(task => task.id === saved.id ? {...task, title: saved.title} : task));
    },
    onSettled: () => client.invalidateQueries({queryKey: ["tasks"]}),
  });
  function rename(input: Task) {
    if (client.isMutating({
      mutationKey: renameKey, exact: true,
      predicate: ({state}) => (state.variables as Task | undefined)?.id === input.id,
    })) return;
    mutation.mutate(input);
  }
  return {rename, error: mutation.error};
}

export function usePreviewTitles() {
  const pending = useMutationState({
    filters: {mutationKey: renameKey, exact: true, status: "pending"},
    select: ({state}) => state.variables as Task | undefined,
  });
  const titles = new Map(pending.flatMap(task => task ? [[task.id, task.title] as const] : []));
  return (task: Task) => ({...task, title: titles.get(task.id) ?? task.title});
}

export function useSummary(load: () => Promise<Task[]>) {
  const client = useQueryClient();
  const previewTitle = usePreviewTitles();
  const summary = useQuery({
    queryKey: ["tasks", "summary"], queryFn: load,
    initialData: () => client.getQueryData<Task[]>(listKey),
    initialDataUpdatedAt: () => client.getQueryState(listKey)?.dataUpdatedAt,
  });
  return {...summary, data: summary.data?.map(previewTitle)};
}
```

The initial seed is for a compatible complete Summary only. In other cases,
preserve loading until the query resolves and apply the pending overlay to the
result. Reuse the projection in the ordinary list and detail hooks also.
Update canonical title fields in all other existing caches if their query keys
are outside the invalidation boundary. Enable concurrent writes across IDs and
remove only the rejected ID’s draft overlay. Observe a newly mounted reader while
its stale request is held open.
