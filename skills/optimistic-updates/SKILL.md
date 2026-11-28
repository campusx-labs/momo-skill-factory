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
server-changing actions; for a module or app, inventory actions by data boundary.
Keep one verdict per action: a rename read by list, detail, and header is one
write with three readers. Distinguish local drafts, placeholders, and existing
optimism. For task CRUD and dependent effects, use the workflow examples in
[assessment](./references/assessment.md#screens-and-dependent-actions).

Identify the executable app and inspect its manifest, workspace/lockfile
resolution, installed APIs, providers, and verification scripts. A factory root,
sibling demo, or installed package alone is not evidence about the target owner.
Establish a shared context once per boundary: app path, versions, package manager,
stable client/provider, ordinary reads/writes, query conventions, SSR/native
lifecycle, governing rules, and available checks. Reuse it; inspect action-specific
readers, contracts, recovery, and conflicts without repeatedly rescanning setup.

For broad requests, delegate independent read-only assessments when the host
supports and permits it. Supply the shared context, assigned actions, relevant
references, evidence requirements, and no-write boundary; forbid recursive
delegation. Aggregate conflicts and keep one writer per overlapping slice.
Without delegation, use bounded sequential batches and track remaining scope.
Never claim app-wide coverage from a sample. Keep a compact action ledger in the
conversation: action, verdict, owner/readers, dependency or gap, approval, and
verification status. Do not create a report file unless requested or conventional.

## 2. Decide and Select the Supported Route

Read [assessment](./references/assessment.md). Establish the provisional claim,
interaction benefit, authoritative contract, affected readers, recovery, and
concurrency/refetch policy. Attribute supplied evidence rather than inventing
inspection or rediscovering established facts without a reason.

Use one action verdict:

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

Route by actual reads:

| Data path | Read next | Action |
| --- | --- | --- |
| Existing native Convex or Convex adapter | [Convex](./references/convex.md) | Native optimism; prove adapter propagation if present |
| Existing ordinary API TanStack owner | [TanStack](./references/tanstack.md) | Reuse the verified client and shared readers |
| Fetch hooks, another client, framework loaders, or broken setup | [TanStack foundation](./references/tanstack.md#required-migration) | Plan the required TanStack foundation and complete affected-reader migration |
| Same affected records across independent owners | Relevant owner references | Remain conditional until one coherent supported path is established |

Do not install Convex to avoid TanStack. Do not migrate unrelated domains merely
because an app has several owners. An ineligible action needs no cache migration.

## 3. Agree on a Concrete Plan

Present the evidence and action verdicts, then the named implementation scope:

- Exact provisional claims and effects that must wait.
- Owner, affected keys/functions/arguments, future readers, and data shapes.
- Packages, compatibility, provider changes, migration size, and preserved behavior.
- Success/identity reconciliation, rejection, uncertain outcomes, retry input,
  refetch policy, overlapping writes, and dependencies between actions.
- Focused behavior proof and exact target-app lint, typecheck, and build/bundle
  checks from [verification](./references/verification.md).

Ask for approval only where the existing authorization does not cover this plan.
If a condition requires a prototype, propose a bounded disposable feasibility
check with its hypothesis, allowed files/commands, and observable pass condition.
Approval for that check does not authorize application migration or implementation.
Resolve the condition from its result before upgrading the verdict or editing the
app. Honor repository restrictions on new tests, dependencies, fixtures, and tools.

## 4. Implement and Verify in Slices

Establish the approved foundation and verify ordinary reads, writes, errors, and
navigation first. Then use the relevant owner reference and installed APIs to
make the smallest coherent change. Keep shared correctness in the data/mutation
layer, preserve application conventions, and avoid unrelated cleanup.

Immediately run the cheapest check capable of exposing the intended defect.
Repair that slice before expanding. If evidence contradicts the approach,
reassess the nearest controlling boundary. After three unsuccessful repairs of
the same defect, report the evidence and blocker instead of accumulating fixes.

Prove pending visibility, existing/new readers, canonical success, rejection,
uncertain outcomes, and relevant overlap/lifecycle/query shapes under controlled
latency and failure in an authorized dev/test target. Run the required target-app
static and build/bundle checks. A fast successful request, a diff, or a web build
is not proof of optimism or native behavior.

## 5. Report Evidence and Remaining Scope

Report per-action outcomes, changed boundaries, actual commands/results, platform
coverage, and unassessed or unresolved scope. Attribute supplied logs. Never mark
planned checks as passed or promise offline durability from an in-memory cache.

For implemented work, any required executed failure means **IMPLEMENTED,
VERIFICATION FAILED**; list blocked checks separately. Otherwise missing required
evidence means **IMPLEMENTED, VERIFICATION BLOCKED**. Neither is fully verified.
For ineligible or declined work, report the assessment/refusal and no implementation.

## Maintaining This Skill

Read the [evaluation procedure](./evals/README.md) before changing evaluations.
The [workflow cases](./evals/evals.json) and [trigger cases](./evals/triggers.json)
are specifications, not recorded passes. Give executors only raw inputs and
fixtures, not grading answers. Grade decisions, artifacts, and execution evidence;
keep discovery, packaging, library checks, and application behavior separate.
