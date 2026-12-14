# Review and audit

Start here for a standalone review. No previous planning or implementation run
is needed. Use the supplied specification and source; inspect existing behaviour
if no specification exists. Separate intended, inferred, and observed behaviour.
Ask about unknown intent only when it changes a finding. Read [web](web.md) or
[Expo](expo.md) for the active runtime, and use targeted official documentation
for other stacks or unresolved platform behaviour.

Keep standalone review read-only unless fixes were requested. During an
implementation task, use this guidance to check and correct the new integration.

## Check the interaction

Trace the cue from the meaningful event to playback. Prioritise applicable
cases rather than running a universal test matrix:

- Trigger at the specified snap, registered selection, or confirmed outcome;
  confirm coordination with visual/audio feedback and no premature success.
- Exercise repeated use, re-entry, nested handlers, async retry/completion,
  rerender/remount, and existing control feedback where they could duplicate it.
  Confirm a fresh interaction can still produce its intended cue.
- Check disabled preferences, unavailable APIs, playback rejection, and
  platform suppression. The action and its other feedback must still work.
- Check cancellation/navigation and stale callbacks when relevant.
- Check the selected API/effect against installed versions and requested
  targets, including server/browser boundaries and required configuration.

Use relevant project checks and available interaction tools. A mock or log can
establish invocation/cadence, not physical playback. Do not infer a haptic from
a screenshot, screen recording, resolved Promise, or browser API return value.

## Separate defects from policy questions

Report a defect when evidence shows a violated specification, platform contract,
or user-facing failure. Keep unspecified interaction policy in a separate open
question, without severity or a mandatory repair. Overlapping operations can each
legitimately own one cue; the absence of a pending-action guard does not establish
duplicate feedback or require serialising actions. Check cue count per meaningful
event or operation, rather than treating all concurrent calls as duplicates.

Likewise, do not require aborting persistence or cancelling an already-started
brief cue solely because a view is disposed. Check the specified lifecycle and
whether stale completion feedback actually occurs.

## Report evidence separately

Distinguish these levels in a concise result:

1. **Code/build:** inspected mappings, compatibility, checks run, and failures.
2. **Interaction:** actual exercised cases, observed timing/call count, and
   fallback. Mark inspection-only conclusions as such.
3. **Physical device:** model, OS, relevant settings, effect, and supplied or
   observed user feedback about timeliness, clarity, strength, and repetition.

For browser evidence, include browser/version. Record the conditions for any
claim about synchronisation; code-level coordination does not establish exact
physical alignment. Aim for consistent meaning across devices, not identical
numeric parameters or an assumed identical sensation.

Report actionable findings with source locations when available. Include failed
and unavailable checks even when other assertions passed, with their reasons.
Without device evidence, explicitly report
"Physical feel unverified" and name the focused device check still needed.
Remote device automation alone cannot establish a human's perceived sensation.
