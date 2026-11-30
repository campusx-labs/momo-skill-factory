# Rename

**Use when (Convex 1.51):** `items.get` and `items.list` return complete items,
and list membership and order are independent of the name. A shared detail
read path already falls back to the compatible reactive list while detail loads.

**Adapt:** map the actual functions, including summaries or filtered/sorted
variants affected by the text. Apply the [shared read path rule](../convex.md#read-coverage)
if detail lacks a compatible fallback. Preserve the existing action's error flow.

```ts
import { useMutation } from "convex/react";
import { api } from "./_generated/api";

export function useRenameItem() {
  return useMutation(api.items.rename).withOptimisticUpdate(
    (store, { id, name }) => {
      const item = store.getQuery(api.items.get, { id });
      if (item) store.setQuery(api.items.get, { id }, { ...item, name });

      for (const { args, value } of store.getAllQueries(api.items.list)) {
        if (value === undefined) continue;
        store.setQuery(api.items.list, args, value.map((entry) =>
          entry._id === id ? { ...entry, name } : entry,
        ));
      }
    },
  );
}
```
