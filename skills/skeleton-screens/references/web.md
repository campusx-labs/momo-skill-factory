# React Web Implementation

## Fit the Existing Stack

Inspect actual UI primitives, CSS/theme conventions, framework loaders, and
resolved renderer versions. Place reusable placeholders inside the real content's
shared layout ([examples](shared-frame.md)). Reuse suitable installed skeleton
components; otherwise create lightweight shapes with existing HTML/CSS or UI
components. Keep colors, optional animation, and reduced-motion handling reusable
across pages. Do not add a UI framework or separately drawn page layout just for
placeholders.

Derive text placeholders from the shared typography styles. Both states must
inherit media aspect ratios, card constraints, gaps, and breakpoints from the
same layout definition. Real line wrapping is unknown before content arrives:
choose representative line counts and verify
long/localized content rather than promising exact text geometry. Avoid freezing
loaded text height in a way that clips real content simply to eliminate movement.

## State and Boundaries

Map installed query/loader states explicitly. For example, fetching may include
background refresh, while pending may include a disabled or paused read with no
network activity. Do not assume either means an actively loading empty region.
Preserve the existing cache and request owner; adapt presentation to its states.

Suspense is optional. Use it only where the existing data/code path actually
suspends. Fetching in an Effect does not activate a boundary. A region fallback
must use the content's shared frame. Keep that frame and its placeholders
lightweight and immediately available, not lazy-loaded behind the same
resource it is meant to cover. Keep error handling separate from Suspense.

Use transitions/deferred values only when they fit existing update semantics and
the installed React/framework APIs. Keeping previous results visible must not
misrepresent the currently selected entity or filter. Do not migrate data
fetching just to obtain a fallback.

For SSR, keep initial server/client state and geometry consistent. Avoid random
placeholder widths, browser-only measurements during server rendering, or
non-deterministic SVG IDs. Follow the installed SVG renderer's stable-ID API and
ensure IDs are unique per instance as well as stable across hydration.

## Accessibility and Motion

- Hide decorative shapes from assistive technology and keep them unfocusable.
  Do not hide still-useful content or controls with the skeleton wrapper.
- Nothing inside a hidden placeholder group may take keyboard focus. Browsers can
  make a scroll container focusable even under `aria-hidden`, so lay placeholder
  rows out without overflow scrolling. If a scroll container is unavoidable, mark
  the whole group `inert`.
- Mark the appropriate updating region busy where useful; clear busy state on
  completion, failure, or cancellation. It is not a substitute for status text.
- Use a concise status for the region rather than an announcement per shape or
  card. Mount the status element with the region before loading starts and keep
  it mounted; change only its text. A live region inserted already populated is
  often not announced. Keep it outside the busy subtree and outside any keyed
  remount; verify actual announcements, including completion when appropriate.

```tsx
// The status stays mounted; only its text changes. One group hides and animates the placeholders.
<section>
  <p role="status" className="visually-hidden">{isInitialLoading ? "Loading posts" : ""}</p>
  <div aria-busy={isInitialLoading}>
    {isInitialLoading ? (
      <PlaceholderGroup>{/* aria-hidden, one animation, no scroll containers */}
        <FeedLayout header={<StripSkeleton />} items={placeholderKeys.map((k) => <PostSkeleton key={k} />)} />
      </PlaceholderGroup>
    ) : (
      <FeedLayout header={<Strip entries={data.strip} />} items={data.posts.map((p) => <Post key={p.id} post={p} />)} />
    )}
  </div>
</section>
```
- Preserve focus; skeleton replacement must not move focus to content arbitrarily.
- Honor `prefers-reduced-motion`, including changes during the session. Use
  theme tokens for visible but unobtrusive placeholders in supported themes.

## Rendering Cost

Prefer lightweight effects that avoid layout work on every frame. Limit
animation to relevant visible regions and stop it when replaced. Avoid large
blurred overlays and duplicate mounted content. For lists, preserve keys and
virtualization semantics; placeholder identities must not leak into real records.
Check layout changes on reveal and interaction responsiveness, not just whether
an animation looks smooth on a fast desktop.

## Primary References

- [React Suspense](https://react.dev/reference/react/Suspense)
- [MUI Skeleton](https://mui.com/material-ui/react-skeleton/)
- [React Loading Skeleton](https://github.com/dvtng/react-loading-skeleton)
- [React Content Loader](https://github.com/danilowoz/react-content-loader)
- [TanStack background fetching](https://tanstack.com/query/latest/docs/framework/react/guides/background-fetching-indicators)
- [Layout stability](https://web.dev/articles/optimize-cls)
- [Accessible status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)
- [Reduced motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
