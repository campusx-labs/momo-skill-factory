# Manual Pending-Reader Script

Use when an affected reader can first mount while a write is pending.

Adapt the action, affected views and response controls to a disposable target.
Use existing authorized controls or an approved [development transport](../tanstack-examples/dev-controls.md).

| Step | Expected result |
| --- | --- |
| 1. Open a list with a complete task named “Old”, leaving its detail key unvisited. Hold the rename request and submit “New”. | The list and other mounted readers show “New” before confirmation. |
| 2. Open detail as a second reader. Hold its first GET unresolved. | Detail immediately shows “New” from the compatible record. In a separate incomplete-record case, missing required fields stay loading. |
| 3. Release the first GET with “Old” while the write is still held. | Detail and list still show “New”. |
| 4. Reject the write definitively and hold the revalidation GET. Check both readers before releasing it. | Both readers remove the rejected name and show the authoritative name while the GET is still held. Newer/unrelated work stays intact and the failed input is available for retry. |
| 5. Repeat and release a successful response with a normalized name. | Both readers show the canonical name after settlement. |

For a lost-response case, drop the mutation response after commit and hold
the authoritative lookup or recovery GET. The operation remains pending and
the next same-record write stays queued. Release recovery, check that a newer
intent remains visible, and attribute a GET match as display agreement.
