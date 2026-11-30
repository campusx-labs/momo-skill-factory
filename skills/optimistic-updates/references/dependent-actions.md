# Screens and Dependent Actions

| Established facts | Decision |
| --- | --- |
| Display rename with evidenced shared-reader coverage, recovery, and conflict handling | RECOMMEND and reconcile the normalized result. |
| Create with a generated ID and unresolved timeout/duplicate contract | CONDITIONAL. Use the [route-selection rules](../SKILL.md#conditional-routes) for identity and unknown-outcome recovery. |
| Irreversible external deletion with inadequate recoverable benefit | DO NOT RECOMMEND early completion. Show pending feedback. |

On a create screen, typing and selecting files are drafts. Assess creation,
upload, and notification as separate writes or stages according to the API. When
creation succeeds and a later stage fails, retain the created record and failed
input. Retry only the failed effect under its own duplicate-prevention contract.
Show upload or delivery as confirmed only on evidence for that effect.

Allocate a stable display identity once per create attempt. Use client request
correlation when the API accepts it. Replace the provisional row with the
canonical ID, deduplicating committed reads that arrive before the response.
Keep dependent edits as drafts or approved intent until a real ID exists.

For a module, coordinate rename and delete across callers so late results
preserve deletions. Rejection leaves other tasks' pending and accepted changes
intact. Derive membership, order and counts from the same claim. Distinguish
loaded-empty from unloaded pages and use only cursor positions the contract
supports. Reuse the smallest policy that fits the interaction. A queue, status
endpoint, or revisions are options when the action needs those guarantees and
the user approves the change.
