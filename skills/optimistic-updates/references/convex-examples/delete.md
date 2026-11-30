# Recoverable Delete

**Use when (Convex 1.51):** active list variants can hide a record reversibly and
the detail query uses `null` for absence.

**Adapt:** coordinate delete/rename across callers. Map any trash, count or
summary readers with their real shapes and derivations. For this example, any
displayed list count derives from its returned active rows.

```ts
import { useMutation } from "convex/react";
import { api } from "./_generated/api";

export function useRemoveItem() {
  return useMutation(api.items.remove).withOptimisticUpdate(
    (store, { id }) => {
      const item = store.getQuery(api.items.get, { id });
      if (item) store.setQuery(api.items.get, { id }, null);

      for (const { args, value } of store.getAllQueries(api.items.list)) {
        if (value === undefined) continue;
        store.setQuery(api.items.list, args, value.filter((entry) => entry._id !== id));
      }
    },
  );
}
```

Use authoritative trash data if the preview needs fields absent from the source.
Native layer removal restores current reactive results after rejection.
