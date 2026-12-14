# Implement the chosen behaviour

Use the plan supplied by the user or established in this chat. Do not repeat
the benefit assessment. If event, cue, cadence, target, or fallback is missing,
resolve only those decisions through [planning](plan.md). Standard presets do
not require the user to supply a duration.

## Identify the runtime and integration point

Inspect the app entry points, manifest, installed packages/types, deployment
targets, and existing haptics helper. Distinguish browser execution, Expo native,
and other native or wrapped runtimes; React alone does not identify the runtime.
Trace the requested interaction to the event that owns the chosen feedback,
including existing built-in or library feedback at that event.

- Browser, including React/Next.js: use [web](web.md).
- Expo: use [Expo](expo.md); include web guidance only for a web target.
- Other stacks: use the existing facility where suitable and resolve its
  standard-effect API in official documentation for the actual framework and
  deployment versions. Follow the entrypoint's targeted lookup policy. Do not
  add Expo to another stack merely to reuse its reference.

If source reveals a concrete conflict with the plan, such as an existing
equivalent cue or unsupported effect, explain it and use an equivalent standard
effect only if it preserves the chosen meaning. Report a material change or
unresolved decision; do not silently replace the plan or restart assessment.

## Present the implementation outline before edits

After inspecting the source, describe the files/event owner to change, selected
APIs and platform mappings, any necessary package/configuration changes, relevant
safeguards, and planned checks. Reuse the behaviour specification; avoid repeating
its benefit assessment. A simple integration needs only a short outline in chat.

If the user requested review before changes, present the specification and this
outline together and stop before editing application code. Otherwise present the
outline and proceed with the authorized changes and review. A supplied complete
specification does not require another planning or approval round.

## Integrate within the requested interaction

- **Timing and synchronisation:** call from the event that establishes the
  state the cue represents, alongside its visual/audio feedback. For async
  outcomes, use confirmed completion. Do not await haptics before committing
  UI or domain work, or add arbitrary delays to make feedback appear aligned.
- **One event owner:** avoid duplicate native/control feedback, nested handlers,
  retries, render effects, or multiple subscribers playing the same cue. Gate
  repeated callbacks by the event/operation/selected slot as appropriate and
  reset that state for a new interaction. A global debounce can suppress valid
  actions; use the planned cadence.
- **Preferences and fallback:** honour applicable system settings and existing
  app preferences. Preserve accessible feedback when playback is unavailable,
  disabled, or suppressed. Do not add a new settings screen for this task.
- **Failure isolation:** contain haptic errors/rejections at the haptic boundary
  so they cannot fail an action, trigger its retry, or produce an unhandled
  rejection. Preserve normal error handling for the action itself.
- **Lifecycle:** avoid stale completion cues after the relevant interaction is
  cancelled or no longer active. Follow existing lifecycle/cancellation logic.
- **Compatibility:** use APIs available to the project and deployment targets.
  Change dependencies or permissions only when needed for the selected route,
  using the project's package manager and configuration conventions.

Reuse the existing helper or a small local integration. Introduce a shared
helper only when multiple callers or platform branches justify it. Do not build
a general haptics engine, custom scheduler, or waveform abstraction.

## Check and report

Read [review/audit](review.md) and check the changed path using the project's
relevant build, static checks, and available interaction checks. Use existing
tests/tools where useful; avoid adding a test framework just for this change.
Report changed behaviour, effect mappings, checks actually run, and unresolved
target/device limits. Do not label the integration production-ready solely
because it builds. Physical feel remains unverified without device evidence.
