# TanStack set-to-value favorite

Use with canonical set-to-value responses and known aggregate membership.
Replace superseded optimism.

```ts
import { useMutation, useMutationState, useQueryClient } from "@tanstack/react-query";

type Task = { id: string; favorite: boolean };
type SetFavorite = Pick<Task, "id" | "favorite">;
const key = ["tasks", "set-favorite"] as const;
const listKey = ["tasks"] as const;
const detailKey = (id: string) => ["task", id] as const;
const countKey = ["favorite-count"] as const;

export function usePendingFavorites() {
  const writes = useMutationState({
    filters: { mutationKey: key, exact: true, status: "pending" },
    select: ({state}) => state.variables as SetFavorite | undefined,
  });
  return new Map(writes.flatMap(write => write ? [[write.id, write.favorite] as const] : []));
}

export function previewFavorite(task: Task, pending: ReadonlyMap<string, boolean>) {
  return { ...task, favorite: pending.get(task.id) ?? task.favorite };
}

export function previewCount(count: number, rows: readonly Task[], pending: ReadonlyMap<string, boolean>) {
  return rows.reduce((n, task) => n + Number(previewFavorite(task, pending).favorite)
    - Number(task.favorite), count);
}

export function useFavorite(write: (input: SetFavorite) => Promise<SetFavorite>) {
  const client = useQueryClient();
  const mutation = useMutation({
    mutationKey: key,
    mutationFn: write,
    onSuccess: ({id, favorite}) => {
      const before = client.getQueryData<Task[]>(listKey)?.find(task => task.id === id);
      if (before) client.setQueryData<number>(countKey, count =>
        count === undefined ? undefined : count + Number(favorite) - Number(before.favorite));
      const patch = (task: Task) => task.id === id ? {...task, favorite} : task;
      client.setQueryData<Task[]>(listKey, list => list?.map(patch));
      client.setQueryData<Task>(detailKey(id), task => task && patch(task));
    },
    onSettled: () => {
      void client.invalidateQueries({queryKey: listKey});
      void client.invalidateQueries({queryKey: ["task"]});
      void client.invalidateQueries({queryKey: countKey});
    },
  });
  function setFavorite(input: SetFavorite) {
    if (client.isMutating({
      mutationKey: key, exact: true,
      predicate: ({state}) => (state.variables as SetFavorite | undefined)?.id === input.id,
    })) return;
    mutation.mutate(input);
  }
  return {setFavorite, error: mutation.error};
}
```

Use the same per-ID gate and `previewFavorite` in every favorite reader. Keep
each query, including stats. Add pending deltas for matching rows to the reader's
confirmed count. Derive a count from the list only if it owns the aggregate.
Patch confirmed counts only with known membership and prior values.
Hold refetch open: one rejected write must disappear immediately while another
ID stays pending. Reconcile unknown outcomes before another write of that ID.
