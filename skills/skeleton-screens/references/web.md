# React Web

## Layout and State

Use the installed renderer, framework loaders, and CSS conventions. Choose
representative line counts and check long and localized text. Let real text wrap
without clipping. The web renderer can have its own content layout in a universal app.

Preserve the existing cache and request owner. Check installed query semantics
and adapt the UI to their states. Fetching can include background refresh, and
pending can include a disabled or paused read with no network activity. Use
transitions or deferred values only when they fit the app's update semantics.

## Server Rendering and Suspense

Keep initial state and geometry consistent between server render and hydration.
Use stable widths and the installed SVG renderer's hydration-safe IDs, unique to
each instance. Avoid measurements that require the browser during server rendering.

Suspense is optional. Use it only where the existing data or code path actually
suspends. An Effect fetch does not trigger Suspense. Keep the shared frame and
fallback available before the resource loads, with error handling outside the fallback.

```tsx
function ProductDetails() {
  return <ProductCard product={readProduct()} />;
}

<Suspense fallback={<ProductCardSkeleton />}>
  <ProductDetails />
</Suspense>;
```

Here `readProduct()` reads an existing resource that suspends while pending. The
fallback uses `ProductCardFrame` from [the web card example](shared-frame.md#react-web-card).

## Accessibility and Rendering

Use `aria-hidden` on the decorative group and `aria-busy` on the updating region
where useful. Keep the live status outside the busy subtree and any keyed remount.
Assistive technology often misses a live region inserted with text already in it.
Check actual announcements, including completion when appropriate. Browsers can
focus a scrolling element even under `aria-hidden`. If scrolling markup is
unavoidable within a placeholder group, make the group `inert`.

```tsx
function FeedScreen() {
  // The app's loader starts idle and exposes a stable start function.
  const { state, start } = useFeedLoader();
  const isLoading = state.kind === "loading";

  useEffect(() => {
    start();
  }, [start]);

  return (
    <section>
      <p role="status" className="visually-hidden">{isLoading ? "Loading posts" : ""}</p>
      <div aria-busy={isLoading}>
        {isLoading ? (
          <PlaceholderGroup>
            <FeedLayout header={<StripSkeleton />} items={placeholderKeys.map((k) => <PostSkeleton key={k} />)} />
          </PlaceholderGroup>
        ) : state.kind === "ready" ? (
          <FeedLayout header={<Strip entries={state.data.strip} />}
            items={state.data.posts.map((p) => <Post key={p.id} post={p} />)} />
        ) : state.kind === "error" ? (
          <FeedError error={state.error} />
        ) : null}
      </div>
    </section>
  );
}
```

Honor `prefers-reduced-motion` as it changes during the session. Use unobtrusive,
theme-aware colors. Limit animation to visible regions and stop it on replacement.
Prefer effects that avoid per-frame layout and large blurred overlays. Check layout
movement and interaction responsiveness across the affected viewport sizes.

- [React Suspense API](https://react.dev/reference/react/Suspense)
- [W3C status messages guidance](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)
- [Reduced-motion media query](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
