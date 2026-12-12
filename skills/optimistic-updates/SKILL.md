---
name: optimistic-updates
license: Momo Skill Factory Restricted Use License 1.0 (see skills/LICENSE in the source catalog)
description: "Assess, implement, repair, and verify optimistic server updates in React web and React Native apps, including Expo. Use for an action, screen, module, or whole app, or to fix rollback, reconciliation, and overlapping writes. Uses existing Convex data or TanStack Query for other API data, with approved migration when needed. Not for local drafts or general fetching setup. Assess first; implementation requires approval."
---

# Optimistic Updates

Show a useful provisional result, then reconcile it with the server. A valid
assessment may recommend no optimistic change.

## Contract

- Support two owners: native Convex for existing Convex-backed data; TanStack
  Query for other API data. Another client requires approved migration to
  TanStack, not a second cache or an alternative implementation route.
- Follow the consuming repository's instructions. Obtain approval for named
  actions and their concrete approach before application edits, package changes,
  provider repairs, or reader migration. Reuse existing approval when it covers
  that plan; skill invocation alone does not authorize application changes.
- If required TanStack adoption or migration is declined, stop that implementation
  and report no changes. Do not offer local state, Context, another library,
  Convex migration, another owner, or another approval menu as a workaround.
  Resume only when the developer explicitly reopens the TanStack approach.
- A provisional result must not claim acceptance, grant access, unlock irreversible
  effects, claim delivery, or navigate using an unconfirmed server identity.
- A shared provisional entity change must reach every affected reader in the same
  running app, including readers mounted while pending. Preserve each view's
  membership, order, and shape. Narrow the provisional claim when appropriate,
  not the set of readers of that claim. A local draft or spinner is not a shared
  optimistic update.
- Use one provisional owner for the affected records. Separate domains may use
  separate supported owners; split ownership of the same affected records needs
  resolution. Do not patch independent Convex and TanStack copies of those records.

## 1. Inspect the Requested Scope

Start at the action's event, hook, and real write. For a screen, discover its
server-changing actions. For a module or app, inventory actions by data boundary.
Distinguish placeholders, existing optimism and local-only controls such as
drafts, filters, selection and tabs; list local-only controls once as
NOT APPLICABLE. Keep one verdict per action with reader-specific gaps
underneath. A rename read by list, detail and header is one action with three
readers. For broad scope, assess in bounded batches and claim only the coverage
you assessed. Do not create a report file unless requested or conventional.

Identify the executable app and inspect its manifest, workspace/lockfile
resolution, installed APIs, actual reads, provider and scripts. Establish shared
context once per boundary: app path, versions, package manager, ordinary writes,
query conventions, SSR/native lifecycle, governing rules and checks. Inspect
action-specific readers, contracts, recovery and conflicts against that context.

| When | Read |
| --- | --- |
| Establishing any verdict, including dependent actions | [Assessment](./references/assessment.md) |
| Actual reads use native Convex or its TanStack adapter | [Convex](./references/convex.md) |
| Actual reads use ordinary API TanStack Query | [TanStack](./references/tanstack.md) |
| A suitable non-Convex action uses fetch hooks, another client, framework loaders or broken setup | [TanStack foundation](./references/tanstack.md#required-migration) |
| Independent owners read the same affected records | Relevant owner references to resolve the split |
| Preparing an implementation plan and again after approval, before editing | [Verification](./references/verification.md) |

## 2. Decide and Select the Supported Route

Establish the provisional claim, interaction benefit, authoritative contract,
affected readers, recovery and concurrency/refetch policy.

Choose the verdict:

- **RECOMMEND:** useful, predictable result with an evidenced reader and recovery
  mechanism. A plausible design alone is insufficient.
- **CONDITIONAL:** potentially suitable, but name the precise missing contract,
  setup, migration, or proof and how to resolve it.
- **DO NOT RECOMMEND:** benefit or credible recovery is inadequate.
- **ALREADY PRESENT:** assess the existing layer and name any repair; do not add
  another layer. Existing does not mean correct or verified.
- **NOT APPLICABLE / NOT IMPLEMENTED:** local-only behavior or no real write path.

For each verdict, distinguish suitability from readiness and verification in a
short explanation; no extra scoring system is required. Do not withhold a
recommendation when repository evidence, attributed supplied proof, or a bounded
experiment establishes all relevant conditions. A successful uniqueness precheck
is not a reservation, and an old GET response is not pending-read coverage.

Keep split ownership of the affected records conditional until a coherent
supported path is established. An ineligible action needs no cache migration.

## 3. Agree on a Concrete Plan

Present the evidence and action verdicts, then the named implementation scope:

- Exact provisional claims and effects that must wait.
- Owner, affected keys/functions/arguments, future readers, and data shapes.
- Packages, compatibility, provider changes, migration size, and preserved behavior.
- Success/identity reconciliation, rejection, uncertain outcomes, retry input,
  refetch policy, overlapping writes, and dependencies between actions.
- Focused behavior proof and exact target-app lint, typecheck and build/bundle gates.

Ask for approval where existing authorization does not cover the plan. If needed,
get approval for a disposable feasibility check with a hypothesis, allowed files
and commands, and an observable pass condition, then use the result to decide
the verdict and get separate approval for app edits.

## 4. Implement, Verify and Review

Establish the approved foundation and verify ordinary reads, writes, errors and
navigation first. Use installed APIs to make the smallest coherent change in
the owning data/mutation layer. Run the focused check and follow
[local repair and final gates](./references/verification.md#focused-discriminating-check).

After checks, use the [review checklist](./references/verification.md#review) on
the full diff, including new files. When the host supports and permits it, give
only the diff, approved plan and rules to a read-only reviewer on another model,
ideally another family, or a fresh read-only session if that is unavailable.
If neither returns findings or clearance, reread the diff from disk as a self-review.

## 5. Report Evidence and Remaining Scope

Report per-action outcomes, changed boundaries, commands with working directories
and results, actual platform coverage, review findings, and unassessed or
unresolved scope. Say who reviewed. Call it a self-review unless a separate
reviewer ran and returned findings or clearance. Name how you launched a
separate reviewer that returned a result. A failed launch or empty wait is a
self-review. Attribute supplied logs. Never mark planned checks as passed or
promise offline durability from an in-memory cache.

For implemented work, any required check that ran and failed means
**IMPLEMENTED, VERIFICATION FAILED**. List blocked checks separately. Otherwise,
missing required evidence means **IMPLEMENTED, VERIFICATION BLOCKED**. Either
status leaves verification incomplete. Report ineligible or declined work as
assessed without implementation.

If you changed files, end with exactly
"Should I commit these changes on the current branch?"
Commit only after an explicit yes, include only files you changed, and never push.
