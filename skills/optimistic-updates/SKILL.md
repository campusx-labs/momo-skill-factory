---
name: optimistic-updates
license: Momo Skill Factory Restricted Use License 1.0 (see skills/LICENSE in the source catalog)
description: "For optimistic server updates, assess first and get explicit approval before edits. Assess, implement, repair, and verify these updates in React web and React Native apps, including Expo. Use for an action, screen, module, whole app, or rollback, reconciliation, and overlapping writes. Supports existing Convex data and TanStack Query for other API data, with approved migration. Excludes local drafts, general fetching setup, and standalone dependency upgrades."
---

# Optimistic Updates

## Approval gate

**Read only until explicit user approval of named actions and their concrete
approach.** Change no application files, packages, providers, or config before
approval, including small fixes. “Fix it” and “make it instant” request an
assessment. Skill invocation alone does not authorize application changes.
Reuse existing explicit approval when it covers the same assessed plan.

For payment or purchase, propose pending feedback only. Show completion only after server confirmation, even with approval.

## 1. Assess the requested level

- **Action:** Trace its event, hook, real server write, and affected readers.
- **Screen or module:** Inventory actions in that feature. Track shared readers
  and dependent actions, including local controls.
- **App:** Inventory by data boundary, rank a first set, and state unassessed
  scope. Skip migration for ineligible actions and unrelated domains.
  If authorized, delegate read-only assessments without recursion. Assign one
  writer per overlapping slice.

Read [assessment](./references/assessment.md). Inspect executable apps, scripts,
providers, and installed versions. Trace the provisional claim, contract, benefit,
query shapes, future readers, and recovery.

For each action choose **exactly one** verdict:

| Verdict | Meaning and next step |
| --- | --- |
| **RECOMMEND** | A useful new preview and proportionate recovery are supported. Propose the change. |
| **CONDITIONAL** | Name the missing contract, owner, or proof and the next step to resolve it. |
| **DO NOT RECOMMEND** | Recovery or benefit is inadequate. Offer pending feedback if useful. |
| **ALREADY PRESENT** | Optimism exists for this action. Reuse it or name its repair. |
| **NOT APPLICABLE / NOT IMPLEMENTED** | Local state or no real write. Cite the boundary. |

A provisional result must never claim acceptance, unlock permissions,
irreversible work, delivery, or real-ID navigation.

## 2. Present the plan and wait

Use one row per action at any level:

`Action | Verdict | Evidence (write, owner, readers) | Next step`

Propose the provisional value, keys or variants, migration scope, recovery,
overlap, focused proof, and exact app lint/typecheck/build commands.
If any action is eligible, end the first response with one question,
“Do you approve [named actions and approach]?”, including assessment-only
requests. Make no edits. Otherwise end with the ineligibility and any safe option.

Scoped approval covers named **RECOMMEND** actions or named repairs of
**ALREADY PRESENT** actions, within the user's limits and approved approach.
Resolve **CONDITIONAL** first. A feasibility check names its hypothesis, allowed
files and commands, and pass condition. Its approval covers only that check.

## 3. Implement and check the approved slice

Use one provisional owner per affected record. All affected readers, including
readers mounted while pending, must see the shared claim without losing their
membership, order, or shape.

| Actual reads | Approved route |
| --- | --- |
| Convex reactive data or its TanStack adapter | [Convex](./references/convex.md), using native optimism and verified adapter propagation. |
| API data owned by TanStack Query | [TanStack](./references/tanstack.md), reusing the stable client. |
| Fetch hooks, loaders, other clients, or broken setup | [TanStack migration](./references/tanstack.md#required-migration) for all affected readers. Do not install Convex to avoid TanStack. If declined, stop without edits or workarounds until explicitly reopened. |
| Independent owners for the same affected records | Resolve the ownership gap before optimism. |

Read only the approved owner route and [verification](./references/verification.md).
Read migration setup before naming files or packages. Use installed APIs.
Run the cheapest discriminating check before expanding and run required app checks.

## 4. Review and report

Use a fresh read-only reviewer when the host supports one. Otherwise self-review
the diff against the same checklist and cite file:line evidence. Check approved
scope, all readers, one owner, rollback/overlap, app structure, conventions,
types, duplication, dead code, lint/typecheck/build, and focused tests where
permitted. Avoid unrelated reformatting. Remove scratch or test-harness files
you created. Verify findings before fixing. Limit review to two rounds.

Report implemented actions, actual checks, review findings or disposition, and
platform gaps. Required checks that fail mean **IMPLEMENTED, VERIFICATION FAILED**.
Missing required evidence means **IMPLEMENTED, VERIFICATION BLOCKED**. Attribute
supplied evidence. For ineligible and declined work, report the decision and
which changes were declined.
