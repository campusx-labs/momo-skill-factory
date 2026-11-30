# TanStack set-to-value favorite

Use for complete lists and canonical set-to-value responses. Project the
QueryClient's pending operations across list, detail, and count. Remove any
superseded optimism.

```ts
import { useMutation, useMutationState, useQueryClient } from "@tanstack/react-query";

type Task = { id: string; favorite: boolean };
type SetFavorite = Pick<Task, "id" | "favorite">;
const key = ["tasks", "set-favorite"] as const;
const listKey = ["tasks"] as const;
const detailKey = (id: string) => ["task", id] as const;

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

export function previewCount(list: readonly Task[], pending: ReadonlyMap<string, boolean>) {
  return list.filter(task => previewFavorite(task, pending).favorite).length;
}

export function useFavorite(write: (input: SetFavorite) => Promise<SetFavorite>) {
  const client = useQueryClient();
  const mutation = useMutation({
    mutationKey: key,
    mutationFn: write,
    onSuccess: ({id, favorite}) => {
      const patch = (task: Task) => task.id === id ? {...task, favorite} : task;
      client.setQueryData<Task[]>(listKey, list => list?.map(patch));
      client.setQueryData<Task>(detailKey(id), task => task && patch(task));
    },
    onSettled: () => Promise.all([
      client.invalidateQueries({queryKey: listKey}),
      client.invalidateQueries({queryKey: ["task"]}),
    ]),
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

Every write entry uses the same per-ID gate. Feed list and detail reads through
`previewFavorite`; the count reader subscribes to the same complete list and
pending operations. Preserve filtered membership and order when projecting.
The failed operation drops from pending state without restoring a shared snapshot.
Do not derive an aggregate from incomplete pages. If the transport cannot
distinguish rejection from an unknown result, use authoritative reconciliation
before enabling another write of that record. Check two different IDs overlap
and one rejection moves a count of two back to one.
