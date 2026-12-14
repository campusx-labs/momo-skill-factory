# Plan the feedback

Assess one meaningful event at a time. A card snapping into place, the user
releasing it, and the drop succeeding are separate events.

Use the supplied description, design, recording, or relevant source to identify
what the user is trying to do, what changes, existing feedback, and frequency
in normal use. Name what touch would help the user notice or control. A
screenshot cannot establish that a haptic plays or a guide is hidden during use.
Inspect available source to resolve missing facts. Ask only when an unresolved
fact materially changes the behaviour and cannot reasonably be established.

## Decide for each target

Choose the simplest standard effect that would serve the interaction. Apply
these rules in order for each target:

1. **Usually skip** if the cue has no meaningful event to mark, could imply
   something untrue, duplicates an existing haptic, would distract in normal
   use, or cannot be delivered suitably. Keep equivalent existing feedback.
   If repetition is the problem, consider a narrower useful moment.
2. **Strong candidate** if touch helps the user recognise a change they could
   miss or gives them better control, and a suitable cue can be delivered.
3. **Optional enhancement** if the action is already clear, a cue adds a
   specific physical sensation, and its cadence suits normal use.
4. **Usually skip** if neither benefit applies.

If missing facts could change the verdict, name them and give conditional
verdicts. If only delivery is unknown, leave the decision pending verification.
Reserve "Usually skip" for an established reason. Do not treat undocumented
hardware as confirmed inability. Keep intended feel distinct from device evidence.

Apply the verdict to the requested cue and its requirements. If a request needs
custom timing/intensity control that standard effects do not expose, explain
that it is outside scope; a documented lack of control is not pending hardware
verification. Skip an incompatible cue on that target. Describe a useful standard
alternative separately and do not treat it as an accepted change in requirements.

## Choose a standard effect

- Use selection feedback for a registered discrete choice change.
- Use an impact for a snap or landing; start light for frequent interactions.
- Use a standard outcome effect for confirmed success, failure, or a warning.
- On Android, choose action-based feedback when its meaning fits the event,
  including drag start, toggle changes, gesture thresholds, and confirmation.
  An action's system effect need not share another platform's name or waveform.
  Keep feedback already provided by a system control.

These are categories, not an exhaustive preset list. If none fits an interaction
clearly, consult the relevant official design/API section for that action and
target version. Do not expand into custom effects to fill a gap.

Official selection guidance:
[Apple haptics](https://developer.apple.com/design/human-interface-guidelines/playing-haptics),
[Android action feedback](https://developer.android.com/develop/ui/views/haptics/haptic-feedback),
[Android APIs and compatibility](https://developer.android.com/develop/ui/views/haptics/haptics-apis).
For web or Expo constraints, read the corresponding bundled reference.

## Produce the behaviour specification

Start with **Strong candidate**, **Optional enhancement**, or **Usually skip**
and the decisive reason. For a recommended cue, state:

- The meaningful trigger and its relation to other feedback. A save success
  follows confirmed completion; a snap is distinct from hover and release.
- The standard effect and intended light/crisp/soft feel where relevant. Use
  the preset's duration; do not invent native millisecond or intensity targets.
- Repetition, including re-entry or reset behaviour when consequential.
- Targets and a fallback that preserves the interaction's meaning.

Include the duration policy: native preset duration, or one brief browser pulse
when suitable. State any assumption or unresolved decision that changes the cue.
Group targets with the same recommendation. Keep an assessment-only answer at
the experience level. The specification may be a short paragraph in chat or an
existing task; it needs no generated file. For a vague request to implement, use this
plan to continue with the requested code change and review. Do not add a cue on a
target whose verdict is skip. If no suitable standard delivery route can be
established, report the unresolved decision. Unverified physical feel alone does
not prevent implementing a documented standard route with graceful fallback.

> **Supported native targets · Strong candidate.** A light system impact at
> the snap helps the user time release while their thumb covers the guide.
> Play once per distinct slot per drag; hover and same-slot re-entry stay silent.
> Keep the visible guide. Use the preset's duration.
