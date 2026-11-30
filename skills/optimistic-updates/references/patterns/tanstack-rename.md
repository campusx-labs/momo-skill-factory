# TanStack rename and pending readers

Share the pending overlay across readers. Adapt keys and error UI.

```ts
import { useMutation, useMutationState, useQuery, useQueryClient } from "@tanstack/react-query";

type Task = { id: string; title: string };
const listKey = ["tasks"] as const;
const summaryKey = ["tasks", "summary"] as const;
const detailKey = (id: string) => ["task", id] as const;
const renameKey = ["tasks", "rename"] as const;

export function useRename(write: (input: Task) => Promise<Task>) {
  const client = useQueryClient();
  const mutation = useMutation({
    mutationKey: renameKey,
    mutationFn: write,
    onSuccess: saved => {
      const patch = (task: Task) => task.id === saved.id ? {...task, title: saved.title} : task;
      for (const key of [listKey, summaryKey]) {
        client.setQueryData<Task[]>(key, rows => rows?.map(patch));
      }
      client.setQueryData<Task>(detailKey(saved.id), task => task && patch(task));
    },
    onSettled: (_saved, _error, {id}) => {
      void client.invalidateQueries({queryKey: listKey});
      void client.invalidateQueries({queryKey: detailKey(id)});
    },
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
    queryKey: summaryKey, queryFn: load,
    initialData: () => client.getQueryData<Task[]>(listKey),
    initialDataUpdatedAt: () => client.getQueryState(listKey)?.dataUpdatedAt,
  });
  return {...summary, data: summary.data?.map(previewTitle)};
}
```

Seed only a compatible complete Summary. Keep other query shapes and project
titles in all readers. While refetch is held open, check immediate rejection and
canonical titles in reopened cached readers after success.
