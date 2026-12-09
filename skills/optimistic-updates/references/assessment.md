# Action Assessment

## Eligibility

For each action, establish these facts from the implementation and server
contract, not the label on the button:

1. Trace the event, owning hook, write, authoritative data, validation, and
   permissions. Distinguish implemented writes, placeholders, local drafts, and
   existing optimism. If already optimistic, identify the requested defect rather
   than adding another layer.
2. Name the smallest useful early result. Separate a pending attempt from an
   accepted server change, and acceptance from verified/delivered/fulfilled
   downstream results. A provisional display identity is not a real server ID.
3. Establish a meaningful interaction benefit. Direct, repeated manipulation can
   justify reconciliation work that a rare submission may not. If the benefit
   is unclear, do not default to implementation.
4. Check predictability: validation, uniqueness, authorization, third-party
   outcomes, failure frequency, generated values, and concurrent actors. A
   uniqueness constraint is not automatically a veto, but a successful precheck
   does not guarantee acceptance.
5. Establish safe success, rejection, unknown-outcome, and retry behavior.
   Preserve input needed to retry. A timeout or transport error may leave the
   server outcome unknown; consider authoritative reconciliation and idempotency
   before replaying effects. Do not invent backend guarantees.
6. Check consequences: provisional state must not unlock identity, access,
   fulfillment, delivery claims, irreversible work, or navigation requiring a
   confirmed server identity. Assess a narrower display-only result if possible.
7. Include concurrent edits and the cost of preserving membership, ordering,
   counts, search results, and paginated windows. If correctness costs outweigh
   the interaction benefit, do not recommend optimism.

Cite evidence for ALREADY PRESENT and NOT APPLICABLE / NOT IMPLEMENTED, and
include any requested repair scope. Attribute supplied evidence and reuse
established facts unless contrary evidence calls them into question.
Canonical name normalization alone
does not make a display-only preview unsafe or require normalization idempotency;
idempotency concerns retries of server effects and unknown outcomes.

## Ownership and Readers

Map each affected rendered value to its actual data owner. Include:

- The event/write path and the mutation's authoritative response.
- Shared hooks and the provider/client instance supplying their data.
- List, detail, header, selector, summary, and count readers of the changed fields.
- Query keys or Convex query functions plus argument variants.
- Filters, sort keys, search, pagination, normalization, derived values, and IDs.
- Readers mounted during pending work and refetch/focus/navigation paths.
- Web server-rendered values, hydration boundaries, and independent data clients.

Reading the same entity does not imply sharing one cached result. Record enough
nearby evidence to distinguish query shapes without surveying unrelated modules.
An installed library can coexist with API reads it does not own.

Approval for TanStack adoption must reflect the actual migration size. Preserve
unrelated domains. Apply the skill's [owner and reader contract](../SKILL.md#contract).

When a newly fetched read needs authoritative data the owner lacks, keep missing
fields loading. A pending view may use a complete compatible record already
held by the owner. Keep the verdict CONDITIONAL if the owner's pending mechanism
is unproven.

## Evidence to Reuse

Reference the shared app/provider context for package versions, ordinary setup,
rules, and tooling. Per action, still establish the provisional claim, actual
write and readers, recovery, overlapping-operation policy, eligibility, and
proof. Rename and delete of the same record may share a context but require
coordinated implementation and separate verdicts.

## Screens and Dependent Actions

Use the action's contract rather than its button label:

| Established facts | Decision |
| --- | --- |
| Display rename with proven shared readers, recovery and concurrency handling | RECOMMEND; reconcile the normalized name |
| Create with generated ID and unresolved timeout/duplicate handling | CONDITIONAL; establish identity and safe outcome recovery |
| Irreversible external deletion with no useful recoverable preview | DO NOT RECOMMEND optimistic completion; show pending feedback |

On a create screen, typing and file selection are local drafts. Treat creation,
upload and notification as distinct writes or stages according to the actual API.
A confirmed create followed by upload failure remains a created task: preserve the
failed input and retry only that effect under its own duplicate-prevention contract.
Do not claim upload or delivery merely because creation succeeded.

For a create preview, allocate stable display identity once per attempt, replace
it with the canonical ID on acceptance, and deduplicate a committed record arriving
through a read before the mutation response. Send a client request ID only when
the server accepts it. Real-ID navigation and dependent writes wait for acceptance;
an uncertain outcome must not trigger blind creation again.

At module scope, preserve these dependencies:

- Create → edit: retain edits as draft/approved intent until the canonical ID exists.
- Rename → delete: coordinate all callers; late results must not resurrect a row.
- Different tasks: rejection must preserve the other's pending or accepted change.
- Create/delete/status changes: derive membership, order and counts consistently;
  distinguish loaded-empty from unloaded pages without inventing cursor positions.

Choose the smallest supported policy that meets the actual interaction. Do not
introduce a queue, request-status endpoint, revision scheme, or new owner merely
to fit an example; missing required server guarantees keep the action conditional.
