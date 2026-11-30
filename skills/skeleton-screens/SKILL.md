---
name: skeleton-screens
license: Momo Skill Factory Restricted Use License 1.0 (see skills/LICENSE in the source catalog)
description: "Assess, implement, repair, and verify skeleton screens in React web and React Native, including Expo. Use for a spinner or blank area while content loads, or a loading placeholder or shimmer that looks wrong, flickers, or gets stuck. Propose changes and get approval before editing."
---

# Skeleton Screens

Use skeletons to show the shape of unavailable content. Assess loading UI for an
experience, screen, module, or app. Exclude splash screens, optimistic mutations,
standalone action or upload progress, and general backend performance.

For an out-of-scope request or a single screen with no asynchronous loading, give
the decision, reason, and better fit in a few sentences. Skip the references,
table, approval question, and closing status.

## Core Rules

- Share one structural layout for loading and loaded states at every level drawn,
  including media proportions, text sizing, and responsive rules. One shared container
  sets section order and spacing. The loading branch does not write a second
  arrangement. Shared tokens alone are insufficient.
- Reuse placeholder components. If none fit, build lightweight reusable components
  with the app's existing UI tools. Keep appearance, animation, and reduced motion
  separate from layout.
- Keep usable current content during refresh. Never present another entity's data as
  the newly selected entity.
- Keep the existing data client, UI kit, navigation, and public component contracts.
  Skeletons require no migration to Suspense, a different cache, or a new library.
- One group hides decorative placeholders from assistive technology and owns the single
  animation for placeholders that disappear together. Prefer static shapes or subtle motion
  and honor reduced motion. Keep focusable elements, including scrolling rows, out of hidden
  placeholders. Preserve usable content outside the group. Keep focus in place when
  content replaces placeholders.
- Mount a concise region status empty and change only its text. Mount before loading
  when possible. If the data client is already loading on first render, set text
  after mount. Use busy state where useful and clear it when loading ends.

## Workflow

1. **Inspect.** Follow the target app's instructions. Use actual loaders, renderers,
   and installed APIs. Check version-specific docs when needed or requested. Attribute
   supplied evidence. Mark source-only or screenshot assessments provisional and avoid
   inferring unobserved behavior.
2. **Propose.** Use the format below once the verdicts, layout owners, and unknowns
   are supported. Ask for missing information if it prevents a concrete proposal.
   For app or module assessments, reconcile the table with the route inventory.
   Give every in-scope route and user action a row, including NOT APPLICABLE cases.
   If nothing needs changing, explain why.
3. **Get approval.** First reply with a proposal and approval question, without
   edits. Imperative or urgent requests (“add,” “fix,” “just do it quickly”) do not
   approve a plan. Wait for approval of the named regions, changes, and dependencies
   before editing. Honor “assess only” and declines.
4. **Implement and verify.** Finish one loading behavior at a time, covering layout,
   state, arrival, recovery, and accessibility. Group components with shared behavior.
   Check representative consumers of changed shared components within scope. Run
   focused behavior checks after each change and required repository checks. Fix
   failures before expanding.
5. **Review.** After checks, compare the full diff, including new files, with the
   approved plan and Core Rules. Check both states share a frame at each changed
   level, status mounts empty and changes only text, hidden placeholders are
   unfocusable, approved media reserves space and handles failure, and timers and
   animations end. Prefer a read-only reviewer on another model, ideally another
   family, when available. Otherwise give a fresh read-only session or subagent only
   the diff, plan, and Core Rules. If unavailable, reread the diff from disk against
   this checklist yourself. Fix findings and rerun invalidated checks.
6. **Report.** Name the review type and findings. After self-review, advise an
   independent review. Summarize changes, remaining scope, deviations, and each check's
   evidence, platform, and outcome. Name missing runtime evidence. Describe unobserved
   visual or UX effects as intended. Claim gains only with matched evidence.
7. **Ask to commit.** If there are reviewed changes, ask after reporting whether
   to commit them on the current branch. Implementation approval covers edits only.
   Commit only after an explicit yes to the commit question. Honor a decline. Stay
   on the current branch and never push.

## References

Read only the rows that apply to the current step.

| When | Read |
| --- | --- |
| Assess a region with asynchronous content | [Loading decisions](references/assessment.md) |
| Choose, repair, or build the shared layout for a proposed change | [Shared frames](references/shared-frame.md) |
| A web-specific decision or approved web work | [React web](references/web.md) |
| A native-specific decision or approved iOS or Android work | [React Native](references/native.md) |
| Prepare or run checks for an approved change | [Verification](references/verification.md) |
| The user asks to measure product benefit or rendering overhead | [Product measurement](references/measurement.md) |

## Proposal and Status

Use one row per region and lifecycle. Include initial load, refresh, pagination,
navigation, user actions, and empty, error, offline, or expired outcomes as applicable.
Omit rows outside the requested scope. Give media its own row for reserved space
and failure replacement. Show ready content while its media loads.
Loaded data does not mean loaded images.

| Verdict | Use when |
| --- | --- |
| **RECOMMEND** | A structural preview helps and the change is understood. |
| **CONDITIONAL** | A decision needs more evidence. Name what would settle it. |
| **DO NOT RECOMMEND** | Existing content or other feedback is a better fit. Explain why. |
| **ALREADY PRESENT** | A skeleton exists. Assess it and name any repair. |
| **NOT APPLICABLE** | This row has no relevant asynchronous content or real loading path. |

```markdown
## Skeleton assessment: <experience/screen/module/app>

| Region | Lifecycle | Verdict | Evidence | Proposed change |
| --- | --- | --- | --- | --- |
| <region> | <lifecycle> | <label> | <file:line or attributed supplied fact> | <change or reason for none> |

- **Shared layout owner:** <component or frame to extract>
- **Placeholders:** <reused or new lightweight components>
- **State mapping:** <when placeholders appear, stay, or end>
- **Affected consumers:** <other consumers of changed components>
- **Dependencies or structural changes:** <none, or changes with compatibility evidence>
- **Verification plan:** <behavior cases and repository checks>
- **Unknowns:** <missing evidence, how to resolve it, and whether any speed or UX benefit was measured>
```

Ask which concrete changes to approve only when proposing actionable work and approval
is still needed. Close an in-scope report with one status label.

```text
ASSESSED, NO CHANGES: No application edits.
IMPLEMENTED, VERIFIED: Required checks passed, including observed runtime evidence for the changed loading behavior.
IMPLEMENTED, VERIFICATION FAILED: A required check failed, even if others were blocked.
IMPLEMENTED, VERIFICATION BLOCKED: Name the missing evidence. Typecheck and build alone leave runtime verification blocked.
```
