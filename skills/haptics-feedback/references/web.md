# Browser delivery

Use this for browser targets, including React, Next.js, and Expo web. A native
wrapper with an existing bridge is a different runtime; consult that bridge's
official documentation if it is the selected delivery route.

## Capability and effect

The Vibration API provides timed on/off vibration with limited browser support.
It has no named OS selection/outcome presets or independent intensity/sharpness
controls. Within this skill, use one brief pulse only when the plan accepts
basic vibration. Keep a project-defined suitable pulse duration, or choose a
conservative brief starting value and report that feel needs device validation.
Do not translate a native impact into an assumed equivalent millisecond pulse.
For a cue requiring a crisp snap, retain other feedback and report the target
limitation rather than inventing a custom vibration pattern.

## Integration

- Access `navigator.vibrate` only in browser execution and feature-detect it.
  Missing support is a normal silent fallback. Calling it successfully does not
  establish that hardware played the pulse.
- Report which targets lack playback for the selected route. The Vibration API
  is unavailable in Safari, iOS browsers, and Firefox (Firefox for Android
  exposes the method but does not vibrate). On supported browsers, playback
  requires sticky user activation: a prior tap, click, or key press on the
  page. Playback can still be suppressed. A confirmed async outcome still
  belongs at completion; do not move success to the initial press to bypass
  delivery restrictions.
- Use the semantic interaction handler or an explicit, guarded transition.
  Never invoke haptics during render. React effects may rerun in development;
  avoid using mount or a broad state effect as a stand-in for a one-time action.
- In Next.js, keep playback in client interaction code behind the appropriate
  client boundary. Client components may still be prerendered: avoid module-level
  or render-time browser-global access. Other server-rendered React apps need
  the same browser guards. No separate haptic API is needed for Next.js.
- Respect the existing app preference; the API does not reliably reveal whether
  system vibration is enabled. Do not claim that feature detection reads that
  preference. Keep visible/accessible feedback and isolate playback failures.
- Avoid queued or repeated playback loops. If this interaction owns an active
  vibration that needs cancellation, `navigator.vibrate(0)` cancels it; do not
  indiscriminately cancel another interaction's feedback.

## Targeted lookups

Use this guidance and local source first. Open official documentation when a
named browser/version, user-activation case, or framework boundary is unresolved:

- [Vibration API](https://developer.mozilla.org/en-US/docs/Web/API/Vibration_API)
- [Navigator.vibrate](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate)
- [Specification](https://www.w3.org/TR/vibration/)
- [Next.js client boundary](https://nextjs.org/docs/app/api-reference/directives/use-client)
- [React effect replay](https://react.dev/reference/react/StrictMode)

Do not browse these pages automatically for every implementation. Check the
named browser when its exact support would change the work.
