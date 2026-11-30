---
name: optimistic-updates
license: Momo Skill Factory Restricted Use License 1.0 (see skills/LICENSE in the source catalog)
description: "Assess, implement, repair, and verify optimistic server updates in React web and React Native apps, including Expo. Use when a server action should feel instant, when optimistic UI disappears during navigation, or when rollback, reconciliation, onMutate, or overlapping writes need repair. Assess an action, screen, module, or whole app, including requests for optimism in SWR, Apollo, or RTK Query. Use existing Convex for Convex data and TanStack Query for other API data. Assess first and obtain approval for concrete changes. Use other workflows for local drafts, loading indicators, or general fetching setup."
---
# Optimistic Updates

A valid assessment may recommend no optimistic change.

## Contract

Follow the consuming repo. Use native Convex for existing Convex data and
TanStack Query for other API data. Separate domains may use separate owners.
Cover every affected reader, including first mounts. Preserve shape, membership
and order. Narrow fields or effects while covering all readers of the claim.

If setup or migration is declined, stop dependent actions, continue
independently approved actions, and report what stopped. Resume only if the
user reopens the supported approach.

Never:

- Edit app code, repair setup, install packages, or migrate readers before
  approval of the named actions and changes.
- Use provisional state to claim acceptance (**paid**, **submitted**, **sent**,
  **booked**), grant access, confirm delivery or fulfillment, or unlock
  irreversible effects. Wait for confirmation before shipping, fulfilling,
  real-ID navigation, or dependent writes.
- Give the same records two owners or patch a second cache.
- Bypass declined setup or migration with local state, Context, a store,
  another library, Convex migration, escalation, or another approval menu.
- Use latency or failure switches in production or on live records.
- Report a planned or blocked check as passed.
- Promise offline durability from in-memory state.

## Workflow Checklist

```markdown
- [ ] Inspect the executable target and real writes.
- [ ] Log actions, readers, owners, dependencies, and remaining scope.
- [ ] Set Verdict, Existing optimism, and Next step for each action.
- [ ] Present the concrete plan and wait for required approval.
- [ ] Verify the approved foundation and run any named proof.
- [ ] Implement each slice and run its focused check.
- [ ] Review against the approved plan and fix in-scope findings.
- [ ] Run the required final checks.
- [ ] Report evidence, deviations, and how to try the result.
```

## 1. Inspect the Scope

Trace event → hook → write → readers. Count each write once. Inventory screen
writes and batch larger scopes by data boundary. Rank actions. See [dependent
actions](references/dependent-actions.md) for CRUD. Keep a conversation ledger
with owners/readers, verdicts, dependencies, approval, checks and remaining
scope. Create a report file only by request or convention.

Inspect each app's manifest, lockfile/workspace, resolved APIs, package manager,
client/provider, ordinary reads/writes, keys, SSR/native lifecycle, repo rules
and checks once. Establish ownership from actual reads. Root packages, sibling
demos and installed dependencies alone cannot establish it.

For broad work use independent read-only assessors if supported and permitted,
else bounded sequential batches. Share assigned actions, context, references
and evidence requirements. Assessors neither edit nor delegate. Reconcile
findings, keep one writer per overlapping slice, and disclose unassessed scope.
Never claim app-wide coverage from a sample.

## 2. Decide and Route

Use [assessment](references/assessment.md). Attribute supplied facts and retain
them unless stronger evidence contradicts them. Decide three fields per action.

| Verdict | When to use | Next step |
| --- | --- | --- |
| **RECOMMEND** | Useful predictable claim, credible recovery, and an evidenced path for every reader. | **ready**, **needs setup or migration**, or **needs a proof**. |
| **CONDITIONAL** | An absent or unknown server or contract guarantee decides suitability. | Name it and select [one route](#conditional-routes). |
| **DO NOT RECOMMEND** | Unsafe despite feasible changes, excessive cost, or unclear benefit. | Explain and offer pending feedback. |
| **NOT APPLICABLE** | No server write, e.g. drafts, placeholders or unimplemented paths. | Name the local behavior or missing write. |

Lookup or refetch-and-compare recovers display when the read can identify
the result. A create without a correlatable ID cannot be compared. Resend only
when the handler or contract proves set-to-value or replay protection.
Use **RECOMMEND, needs a proof** for an otherwise suitable action with an
unclear effect, client mechanism or library behavior. Simulation cannot
prove server behavior.

Payment pending warrants “Paying…” or “Payment pending” and a disabled submit
button. **DO NOT RECOMMEND** optimistic payment confirmation or fulfillment.

### Conditional Routes

- **Bounded proof** when the guarantee may exist. Verify the server behavior.
- **Server or contract change** when the missing guarantee can be added.
  Obtain separate approval.
- **Fallback** after a decline or when a useful narrower display-only claim
  remains. Use it or pending feedback. If change is infeasible and no narrower
  claim is useful at assessment time, use **DO NOT RECOMMEND**.

### Existing Optimism and Next Step

Choose **none**, **present, sound** (supported by evidence), **present, needs
repair** (name defect/fix), or **present, unsafe (remove)** (contract violation
without safe repair). Repair or remove existing layers. Never add a second
optimistic layer for a write.

Order readiness dependencies, e.g. **needs setup, then a proof**. Name each.
Setup covers packages, providers or owner migration. Name same-owner read
hooks as implementation. Check results establish verification.

### Route

| Read path | Route |
| --- | --- |
| Convex, adapter, or broken Convex setup | [Native Convex](references/convex.md). Verify adapter propagation. |
| Ordinary API with working TanStack | [TanStack](references/tanstack.md) on the verified owner. |
| Other ordinary API owner, loaders, or broken setup | [TanStack foundation](references/tanstack-setup.md) for repair or affected-reader migration. |
| Same records split across owners | Establish one supported owner and prove coverage. Apply the verdict rules. |

Scope foundation work to eligible records. Do not move ordinary API data to Convex.

## 3. Propose and Obtain Approval

Rank recommendations and suggest a first set. Offer required migration or
stopping dependent actions. Reuse existing approval that covers the concrete
plan. Report and stop for assessment only or no suitable change. Ask for
missing evidence or access if it controls the plan. Select the
[review mode](references/review.md) before approval.

```markdown
## Optimistic update assessment

| Action | Readers | Owner | Existing | Verdict | Evidence | Next step |
| --- | --- | --- | --- | --- | --- | --- |
| <write> | <including first mounts> | <client> | <state> | <label> | <file:line or supplied fact> | <readiness or one route and dependencies> |

- **Recommended order and first set** — <rank and reason>
- **Claims and effects that wait** — <early result and confirmation requirements>
- **Keys, functions and files** — <shapes, variants, change boundaries>
- **Setup and migration** — <packages, compatibility, providers, preserved behavior, migrate or stop>
- **Recovery** — <canonical result/ID, rejection, unknown outcome, retry, refetch, overlap and dependent actions>
- **Verification** — <baseline, focused/final commands and platforms>
- **Unknowns and proof** — <hypothesis, files, commands and pass condition>
- **Review mode and token cost** — <mode, estimate or unknown, optional second reviewer>

Approve which actions?
```

Example row: Rename | list, detail, header | Task QueryClient | present, sound |
RECOMMEND | supplied trace covers first mount and recovery | ready, no edits.

For **needs a proof**, name disposable proof files, commands and pass condition.
Approval of the action covers proof and named implementation on a pass.
Continue without asking again. Respect proof-only approval. On failure or
blockage, report and reassess. Reassess a narrower claim before proposing it.
Invocation authorizes assessment alone.

## 4. Implement in Slices

Read the matching example for each action and [focused checks](references/verification.md#focused-check-and-repair).

| Owner | Worked examples |
| --- | --- |
| [TanStack](references/tanstack.md#contents) | [Favorite first](references/tanstack-examples/toggle.md), [pending rename](references/tanstack-examples/pending-rename.md), [cache patch](references/tanstack-examples/cache-patch.md), [create](references/tanstack-examples/create.md), [test controls](references/tanstack-examples/dev-controls.md) |
| [Convex](references/convex.md#contents) | [Rename](references/convex-examples/rename.md), [toggle](references/convex-examples/toggle.md), [paginated create](references/convex-examples/paginated-create.md), [delete](references/convex-examples/delete.md) |

Verify normal reads, writes, errors and navigation after foundation work.
Use installed APIs and app conventions. Keep shared behavior with its owner.
Complete and check one action or coupled slice before expanding.

## 5. Review the Approved Plan

Use the [review checklist](references/review.md) within the approved mode and cost.

## 6. Verify and Report

Run [final gates](references/verification.md#final-gates). Attribute evidence and
report remaining scope with the [report template](references/report.md).

- **ASSESSED, NO CHANGES** — assessment only, awaiting/declined approval, or no suitable change.
- **IMPLEMENTED, VERIFIED** — all required checks passed for the stated platforms.
- **IMPLEMENTED, VERIFICATION FAILED** — a required check failed. Takes precedence over blocked.
- **IMPLEMENTED, VERIFICATION BLOCKED** — missing required evidence without an executed failure. Includes unchecked required platforms.

Attribute manual results, e.g. “iOS: verified by user report.”

## Maintaining This Skill

Use the [evaluation procedure](evals/README.md) only for maintenance.
