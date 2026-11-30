# Toggle

**Use when (Convex 1.51):** the existing mutation accepts a desired boolean.
Detail and all shown list variants already use that field, with unchanged
membership and order. A shared detail read path already falls back to the
compatible reactive list while detail loads.

**Adapt:** pass the intended next value at the event boundary. Add any affected
count, filtered or paginated readers using their own membership rules. Apply
the [shared read path rule](../convex.md#read-coverage) if detail lacks a compatible
fallback. Verify overlap against the real ordering contract.

```ts
import { useMutation } from "convex/react";
import { api } from "./_generated/api";

export function useSetItemDone() {
  return useMutation(api.items.setDone).withOptimisticUpdate(
    (store, { id, done }) => {
      const item = store.getQuery(api.items.get, { id });
      if (item) store.setQuery(api.items.get, { id }, { ...item, done });

      for (const { args, value } of store.getAllQueries(api.items.list)) {
        if (value === undefined) continue;
        store.setQuery(api.items.list, args, value.map((entry) =>
          entry._id === id ? { ...entry, done } : entry,
        ));
      }
    },
  );
}
```
