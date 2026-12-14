---
name: haptics-feedback
license: Momo Skill Factory Restricted Use License 1.0 (see skills/LICENSE in the source catalog)
description: Plan, implement, or audit standard UI haptic feedback for selections, gestures, snaps, and action outcomes. Use when a request concerns how an interaction feels to touch (haptics, vibration, ticks, buzzes), including Android action-based feedback and basic browser vibration. Not for visual animation or sound alone.
---

# Haptics Feedback

Help users choose and integrate standard haptic feedback for a specific UI
interaction. Support three independently usable portions: plan, implement, and
review/audit. Follow the requested scope; an assessment does not authorize edits.

## Scope

Use OS-provided selection, impact, outcome, and action-based effects. Android
actions such as toggling, starting a drag, or crossing a threshold can warrant
their own system effect; do not force every action into an impact category.
Use the system preset's duration. On web, allow one brief vibration pulse when
it serves the intended benefit. Custom waveforms, authored pulse sequences,
continuous effects, texture simulation, and specialised hardware are outside
this skill. Explain the boundary when requested and offer a suitable standard
effect if one exists; do not silently substitute it. Do not offer to build the
excluded effect as a follow-up.

## Choose the requested work

| Request | Route |
| --- | --- |
| Should this interaction have haptics? What should it feel like? | [Plan](references/plan.md); return a recommendation in chat. |
| Add haptics, with no complete behaviour specified | Plan from the available interaction/source, implement the resulting suitable cue, then review the change. |
| Implement a plan supplied in chat or made earlier in this chat | [Implement](references/implement.md), then check the change; reuse the plan without repeating its assessment. |
| Review, verify, or audit existing haptics | [Review/audit](references/review.md) directly; report findings without changing application code unless repairs were requested. |

Route by the requested outcome: reviewing whether a cue belongs is planning;
reviewing whether its implementation works is review/audit.

A direct implementation request authorizes the necessary planning and code
changes; do not add a separate approval gate. Respect requests to stop after a
plan, review only, or wait for approval. If planning finds no suitable cue for a
target, explain that result and preserve its other feedback. Do not add a cue
merely to satisfy the word "implement."

Each portion can start independently. Implementation needs the chosen event,
cue, repetition, target, and fallback from the user or this chat. Fill only
missing decisions through planning. Review can use an external plan or existing
code; distinguish observed behaviour from intended behaviour when intent is
unknown. No previous skill run or intermediate file is required.

## Make the work reviewable

Planning produces a short behaviour specification: event, standard effect and
duration policy, cadence, target platforms, coordination with other feedback,
and fallback. Reuse a supplied specification and resolve only missing decisions.

Before editing application code, implementation inspects the app and presents
a concrete implementation outline: integration points/files, APIs and platform
mappings, necessary dependency/configuration changes, safeguards, and checks.
Write the outline in chat before the first application edit, then continue; an
outline that first appears in the final report does not satisfy this. Keep
edits within the outline. If the requested interaction requires an additional
change, state what will change and why before making it. Keep both outputs
proportional to the interaction; chat is sufficient unless the user requests a
file or the work warrants a persistent document.

For a request to prepare work for review or wait for approval, present the
specification and outline together and stop before application edits. An
implementation request without that constraint presents the outline and proceeds
with changes and checks. Do not require two approval rounds or regenerate an
already supplied specification.

## Load only relevant guidance

- Read the reference for the active portion. Implementation uses review guidance
  to check its changes; review alone does not require planning or implementation.
- For browser delivery, read [web](references/web.md), including React and Next.js.
- For Expo delivery, read [Expo](references/expo.md). Read web guidance too only
  if web is a requested target.
- For other stacks, inspect the application's existing haptics facilities and
  consult official framework/platform documentation using available tools.
  There are no bundled implementation guides for those stacks.

Use the bundled web/Expo guidance and installed API definitions for ordinary
cases. Consult official documentation when effect semantics, SDK compatibility,
built-in feedback, browser support, or configuration is unresolved and could
change the work. For a known page, open the relevant section directly; otherwise
make a targeted search for the framework, version, and unresolved question.
Stop once that question is resolved. Reuse evidence within the task; do not
browse every platform, copy manuals, or research custom effects. Match Expo
documentation to the app's SDK rather than assuming `latest` applies. If tools
or documentation are unavailable, state the unresolved limit and avoid inventing
an API or claiming it was verified.

## Shared requirements

Preserve feedback that communicates the interaction when haptics are off.
Keep equivalent built-in feedback, respect applicable preferences, and keep
haptic failure from blocking the user's action. Tie feedback to a meaningful
event, with one owner and the intended repetition. Treat device sensation and
exact physical synchronisation as unverified without appropriate evidence.

Report the portion completed, the decision or changes, relevant checks, and
remaining limitations. A successful API call or build does not prove a user felt
the cue. Keep broader application refactors and unrelated audits out of scope.
