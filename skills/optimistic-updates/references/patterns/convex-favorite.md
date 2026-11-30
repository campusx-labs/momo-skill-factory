# Convex favorite variants

Use native replay. This example assumes cached broad list variants can supply a
complete record, matching favorites lists include every matching row, and server
order is creation time ascending. Adapt filtering and order to your query.

```ts
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";

export function useFavorite() {
  return useMutation(api.tasks.setFavorite).withOptimisticUpdate((cache, {id, favorite}) => {
    const lists = cache.getAllQueries(api.tasks.list);
    const current = lists.flatMap(({value}) => value ?? []).find(task => task._id === id);
    if (!current || current.favorite === favorite) return;
    const next = {...current, favorite};
    for (const {args, value} of lists) {
      if (!value || (args.project !== undefined && args.project !== current.project)) continue;
      const contains = value.some(task => task._id === id);
      if (args.favoritesOnly && !favorite) {
        if (contains) cache.setQuery(api.tasks.list,args,value.filter(task=>task._id!==id));
      } else if (contains) {
        cache.setQuery(api.tasks.list,args,value.map(task=>task._id===id ? next : task));
      } else if (args.favoritesOnly) {
        cache.setQuery(api.tasks.list,args,[...value,next].sort((a,b)=>a._creationTime-b._creationTime));
      }
    }
    for (const {args,value} of cache.getAllQueries(api.tasks.count)) {
      if (value !== undefined && (args.project === undefined || args.project === current.project)) {
        cache.setQuery(api.tasks.count,args,value+(favorite ? 1 : -1));
      }
    }
  });
}
```

Use the observed prior value before editing any variant. Do not infer rows or
delta from unknown data, and do not insert into capped or paginated results
without their membership contract. Catch rejection through the existing UI.
Convex removes the failed optimistic operation and replays remaining ones.
