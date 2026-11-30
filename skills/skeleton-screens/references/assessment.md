# Assess Loading Regions

## Contents

- [Evidence before shape](#evidence-before-shape)
- [Feedback decisions](#feedback-decisions)
- [Component ownership and reveal](#component-ownership-and-reveal)
- [Timing and motion](#timing-and-motion)
- [Scope examples](#scope-examples)
- [Further reading](#further-reading)

## Evidence Before Shape

Trace each region from route/event through loader, query, or media state to its
rendered branches. Establish:

1. What is unavailable and what useful content is already present.
2. Whether a plausible layout is known before the response, including responsive
   geometry, text areas, and image ratios. Do not invent exact content counts.
3. Which state distinguishes initial absence, cached data, refetching, disabled
   or paused reads, empty results, failure, and offline behavior.
4. Which pieces are useful independently and which need a coherent reveal.
5. What stops the placeholder, how retry works, and whether navigation or late
   responses can leave the wrong region loading.

An installed skeleton package is a rendering option, not evidence that these
decisions have been made. A loading boolean alone is not a complete lifecycle.

## Feedback Decisions

| Observed situation | Decision |
| --- | --- |
| First load; missing data; predictable card/list layout | Recommend a matching skeleton in the content region |
| Cached data valid for the current context | Render it; avoid replacing it with skeletons during refresh |
| Search/filter changes with previous results | Retain only with clear updating context when useful; use new placeholders if old results would mislead |
| Navigation to another account/entity | Do not label old content as new; use the new region's initial state when needed |
| Pagination or infinite scrolling | Keep existing items; localize feedback to the loading edge and preserve scroll |
| Text ready, image pending | Show text; reserve the media frame and handle image failure independently |
| Submit/save/delete or upload progress | Recommend action feedback/progress; do not introduce optimistic mutations under this skill |
| Unknown response changes layout substantially | Prefer honest localized status or a stable shell until structure is known |
| Empty, terminal error, known offline/paused request | Show the actual outcome and recovery; avoid indefinite shimmer |
| Static navigation, labels, or immediately available controls | Keep them rendered; unavailable actions may need disabling, not fake skeleton controls |

Retained content with a refresh failure can remain useful alongside a refresh
error. A failure does not automatically require replacing all cached content.
Separate data readiness from image readiness and code loading where they differ.

## Component Ownership and Reveal

Give loading and loaded states one shared layout definition, as required by
SKILL.md. A separate fallback, including an existing Suspense fallback, must use
the same shared frame as the content. Identify this owner before proposing edits.
See [shared frame](shared-frame.md) for examples.

Keep placeholder shapes, colors, and optional animation in reusable components,
not page-specific copies. Pages with the same content layout reuse that layout;
pages with different layouts still reuse the placeholder components. Loading
state stays with the relevant data boundary, not inside decorative primitives.

If the app has no design system, use the target component's actual styles and UI
elements. Extract only the layout needed by both states and create small reusable
placeholders with those tools. Do not require a new design system or app-wide
cleanup. Name inconsistent or missing rules that prevent a reliable layout and
propose the smallest local correction. If blocked, keep the region conditional.

Do not mount an expensive data-dependent component with fake records just to
measure its skeleton. Do not run duplicate queries, effects, or interactive
controls under a decorative overlay. Skeletons should work before data exists.

Choose reveal groups by usefulness: a product's identity and purchasing context
may belong together, while related products can load independently. Do not make
every label pop in separately or gate useful content on unrelated secondary data.
Choose a representative viewport-sized placeholder count; do not render an
unbounded animated list or imply a known result count before it is known.

## Timing and Motion

Use existing product timing conventions first. A short optional delay for brief
client waits may reduce flashing, but keep interaction feedback and the shell
immediate. A cold page may benefit from immediate structural placeholders.
There is no universal delay or minimum display duration.

Prefer prompt reveal when content is ready. If a display delay/floor is needed,
keep it local, bounded, and measured; cancel timers on completion, navigation,
and unmount. Prevent an old timer/request from showing a fallback for a newer
state. Never delay the request itself to showcase the animation.

Use subtle theme-aware motion or static placeholders. Honor reduced motion;
avoid dozens of independently animated elements. A crossfade is optional and
does not fix mismatched dimensions. Long waits need useful status and recovery
under the existing request policy, not fabricated percentage progress or an
arbitrary timeout that claims server failure.

## Scope Examples

- **One experience:** Opening a product shows a blank panel. Assess navigation,
  its summary read, and media readiness. Preserve the known shell; reserve the
  summary and image areas. Do not redesign the catalogue.
- **One module:** Catalogue list, filters, and detail share cards. Assess each
  lifecycle and component consumer once; initial grid loading and background
  refetch receive different verdicts. Repair the shared card without forcing
  all catalogue content through one full-screen boundary.
- **Whole app:** Map routes/modules, then assess their loading regions in
  batches. Track inspected, changed, intentionally skipped, conditional, and
  unassessed areas. Group reuse by component family, but retain different data
  and platform behavior in the ledger.
- **Existing loader:** A results list already has skeletons but flashes whenever
  the window regains focus. Inspect whether refetch state is incorrectly used
  as initial absence before introducing new primitives or timing delays.

## Further Reading

Use these for rationale; check installed APIs for implementation details.

- [Clay: skeleton design](https://clay.global/blog/skeleton-screen)
- [LogRocket: skeleton loading UX](https://blog.logrocket.com/ux-design/skeleton-loading-screen-design/)

Treat numerical timing and perceived-performance claims as context-dependent;
do not promise measured improvement without application evidence.
