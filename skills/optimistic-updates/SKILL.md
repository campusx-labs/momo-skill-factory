---
name: optimistic-updates
license: Momo Skill Factory Restricted Use License 1.0 (see skills/LICENSE in the source catalog)
description: "Assess, implement, repair, and verify optimistic server updates in React web and React Native apps, including Expo. Use when a server action should feel instant, when optimistic UI disappears during navigation, or when rollback, reconciliation, onMutate, or overlapping writes need repair. Assess an action, screen, module, or whole app, including requests for optimism in SWR, Apollo, or RTK Query. Use existing Convex for Convex data and TanStack Query for other API data. Assess first and obtain approval for concrete changes. Use other workflows for local drafts, loading indicators, or general fetching setup."
---

# Optimistic Updates

Show a useful provisional result and reconcile it with authoritative data.
Pending feedback alone may be the right outcome.

## Contract

Follow the consuming repository's instructions. Use native Convex for existing
Convex-backed records and TanStack Query for other API records. Separate domains
may have separate supported owners. Bring every affected reader under the
record's owner, including readers first mounted during the write. Preserve each
view's shape, membership, and order. Narrow the provisional fields or effects
when needed and cover all readers of what remains.

After a setup or migration decline, stop every action that depends on it,
continue independently approved actions, and report what stopped. Resume the
stopped actions only if the user explicitly reopens the supported approach.

Never:

- Edit application code, repair setup, install packages, or migrate readers
  before approval of the named actions and concrete changes.
- Use provisional state to claim acceptance (**submitted**, **sent**, or
  **booked**), mark an invoice **paid**, grant access, claim delivery or fulfillment, or
  unlock irreversible effects. Wait for confirmation before shipping or
  fulfilling an order, navigating with a server ID, or starting dependent writes.
- Give the same affected records two owners or patch a second cache.
- Work around a declined setup or migration using local state, Context, a
  custom store, another library, a Convex migration, escalation, or another
  approval menu.
- Introduce latency or failure switches into production or use them on live records.
- Report a planned or blocked check as passed.
- Promise offline durability from an in-memory cache.

## Workflow Checklist

```markdown
- [ ] Inspect the target, its data boundaries, and each real write.
- [ ] Map actions, affected readers, dependencies, and remaining scope in the ledger.
- [ ] Decide Verdict, Existing optimism, and Next step for each action.
- [ ] Present the concrete proposal and wait for approval where needed.
- [ ] Establish the approved foundation and complete any required bounded proof.
- [ ] Implement one coherent slice and run its focused check. Repeat for approved slices.
- [ ] Review the diff against the approved plan and resolve in-scope findings.
- [ ] Run the required final gates on affected targets.
- [ ] Report outcomes, check evidence, deviations, and how to try the result.
```

## 1. Inspect the Scope

Trace event → hook → real write → affected readers. For a screen, inventory its
server-changing actions. For a module or whole app, batch by data boundary, then
rank the recommended actions. A rename read by list, detail, and header is one
action. Use the [dependent-action examples](references/assessment.md#screens-and-dependent-actions)
for task CRUD and related effects. Keep a conversation ledger with action,
reads/owner, verdict, dependency or gap, approval, verification, and remaining
scope. Create a separate report file only when requested or conventional.

Identify the executable app and establish shared context once per boundary.
Check its manifest, workspace/lockfile resolution, installed APIs, package
manager, stable provider/client, ordinary reads/writes, query conventions,
SSR/native lifecycle, governing instructions, and available checks. A factory
root, sibling demo, or installed package is not evidence of the target app's
owner. Trace the app's actual read path and reuse the findings for each action.

For broad work, use independent read-only assessors when the host supports and
permits them. Otherwise use bounded sequential batches. Give assessors their
assigned actions, shared context, references, and evidence requirements. They
must not delegate or edit files. Reconcile findings and keep one writer per
overlapping slice. Report actual coverage and unassessed scope. Never claim
app-wide coverage from a sample.

## 2. Decide and Route

Use [assessment](references/assessment.md) to trace the contract and evidence.
Attribute supplied facts and retain them unless stronger evidence contradicts
them. Give each action three fields.

| Verdict | When to use | Next step |
| --- | --- | --- |
| **RECOMMEND** | A useful, predictable claim has credible recovery and an evidenced path to cover every affected reader, with any remaining client mechanism or installed library behavior decidable by a bounded local check. | **ready**, **needs setup or migration** (name each dependency), or **needs a proof** (name the local check). |
| **CONDITIONAL** | An absent or unknown server or contract guarantee controls suitability. | Name the guarantee and [choose one route](#conditional-routes). |
| **DO NOT RECOMMEND** | The claim remains unsafe or costs more than it helps even with feasible changes, or the benefit is unclear. | Explain why and offer pending feedback. |
| **NOT APPLICABLE** | The action has no server write, including local drafts, placeholders, and unimplemented write paths. | Name the local behavior or missing write. |

Use **DO NOT RECOMMEND** for an optimistic “Paid” label or fulfillment based
on a pending payment. Show “Paying…” or “Payment pending” and disable duplicate
submission until the outcome is known. Show “Paid” or enable fulfillment only
when the server confirms the corresponding effect.

### Conditional Routes

- **Bounded proof** when the guarantee may already exist. Verify the actual
  server behavior or contract.
- **Server or contract change** when the guarantee is known to be absent and
  can be added. Obtain separate approval for the change.
- **Fallback** when the user declines the change or an infeasible change
  leaves a useful narrower display-only claim. Use the narrower claim or
  pending feedback only.

At assessment time, use **DO NOT RECOMMEND** when the change is infeasible
and no narrower claim is useful.

### Existing Optimism and Next Step

**Existing optimism** describes the current layer independently of the verdict.

- **none** — the write has no provisional result.
- **present, sound** — evidence supports the current behavior.
- **present, needs repair** — name the coverage or lifecycle defect and its repair.
- **present, unsafe (remove)** — name the Contract violation when safe repair is unavailable.

Repair or remove the existing layer when changes are needed. Never add a second
optimistic layer for the same write.

**Next step** describes readiness. Use **RECOMMEND** with **needs a proof** when
a bounded local check can resolve a client mechanism gap or verify the installed
library's runtime behavior. Setup covers package or provider changes and
migrating readers to another owner. Adding or refactoring a shared read hook
within the existing owner belongs to implementation. Name it in the plan.
List steps in order when they depend on each other,
for example **needs setup, then a proof**. Name each dependency even when the
next immediate step is a proof. A simulated guarantee does not establish what
the server provides. Check results establish verification.

| Actual data path | Route |
| --- | --- |
| Native Convex, Convex adapter, or broken Convex setup | [Convex](references/convex.md). Use native optimism and establish adapter propagation where relevant. |
| Ordinary API data with a working TanStack owner | [TanStack](references/tanstack.md). Reuse the verified client and shared readers. |
| Ordinary API data in fetch hooks, another client, framework loaders, or broken setup | [TanStack foundation](references/tanstack.md#required-migration). Plan adoption or repair and migrate the affected readers as needed. |
| Same affected records split across owners | Establish one supported path and prove read coverage. Use the verdict rules above for unresolved facts. |

Keep foundation work scoped to eligible actions and their affected records.
Do not install Convex as an alternative owner for ordinary API data.

## 3. Propose and Obtain Approval

Use the template for the requested scope. Rank recommendations and suggest a
first set. Present required TanStack migration as the user's choice to migrate
or stop the dependent actions. Reuse existing authorization that covers the
concrete plan. When the user requests assessment only or no change is suitable,
report the assessment and stop. Ask for missing evidence or target access when
it controls the proposal.

```markdown
## Optimistic update assessment

| Action | Readers | Owner | Existing | Verdict | Evidence | Next step |
| --- | --- | --- | --- | --- | --- | --- |
| <write> | <including new readers> | <actual client> | <state> | <label> | <file:line or supplied evidence> | <readiness or one route; dependencies> |

- **Recommended order and first set** — <ranked actions and why this set comes first>
- **Provisional claim and effects that wait** — <what appears early and what needs confirmation>
- **Keys/functions and files** — <shapes, argument variants, affected paths and approved edit boundaries>
- **Packages and migration** — <compatibility, providers, migration size, preserved behavior, and migrate-or-stop choice if needed>
- **Recovery and overlap** — <canonical result and ID, rejection, unknown outcome, retry input, refetch, overlap and dependent actions>
- **Verification plan** — <baseline, proof if needed, focused checks, exact target commands and platforms. For needs a proof, name files, commands and the pass condition>
- **Unknowns** — <missing evidence, hypothesis, approved files/commands and pass condition for a proof>
- **Review mode and token cost** — <selected mode, estimated token cost or unknown, optional second reviewer if justified>

Approve which actions?
```

Example of an action that needs no implementation:

| Action | Readers | Owner | Existing | Verdict | Evidence | Next step |
| --- | --- | --- | --- | --- | --- | --- |
| Rename task | List, detail, header, including first mount | Task QueryClient | present, sound | RECOMMEND | Supplied runtime trace shows pending visibility, canonical success and rejection recovery in all three views | ready (keep existing behavior, no edits) |

For **needs a proof**, name the disposable proof's files, commands, and observable
pass condition in the action's proposal. Approval of that action authorizes
the proof and the named implementation if it passes. Continue on a pass without
asking again. If the user limits approval to the proof, stop at its result.
On a failed or blocked proof, report and reassess. Reassess a narrower claim
before proposing it. Skill invocation alone authorizes assessment.

## 4. Implement in Slices

Use the owner's Contents list to read only the sections needed for this action.
Read the matching implementation pattern and the
[focused check and repair loop](references/verification.md#focused-check-and-repair).

| Owner | Implementation patterns |
| --- | --- |
| [TanStack Contents](references/tanstack.md#contents) | [Cache patch](references/tanstack.md#multi-reader-cache-patch), [new readers](references/tanstack.md#pending-read-projection), [overlapping toggle](references/tanstack.md#overlapping-toggle), [create](references/tanstack.md#create-with-temporary-identity) |
| [Convex Contents](references/convex.md#contents) | [Rename](references/convex.md#rename), [toggle](references/convex.md#toggle), [paginated create](references/convex.md#create-in-a-paginated-list), [delete](references/convex.md#recoverable-delete) |

Verify ordinary reads, writes, errors, and navigation after approved foundation
work and before adding optimism. Use installed APIs and keep shared behavior in
the owning read/mutation layer. Follow application conventions. Complete and
check the smallest coherent action or tightly coupled behavior before expanding.

## 5. Review the Approved Plan

Agree on mode and expected token cost with the plan. When subagents and model
selection are available, use a fresh read-only reviewer at the most capable
model the user has, from a different model family when available. If model
selection is unavailable, use a fresh reviewer on the same model. If subagents
are unavailable or disallowed, do a separate self-review pass and fill each
checklist line with file:line evidence. Use a second reviewer only by user
request or for a risky change, such as migration or many readers.

Give the reviewer only the approved plan, diff, and checklist. Run at most two
review rounds. Verify findings against the code before fixing them, recheck
affected behavior after repairs, and report out-of-plan findings for separate
approval.

```markdown
Review the approved plan and diff read-only. Cite file:line for each finding.
- [ ] Only approved actions and files changed. No unrelated cleanup.
- [ ] Every affected reader is covered, including first mount while pending.
- [ ] Before confirmation, no access is granted, no acceptance, fulfillment or delivery is claimed, and no irreversible effect is unlocked. Real-ID navigation and dependent writes wait for confirmation.
- [ ] Each affected record has one owner.
- [ ] Success, rejection, unknown outcomes, retry, and overlap have recovery paths.
- [ ] Deviations from the approved plan are listed.

Must fix
<violations with evidence>

Suggestions
<optional improvements within the approved plan>

Out of scope
<findings needing separate approval>
```

## 6. Verify and Report

Apply the [final gates](references/verification.md#final-gates). Report any
unresolved and unassessed scope. Attribute provided evidence to its source.

- **ASSESSED, NO CHANGES** — assessment only, awaiting or declined approval, or
  no change suitable.
- **IMPLEMENTED, VERIFIED** — all required checks passed for the stated
  platform coverage.
- **IMPLEMENTED, VERIFICATION FAILED** — at least one required check ran and
  failed. This takes precedence over blocked checks.
- **IMPLEMENTED, VERIFICATION BLOCKED** — required evidence is missing and
  executed required checks passed. A required unchecked platform is blocked.

```markdown
## Outcome

- **Actions and status** — <outcome and changed boundaries per action, overall status>
- **What you can do and how to try it** — <entry point, action and visible result>
- **Deviations from the approved plan** — <what changed and why, or none>
- **Review** — <reviewer model if known or self-review; rounds; closed/open findings>
- **Checks** — <working directory, actual command/evidence, passed/failed/blocked/not applicable and reason>
- **Platform coverage and remaining scope** — <what each platform result proves and any gaps>
- **Manual steps for each blocked check** — <step → expected result>
```

A user's report that the manual steps passed can upgrade the applicable status.
Attribute that result, for example “iOS: verified by user report.”

## Maintaining This Skill

Read the [evaluation procedure](evals/README.md) before changing the skill or
its evaluations. Load those resources only for maintenance.
