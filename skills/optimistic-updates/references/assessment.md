# Action Assessment

Use the [verdict rules](../SKILL.md#2-decide-and-route) after gathering the
evidence below.

## Eligibility

1. Trace the event, owning hook, real write, authoritative result, validation,
   and permissions. Check what existing optimism covers and where it fails.
2. Name the smallest useful early result. Distinguish an attempt, server
   acceptance, and verified delivery or fulfillment. Apply the
   [contract](../SKILL.md#contract) to identity and dependent effects.
3. Establish interaction benefit. Frequent direct manipulation often benefits
   more than rare submissions. Recommend optimism when that benefit outweighs
   the cost of recovery, concurrency and keeping views coherent.
4. Check predictability against validation, authorization, uniqueness,
   third-party outcomes, failure frequency, generated values, and concurrent
   actors. Treat a uniqueness precheck as a prediction. Only a server
   reservation or accepted write establishes the claimed guarantee.
5. Establish success, definitive rejection, unknown-outcome reconciliation, and
   safe retry using [write repeatability](#recover-unknown-outcomes). Retain the
   original retry input. Normalizing a display name is compatible with previewing it.
6. Reuse boundary-level evidence for owners, versions and tools. Establish
   eligibility, recovery, and a conflict policy per write. An approved,
   attributed runtime trace can establish suitability alongside source evidence.

## Recover Unknown Outcomes

A timeout may follow a committed write. Choose recovery by what the write does.

- **Prove repeatability from the handler or API contract.** A request body
  alone cannot prove its effects. When the effect is unknown, use **RECOMMEND,
  needs a proof** for an otherwise suitable action and inspect or test it
  before implementation. An invert control can send an explicit next value
  such as `PUT {favorite: true}`.
- **Repeatable set-to-value.** If setting the field is the whole effect, prefer
  an available authoritative status lookup. Otherwise refetch and compare or
  resend the same desired value under the existing conflict policy. If a
  revision-checked resend conflicts, refetch and compare. Preserve newer
  intent. Recovery needs no server or contract change. A matching read
  establishes display agreement. Claim acceptance only on confirmation.
- **Non-repeatable effect.** Examples include creates without deduplication,
  increments, server-side inversions, payments, and field assignments that
  trigger counters, notifications, webhooks, or workflow transitions. Prefer
  authoritative lookup. Replay an unresolved write only with evidenced
  deduplication. If the required guarantee is missing, use
  [CONDITIONAL route selection](../SKILL.md#conditional-routes): bounded proof,
  server or contract change, or fallback as applicable.

## Ownership and Readers

Map each affected rendered value to its actual data path:

- Event, write, authoritative response, shared hooks and their provider/client.
- Lists, detail, headers, selectors, summaries, counts, and derived values.
- Exact keys or Convex functions, argument variants, and response shapes.
- Filters, sort, search, normalization, pagination and IDs.
- First mount during the write, refetch/focus/navigation, and SSR/hydration.

Follow each representation within the requested boundary. Library presence or
the same entity ID may coexist with independent clients, cache entries, or
static snapshots.
Use the [routing table](../SKILL.md#2-decide-and-route) for owner selection.

## Coverage Evidence

For every reader, identify a compatible source for the provisional fields and
the rule that preserves them as fresh or stale reads arrive. With a complete
compatible record already under the owner, derive the pending view immediately
even for a new key. With incomplete data, keep missing required fields loading.
Do not gate navigation until settlement or use a stale refetch as proof of
pending visibility. Do not seed a complete detail reader with a partial row.

A rename can move a record out of a filtered view. Apply the
[narrowing rule](../SKILL.md#contract), identify the mechanism in the library
reference, then [test first mount and a stale response](verification.md#manual-pending-reader-script).

## Screens and Dependent Actions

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
