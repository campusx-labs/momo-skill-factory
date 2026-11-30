# Action Assessment

Apply the [verdict rules](../SKILL.md#2-decide-and-route).

## Eligibility

1. Trace the real write, authoritative result, validation, permissions and
   existing optimism. Name the smallest useful preview. Separate attempt,
   acceptance and verified delivery. Apply the [confirmation rules](../SKILL.md#contract).
2. Weigh interaction benefit against recovery, overlap and reader complexity.
   Check authorization, uniqueness, third parties, failure rates, generated
   values and concurrent actors. A uniqueness precheck alone reserves nothing.
3. Establish success, rejection, unknown-outcome recovery and safe retry.
   Preserve retry input. A normalized name can still be previewed.
4. Reuse owner, version and tool evidence. Establish eligibility and conflict
   policy per write. Attribute supplied source and runtime traces.

## Recover Unknown Outcomes

A timeout can precede a late commit. Prefer authoritative status lookup. A
recovery read can release the gate only with evidence the earlier write cannot
commit later, e.g. ordering, revision/If-Match, final status, or confirmed
resend under a contract that fences the original. Otherwise keep writes blocked.
A read match establishes display agreement. Do not claim acceptance without confirmation.

- **Set-to-value.** Once the [effect check](../SKILL.md#2-decide-and-route)
  proves field assignment is the whole effect, resend the same value under
  the conflict policy. Preserve newer intent. An invert control can send an
  explicit value. Refetch and compare on a revision conflict. Use the app's
  existing guarantee before proposing any server change.
- **Non-repeatable.** Increments, server inversions, payments, creates and
  assignments triggering counters, notifications, webhooks or transitions
  need authoritative attempt lookup or evidenced deduplication for unresolved
  replay. If the required guarantee is missing, use
  [bounded proof, server change or fallback](../SKILL.md#conditional-routes).

## Ownership and Readers

Trace event, response, hooks and client/provider for every affected value:
lists, detail, headers, selectors, summaries, counts and derivations. Record
keys or Convex functions and argument variants, shapes, filters, sort, search,
normalization, pages and IDs. Include first mount, refetch, focus, navigation
and SSR/hydration. Verify ownership per representation. Shared IDs or package
presence alone do not establish it.

## Coverage Evidence

For each reader, identify the pending source and how it survives stale reads.
With a compatible complete record, project it immediately even for a new key.
Keep missing fields loading. Do not gate navigation until settlement, use an
old GET as pending-read proof, or seed a complete reader with a partial row.
Respect view membership, e.g. a rename can remove a row from a filter.
Use the [held-read check](verification.md#manual-pending-reader-script).

## Screens and Dependent Actions

See [CRUD and dependent writes](dependent-actions.md).
