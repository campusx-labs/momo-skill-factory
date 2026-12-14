# Expo delivery

Inspect the app's Expo SDK, installed `expo-haptics` version/types, targets, and
existing helper before choosing a call. Reuse compatible packages. If needed,
install through the project's Expo-compatible package workflow; do not upgrade
the SDK or add a custom-effects library for this interaction.

## Standard mappings

For iOS, `selectionAsync`, `impactAsync`, and `notificationAsync` expose standard
selection, impact, and outcome effects. Select the planned preset explicitly.

For Android, prefer `performAndroidHapticsAsync` with the appropriate
`AndroidHaptics` action when available in the installed version. Examples include
`Drag_Start`, `Toggle_On`/`Toggle_Off`, `Segment_Tick`, and `Confirm`/`Reject`.
Check the action's meaning rather than substituting a generic impact by name.
`Segment_Frequent_Tick` serves dense choices and may remain silent when hardware
cannot produce a sufficiently subtle effect. Do not defeat that fallback.

Keep existing built-in feedback. Use preset duration; do not emulate effects
with timers. Split platform mappings when needed and never invoke an
Android-only API on iOS or web. Expo web inherits [browser limits](web.md).

## Integration and evidence

Trigger from the planned event owner. Contain asynchronous playback failures
without delaying the interaction or retrying domain work. Promise resolution
does not establish perception. The system can suppress output because of
settings or runtime conditions; preserve the other feedback.

Check package-managed native configuration before changing permissions. The
Android action-feedback route avoids a direct vibration permission requirement,
while package configuration may still add that permission. Do not remove
permissions used elsewhere or add redundant configuration.

## Resolve version-specific questions

For ordinary mappings, use this reference and installed definitions. When an
API, action mapping, suppression condition, or configuration is unclear, open
[Expo Haptics](https://docs.expo.dev/versions/latest/sdk/haptics/) and select the
documentation for the application's SDK. Use `latest` as a navigation entry,
not proof that its APIs exist in the app. Search only the unresolved topic if
the versioned page cannot be located directly. If a required method is missing,
verify a compatible standard alternative rather than forcing a package upgrade.
