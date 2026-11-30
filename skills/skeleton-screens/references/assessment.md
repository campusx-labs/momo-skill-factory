# Assess Loading Regions

## Trace the Wait

| Scope | What to inspect |
| --- | --- |
| Experience | Entry, waiting moments, and first usable outcome across the screens involved. |
| Screen | Independently loading regions and the persistent shell and controls. |
| Module or app | Map routes, then screens, then their regions and shared components. |
| Repair | The existing placeholder, its controlling state, and the transition causing the defect. |

For each region, follow the route or event through its loader, query, or media
request to the rendered branches. Identify missing content, available content,
and geometry known before the response. Trace what ends loading, what retry does,
and whether navigation or late responses can leave the wrong region loading.
Use explicit states. Zero, empty strings, and empty collections can be loaded values.
A loading flag or installed skeleton package tells you little about the rest of the wait.
Check code loading separately when it follows a different path. A source-only
assessment needs builds or deeper library inspection only if a decision depends on them.

For a module or app, reuse shared findings where consumers behave alike. Track each
region and lifecycle, evidence and verdict, layout owner, approval, changes, checks,
and remaining scope in the conversation. Cover the requested inventory in small
groups of related regions and identify any unassessed areas.

For a large module or app, read-only inspectors may cover separate screens.
The lead reconciles findings for shared components, and one writer implements.

## Choose Feedback

| Observed state | What to show |
| --- | --- |
| Initial read, missing data, predictable layout | A matching skeleton in the missing region. |
| The response can change the layout substantially | A stable shell or localized status until the structure is known. |
| Refresh fails with usable cached content | Keep the content alongside a refresh error and recovery. |
| Filter or search changes | Keep prior results only when they remain useful and are clearly marked as updating. Otherwise use the new results region's initial feedback. |
| Pagination | Keep existing items and scroll position. Show feedback at the loading edge. |
| User actions such as likes, submits, saves, deletes, or uploads | Show feedback on the action or its progress. Skip skeletons for these actions. |
| Empty, failed, cancelled, disabled, or known paused/offline read | End the skeleton. Show the actual state and applicable recovery. |
| Static navigation, labels, or controls | Leave them visible. Disable actions that are actually unavailable. |

Show ready sections as they become useful. For example, product identity and purchase
controls may need to appear together while related products can arrive later. If unclear
state prevents correct feedback, trace the closest state owner and propose a local
correction or mark the decision conditional. Long waits need a useful status and
recovery under the existing request policy. Avoid invented progress or failure timers.

## Timing

Follow existing timing conventions. Show the shell and interaction feedback promptly.
A cold page may benefit from immediate placeholders, and a short optional delay
can prevent flashes on brief client waits. There is no universal delay or minimum
duration. Prefer prompt reveal of ready content. If a display delay or minimum
duration is needed, keep it local, bounded, and measured. Cancel timers when loading
ends, on navigation, and on unmount. Prevent stale timers or requests from changing
feedback for a newer state. Keep request timing independent of animation. A crossfade
is optional and cannot repair mismatched geometry.
