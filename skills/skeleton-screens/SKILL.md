---
name: skeleton-screens
license: Momo Skill Factory Restricted Use License 1.0 (see skills/LICENSE in the source catalog)
description: "Assess, implement, repair, and verify skeleton screens (loading placeholders, shimmer, content loaders) in React web and React Native apps, including Expo. Use when an experience, screen, module, or whole app shows a spinner or blank area while content loads, when placeholders mismatch the real layout, flicker, or never disappear, or to decide whether skeletons would help. Not for optimistic mutations, splash screens, submit or upload progress, or general backend performance work. Propose concrete changes first; implementation requires approval."
---

# Skeleton Screens

Make unavailable content understandable without hiding useful content or slowing
its arrival. A valid assessment may recommend no skeleton change.

## Contract

- Implement skeletons only through layout shared with the real content. Loading
  and loaded states must use the same structural layout definition so they evolve
  together. Do not create a separately hardcoded skeleton layout.
- Reuse suitable placeholder components across pages. If none exist, create
  lightweight reusable ones with the application's existing UI tools. Keep their
  appearance, animation, and reduced-motion behavior separate from content layout.
- Assess loading regions and their lifecycle, not every rectangle or loading
  boolean. Initial load, refresh, pagination, navigation, and media loading may
  need different feedback within the same component.
- Preserve usable content during refresh when it still represents the current
  context. Never present another entity's data as the newly selected entity.
- Keep the existing data client, UI framework, navigation, and public component
  contracts where practical. Skeleton work does not require migration to
  Suspense, a new query cache, or a cross-platform library.
- Follow the consuming repository's instructions. Use one workflow: inspect,
  propose concrete changes, obtain approval, then implement and verify. Obtain
  approval for named regions and their concrete changes before application edits or
  dependency changes. Reuse existing approval that covers the concrete plan;
  skill invocation alone does not authorize edits. Honor explicit user instructions
  about proceeding or stopping at the proposal. If approval is declined, make no
  application changes.
- Rely only on this skill's files and the target application.
  Use platform references selectively and installed APIs as implementation truth.

## 1. Inspect the Requested Scope

Identify the executable application and its governing instructions, package
manager, resolved dependencies, shared UI, tokens, data hooks/loaders, and
available checks. Establish this context once per app/platform boundary. A
sibling demo or package declaration alone does not establish target behavior.

| Requested scope | Inspection boundary |
| --- | --- |
| Experience | Trace the user's entry, waiting moments, and usable outcome; it may span screens |
| Screen | Inventory independently loading regions and persistent shell/controls |
| Module | Inventory its routes, shared components, and loading boundaries |
| App | Map route/module coverage, then assess coherent batches and shared components |
| Repair | Trace the existing placeholder, controlling state, and transition causing the defect |

For each region, trace the actual read and rendered states. Include consumers
affected by a shared component change, without expanding unrelated product work.
Use supplied evidence with attribution. If only a screenshot or description is
available, offer a provisional assessment; do not claim code inspection or
invent a fetch path. Ask for the missing target only when needed to proceed.

Keep inspection bounded. Build the entry-to-state-owner-to-renderer map first;
then read the branches that determine each verdict. Read shared hooks, wrappers,
and primitives once, following additional consumers only where their behavior
differs. Use line-numbered, bounded reads from the start so evidence can be cited
without rereading whole files. Batch related small reads within the output limit;
if output is truncated, retrieve only the missing range.

For a source-only assessment, stop when the requested inventory has supported
verdicts, shared layout owners for proposed changes, and explicit unknowns.
Do not expand into build checks, exhaustive styling review, or installed-library
internals unless a named decision depends on them. Resolve dependencies once;
inspect an API's implementation only when its semantics are uncertain. Use
installed evidence before browsing; browse when requested or when necessary
version-specific evidence is missing.

For module/app work, keep a compact ledger in the conversation: region,
lifecycle, evidence/verdict, shared layout, approval, implementation, verification,
remaining scope. Reuse shared assessments without assuming every consumer behaves alike.
Work in bounded batches and continue through the requested inventory. Do not
claim app-wide coverage from a sample or create report files unless requested.

Traverse broad scope top down: module/routes, screens, then independently loading
sections. Within each screen, distinguish the persistent shell from missing
content and choose whole-content or section boundaries by shared data readiness,
not by the number of visual components.

For substantial module/app work, delegate independent read-only screen inspections
when supported and when separating detailed investigation reduces main-context
load without duplicating shared setup. Keep simple screens or tightly coupled
regions together; do not spawn an agent for every component. Supply established
app context, assigned screens, relevant references, and the no-write boundary.
Inspectors return concise file references, loading boundaries, verdicts/proposed
changes, evidence, and unresolved questions; do not recursively delegate. The main
agent reconciles shared-component recommendations and keeps the coverage ledger.
If delegation adds little value or is unavailable, inspect sequentially. Keep one
implementation writer at a time. Before editing an inspected region, reread its
relevant source and refresh decisions affected by intervening changes.

## 2. Assess and Identify the Shared Layout

Read [assessment](references/assessment.md). Establish available content,
layout predictability, state ownership, reveal grouping, and terminal outcomes.
Use one verdict per region/lifecycle combination:

- **RECOMMEND:** useful structural preview with an understood implementation boundary.
- **CONDITIONAL:** name the missing evidence and the smallest way to resolve it.
- **DO NOT RECOMMEND:** preserve content or use more appropriate feedback; explain why.
- **ALREADY PRESENT:** assess the existing layer and name any repair; do not duplicate it.
- **NOT APPLICABLE / NOT IMPLEMENTED:** no relevant asynchronous content or real loading path.

Distinguish suitability, readiness, and verification. Static evidence may justify
implementation, but cannot prove perceived speed or runtime behavior.

Identify the component or shared frame that will define containers, arrangement,
spacing, media proportions, typography sizing, and responsive rules for both
states. Replace unavailable content inside that layout with reusable placeholders.
Sharing colors or spacing tokens alone does not satisfy this requirement if the
structural layout is still copied.

This applies at each level the skeleton draws. If it reproduces several sections,
such as a header strip above a list, their order and spacing also come from one
shared container. Do not write a second arrangement for the loading branch.

```tsx
// One frame owns containers, spacing, media ratio, and text sizing.
<CardFrame media={<Image source={item.image} />} title={<Text>{item.title}</Text>} />; // loaded
<CardFrame media={<Placeholder />} title={<PlaceholderLine />} />; // loading
```

Read [shared frame](references/shared-frame.md) for web, native, list, fallback,
and repair examples before naming the layout owner in a proposal.

If layout is embedded in the content component, keep both states there or extract
the smallest shared frame. A separate loading fallback must use that same frame.
Existing skeletons are reusable only when they meet this rule; propose a scoped
repair for duplicated layouts. If the needed extraction is blocked or outside the
approved scope, report the constraint rather than implement a copied layout.

Use [web](references/web.md) and [native](references/native.md) when a decision
needs platform-specific evidence, and before implementing on those targets.
A source-only assessment need not load both implementation references solely
because the application supports both platforms. Record actual renderer coverage
and runtime limits. Each platform's skeleton must share its real content's layout;
web and native need not share identical rendering code. Verify them separately.

## 3. Propose the Concrete Change and Obtain Approval

If the request is outside this skill's scope, or nothing requested loads
asynchronously, answer in a few sentences: the decision, the reason, and any
better-fitting feedback. Skip the table, the approval question, and the status line.

Otherwise use the verdict labels from §2 exactly, one row per region and lifecycle.
When a region shows images or other media, give the media its own row: the frame
reserved while it loads and what replaces it if it fails. Data readiness does not
settle image readiness. Present one proposal for the requested scope:

```markdown
## Skeleton assessment: <experience/screen/module/app>

| Region | Lifecycle | Verdict | Evidence | Proposed change |
| --- | --- | --- | --- | --- |
| <region> | <initial / refresh / pagination / media / …> | <label> | <file:line or supplied fact> | <change, or "none: reason"> |

- **Shared layout owner:** <component or frame to extract>
- **Placeholders:** <reused / new lightweight components>
- **State mapping:** <which states show, keep, or end placeholders>
- **Affected consumers:** <other screens using changed components>
- **Dependencies or structural changes:** <none, or package and compatibility evidence>
- **Verification plan:** <behavior cases and repository checks>
- **Unknowns:** <missing evidence and how to resolve it, including whether perceived benefit has been measured>

Approve which RECOMMEND rows to implement?
```
Omit rows the user did not ask about. A source-only or screenshot assessment marks
evidence as provisional. If the target or an implementation boundary is missing,
end by requesting it instead of asking for approval.

Ask for approval and wait before application changes unless existing authorization
covers the concrete plan. Implement only approved regions; a declined proposal
ends with no application changes. If no change is suitable, explain why and stop.
Assessment is the first phase of this workflow, not a separate mode to select.

Do not turn a presentation change into a data-layer rewrite. If lifecycle
ambiguity prevents a correct skeleton, resolve the nearest state boundary or
report it as conditional. Do not hide an underlying error behind animation.

## 4. Implement and Verify in Behavior Batches

Read [verification](references/verification.md). A batch completes one observable
loading behavior: its placeholder layout, controlling state, content reveal,
terminal outcomes, and accessibility together. For example, implement a results
section's initial skeleton and retained refresh content as one batch, not a
separate cycle for every shape, file, or style edit. Group components sharing that
behavior; keep independently loading sections separate when their states differ.
A shared primitive change is one batch with representative affected consumers.

After a complete batch, run the cheapest meaningful behavior check before
expanding. Correct failures in that batch; if they contradict the approach,
reassess the controlling boundary rather than accumulating unrelated changes.
Run broader required checks at repository-mandated points and before reporting
completion; do not repeat the full suite after cosmetic edits unless they affect
previously checked behavior. Recheck when later changes invalidate earlier
evidence. Use the actual target's conventions and existing tools.

Share layout constraints between loading and loaded states. Preserve image
ratios, typography space, responsive rules, scroll position, and focus. Use
explicit state rather than truthiness; zero, empty strings, and empty collections
can be valid loaded data. Boundaries should reveal useful groups, not individual
decorative details. Wrap the placeholders that reveal together in one group that
owns their hidden state and their single animation; do not animate each section
or shape separately. Mount the region's status element before loading starts and
change only its text. End placeholders on empty, error, or offline outcomes.

Verify relevant fast/slow, cached, refresh, pagination, media, and failure paths,
plus layout, accessibility, motion, and configured platform behavior. Do not add
production latency switches or a new test stack merely to demonstrate the skill.

For effectiveness, performance, or cost requests, read
[measurement](references/measurement.md). Separate functioning placeholders,
rendering overhead, and user-perceived benefit. Capture a comparable baseline
before edits where possible; a successful build or attractive animation proves
neither performance nor UX improvement. Never slow real content to improve a
skeleton's apparent success.

## 5. Report Outcomes and Coverage

Report decisions, changes, actual checks/results, and unresolved scope. Mark
verification as passed, failed, blocked, or not applicable with evidence and
platform attribution. A failed required check means implementation is not fully
verified; missing runtime access leaves runtime claims blocked even if static
checks pass. Do not equate a web build with native behavior or a scaffold with a
working loading experience.

Apart from the short answers in §3, end with one overall status after the region
table and any approval question:

- **ASSESSED, NO CHANGES**: no application changes made: proposal awaiting approval, approval declined, or no change suitable.
- **IMPLEMENTED, VERIFIED**: every required check passed.
- **IMPLEMENTED, VERIFICATION FAILED**: a required check ran and failed.
- **IMPLEMENTED, VERIFICATION BLOCKED**: required evidence could not be collected.

If any required check failed, use VERIFICATION FAILED even when others are blocked;
list blocked checks separately.

For implemented work, list each check as passed, failed, blocked, or not applicable
with its platform, and list **deviations from the approved plan** (for example, an
added display delay) with the reason.

When cost is requested, use [measurement](references/measurement.md#skill-execution-cost)
to report available per-run usage and tool counts with their source; missing tokens
or billing data remain unknown, not zero. Respect supplied
budgets without skipping required verification and declaring success.

## Maintaining This Skill

Read the [evaluation procedure](evals/README.md) before changing this skill or
its evaluations. Do not load `evals/` during ordinary assessment or implementation.
