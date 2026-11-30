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

First give the assessment and a concrete proposal. End with one approval
question for the proposed next step. An assessment-only request stops there.
For payment or purchase, propose pending feedback only. Show completion only after server confirmation, even with approval.

## 1. Assess the requested level

- **Action:** Trace its event, hook, real server write, and affected readers.
- **Screen or module:** Inventory actions in that feature. Track shared readers
  and dependent actions, including local controls.
- **App:** Inventory by data boundary. Reuse owner and platform evidence, rank
  a first set, and state any unassessed scope. If authorized, distribute
  independent read-only assessments; otherwise scan in bounded groups.

Read [assessment](./references/assessment.md) for decisions and reader coverage.
Start from the executable app, its declared scripts, real providers, and
installed versions. Identify the provisional claim, contract, benefit, affected
query shapes and future readers, and failure, refetch, and overlap policy.

For each action choose **exactly one** verdict:

| Verdict | Meaning and next step |
| --- | --- |
| **RECOMMEND** | A useful preview and proportionate recovery are supported. Propose the concrete change, including repair of an existing defective layer. |
| **CONDITIONAL** | Name the missing contract, owner, or proof and the next step to resolve it. |
| **DO NOT RECOMMEND** | Recovery or benefit is inadequate. Offer pending feedback if useful. |
| **ALREADY PRESENT** | The requested optimism exists. Identify coverage and verification gaps; reuse it. |
| **NOT APPLICABLE / NOT IMPLEMENTED** | Local state or no real write. Cite the boundary. |

A provisional result must never claim acceptance, unlock permissions,
irreversible work, delivery, or real-ID navigation.

## 2. Present the plan and wait

Use one row per action at any level:

`Action | Verdict | Evidence (write, owner, readers) | Next step`

For the proposed approved set, name the provisional value, shared keys or
query variants, scope of setup or reader migration, reconciliation and
rejection/overlap policy, and how you will verify pending, success, and failure.
End with “Do you approve [named action(s) and approach]?” When there is no
eligible action, name the next safe assessment or pending-feedback option if one
exists. If no change is appropriate, close the assessment without an edit.

Scoped approval covers named **RECOMMEND** actions and their stated approaches
within the user's limits. Resolve **CONDITIONAL** actions before seeking
implementation approval. Approval of a bounded feasibility check authorizes
only that check.

## 3. Implement and check the approved slice

Use one provisional owner per affected record. All affected readers, including
readers mounted while pending, must see the shared claim without losing their
membership, order, or shape.

| Actual reads | Approved route |
| --- | --- |
| Convex reactive data or its TanStack adapter | [Convex](./references/convex.md), using native optimism and verified adapter propagation. |
| API data owned by TanStack Query | [TanStack](./references/tanstack.md), reusing the stable client. |
| Fetch hooks, loaders, other clients, or broken setup | [TanStack migration](./references/tanstack.md#required-migration). Establish the complete affected-reader foundation first. If declined, stop without a workaround or edits. |
| Independent owners for the same affected records | Resolve the ownership gap before optimism. |

Read only the approved owner route and [verification](./references/verification.md).
For migration discovery, read the relevant setup section before quoting files or
packages. Use installed APIs. Immediately run the cheapest discriminating check,
repair a local failure before expanding, and run the required app checks. Report
a blocker after three unsuccessful repair attempts.

## 4. Review and report

Use a fresh read-only reviewer when the host supports one. Otherwise self-review
the diff against the same checklist and cite file:line evidence. Check approved
scope, every reader, one owner, rollback/overlap, app conventions and types,
structure, dead code or duplication, lint/typecheck/build, and focused test
changes where a test setup and repo rules permit. Verify findings before fixing;
at most two review rounds.

Report implemented actions, actual checks, review findings or disposition, and
platform gaps. Required checks that fail mean **IMPLEMENTED, VERIFICATION FAILED**.
Missing required evidence means **IMPLEMENTED, VERIFICATION BLOCKED**. Attribute
supplied evidence. For ineligible and declined work, report the decision and
which changes were declined.
