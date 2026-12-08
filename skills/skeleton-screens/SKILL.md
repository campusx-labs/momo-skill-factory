---
name: skeleton-screens
license: Momo Skill Factory Restricted Use License 1.0 (see skills/LICENSE in the source catalog)
description: "Assess, implement, repair, and verify skeleton screens in React web and React Native, including Expo. Use for a spinner or blank area while content loads, or a loading placeholder or shimmer that looks wrong, flickers, or gets stuck. Propose changes and get approval before editing."
---

# Skeleton Screens

Assess skeleton previews of unavailable content across experiences, screens,
modules, or apps. Exclude splash screens, optimistic mutations, standalone action
or upload progress, and general backend performance.

For an out-of-scope request, or a screen or smaller target with no asynchronous
loading, briefly give the decision, reason, and better fit. Skip references,
table, approval question, and status.

## Core Rules

- Share one structural layout at every drawn level for loading and loaded states,
  including media proportions with reserved space and a same-size failure
  replacement, text sizing, and responsive rules. The shared container owns
  section order and spacing. Reusing tokens across duplicate arrangements is insufficient.
- Reuse existing placeholders. If none fit, build lightweight primitives with existing UI tools.
  Separate appearance, animation, and reduced motion from layout.
- Keep usable current content during refresh. Never present another entity's data as
  the newly selected entity.
- Preserve the data client, cache, request owner, UI kit, navigation, and public component contracts.
  Skeletons require no Suspense migration or new library.
- Group placeholders that disappear together. Hide the group from assistive technology
  and keep focusable elements, including scrolling rows, outside it. Give the group
  one animation at most. Prefer static shapes or subtle motion and honor reduced
  motion. Keep outside content usable and preserve focus on replacement.
- Mount a concise region status empty, before loading when possible, and update only its text.

## Workflow

1. **Inspect.** Follow app instructions. Inspect actual loaders, renderers,
   and installed APIs. Check version-specific docs when needed or requested. Attribute
   supplied evidence. Mark source-only or screenshot assessments provisional and avoid
   inferring unobserved behavior.
2. **Propose.** Use the template below when evidence supports verdicts, layout owners,
   and unknowns. Ask for details needed for a concrete proposal. Reconcile app
   and module tables with the route inventory. Include a row for every in-scope
   route and user action, including NOT APPLICABLE cases. Explain when changes are unnecessary.
3. **Get approval.** When proposing edits, put the proposal and approval question
   in your first reply without editing. Imperative or urgent requests (“add,” “fix,”
   “just do it quickly”) do not grant approval. Wait for explicit approval of
   concrete regions, changes, and dependencies. Honor “assess only” and declines.
4. **Implement and verify.** After approval, open [Verify and Review](references/verification.md)
   before the first edit and follow it.
5. **Review.** Review the full diff, including new files, against the approved
   plan, Core Rules, and the [Review checklist](references/verification.md#review)
   after checks. Prefer a read-only reviewer on another model, ideally another
   family, then a fresh read-only session.
   Give either only those materials. Otherwise reread the diff from disk yourself.
   Confirm, fix, and recheck findings as that checklist directs.
   After the last edit, remove scratch files you created, then reread the full diff
   from disk, including new files, before reporting.
6. **Report.** Say who reviewed the diff. Call it a self-review unless a separate
   reviewer ran and returned findings or clearance; then name how you launched it.
   A failed launch or empty wait is a self-review. After a self-review, advise an
   independent review. Use the [report outline](references/verification.md#review).
   Name missing runtime evidence. Describe unobserved visual or UX effects as
   intended. Claim gains only with matched evidence.
7. **Close.** End with one status label. If you changed files, add this exact
   last line: "Should I commit these changes on the current branch?"
   Implementation approval covers edits only.
   After an explicit yes to committing, include only files you changed. Ask before
   including files with pre-existing uncommitted changes. Honor declines, stay on
   the current branch, and never push.

## References

Read only references relevant to this step.

| When | Read |
| --- | --- |
| Assess async loading | [Loading decisions](references/assessment.md) |
| Choose or repair layout | [Shared Layout](references/shared-layout.md) |
| Web decisions or changes | [React web](references/web.md) |
| iOS or Android decisions or changes | [React Native](references/native.md) |
| Plan checks or work after approval | [Verify and Review](references/verification.md) |
| Measure product or rendering impact on request | [Measure Impact](references/measure-impact.md) |

## Proposal and Status

Use one row per region and lifecycle. Include initial load, refresh, pagination,
navigation, user actions, and empty, error, offline, or expired outcomes as applicable.
Omit rows outside the requested scope.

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

- **Plan:** <layout owner; placeholders; when they appear, stay, and end; dependency or structural changes (or none) with compatibility evidence>
- **Affected consumers:** <other consumers of changed components>
- **Verification plan:** <behavior cases and repository checks>
- **Unknowns:** <missing evidence, how to resolve it, and whether any speed or UX benefit was measured>
```

Ask which actionable changes to approve when needed. In assess-only reports with
actionable rows, state that implementation requires approval.

```text
ASSESSED, NO CHANGES: No application edits.
IMPLEMENTED, VERIFIED: Required checks passed, including observed runtime evidence for the changed loading behavior.
IMPLEMENTED, VERIFICATION FAILED: A required check failed, even if others were blocked.
IMPLEMENTED, VERIFICATION BLOCKED: Name the missing evidence. Typecheck and build alone leave runtime verification blocked.
```
