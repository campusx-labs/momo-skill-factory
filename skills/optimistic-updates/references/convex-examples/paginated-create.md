# Create in a Paginated List

**Use when (Convex 1.51):** an existing paginated view returns newest-created
rows first, filtered by project. The API deduplicates by request ID and
subscriptions expose that correlation. The row view model uses the request ID
as its stable display key both before and after confirmation and has a nullable
server ID.

**Adapt:** match every affected project/filter and other affected functions.
Keep each group's page metadata. Handle count and membership through the same
provisional claim. In this example the server puts accepted rows at the
newest edge, and `usePaginatedQuery` sends a pagination ID per reader group.
The generated query args come from the standard `paginationOptsValidator`.
`paginationOpts.id` may be undefined outside `usePaginatedQuery`. Establish
the actual grouping in that case. Do not group separate readers by an
undefined ID.

**Adapt for Doc rows:** map them to a client view model in the shared read
projection, or propose an approved server change to return the row view model.
Never cast a temporary display key to `Id<"tasks">`.

```ts
import { useMutation } from "convex/react";
import { api } from "./_generated/api";
import type { Id } from "./_generated/dataModel";

type CreateAttempt = { projectId: Id<"projects">; requestId: string; name: string };
type TaskRow = { key: string; serverId: Id<"tasks"> | null; requestId: string; name: string };

export function useCreateTask() {
  const create = useMutation(api.tasks.create);
  return (attempt: CreateAttempt) => {
    const preview: TaskRow = {
      key: attempt.requestId,
      serverId: null,
      requestId: attempt.requestId,
      name: attempt.name,
    };
    return create.withOptimisticUpdate((store) => {
      const pages = store.getAllQueries(api.tasks.paginated)
        .filter(({ args }) => args.projectId === attempt.projectId);
      const confirmedGroups = new Set(
        pages.filter(({ value }) =>
          value?.page.some((row) =>
            row.requestId === attempt.requestId && row.serverId !== null,
          ),
        ).map(({ args }) => args.paginationOpts.id),
      );
      for (const { args, value } of pages) {
        if (args.paginationOpts.cursor !== null || value === undefined) continue;
        if (confirmedGroups.has(args.paginationOpts.id)) continue;
        if (value.page.some((row) => row.requestId === attempt.requestId)) continue;
        store.setQuery(api.tasks.paginated, args, {
          ...value,
          page: [preview, ...value.page],
        });
      }
    })(attempt);
  };
}
```

Allocate and retain the request ID at submission. Use the confirmed ID returned
by the mutation for real-ID navigation and dependent work. Keep the preview
display-only, retain failed input and reconcile uncertain outcomes before retry.
The subscription and native layer replace the preview with the confirmed row.
