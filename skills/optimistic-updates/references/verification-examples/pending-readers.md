# Manual Pending-Reader Script

Use an authorized disposable target with existing controls or
[development controls](../tanstack-examples/dev-controls.md).

| Step | Expected |
| --- | --- |
| Hold rename “Old” → “New” from a list. | Mounted readers show “New”. |
| Mount unvisited detail and hold its first GET. | Compatible complete seed shows “New”. Missing required fields stay loading. |
| Release stale “Old” GET before the write settles. | Both readers still show “New”. |
| Reject definitively and hold revalidation. | Both drop the rejected name before the GET returns. Newer work and retry input survive. |
| Repeat with normalized success. | Both show the canonical name after settlement. |
| Confirm from detail, then mount the first list with a stale GET. | The list shows the retained confirmed revision. |
| Lose a response and hold status or recovery GET. | The next same-record write stays queued or blocked. A matching read shows agreement. Release only on final-outcome evidence. Newer intent still wins. |
