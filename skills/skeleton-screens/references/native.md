# React Native

## Layout and Runtime

Check the installed React Native and Expo versions, architecture, UI primitives,
animation tools, and configured targets. Use the app's theme tokens. Check Expo
workflow, native linking, and build requirements for any proposed dependency.
A shared web and native API can have different renderers, styles, SVG imports,
and accessibility behavior.

Account for safe areas, orientation, tablet widths, font scaling, and RTL where
supported. Use known layout constraints on the first render. If measurement is
necessary, avoid collapsing the first frame and repeated measure/update loops.
Keep the app's pull-to-refresh controls, screen-focus refetch, and app-state
handling. Stop native animation and timers when the relevant lifecycle makes the
placeholder inactive.

## Accessibility and Motion

Use `accessibilityElementsHidden` on iOS and `importantForAccessibility="no-hide-descendants"`
on Android to hide decorative descendants. Setting the parent to non-accessible
alone may leave children exposed. Keep the mounted status outside the hidden
placeholder group and use `accessibilityLiveRegion="polite"` (or `aria-live`) on Android. iOS has no live
regions. When a wait needs announcing, use
`AccessibilityInfo.announceForAccessibility` at the start and end. Check actual
announcements with VoiceOver or TalkBack on the platforms exercised. On React
Native Web, use the [web accessibility guidance](web.md#accessibility-and-rendering)
for the rendered live region. Use plain `View` rows for decorative strips.

```tsx
function FeedScreen({ announceWait }: { announceWait: boolean }) {
  // The app's loader starts idle and exposes a stable start function.
  const { state, start } = useFeedLoader();
  const isLoading = state.kind === "loading";
  const announcedWait = useRef(false);

  useEffect(() => {
    start();
  }, [start]);

  useEffect(() => {
    if (Platform.OS !== "ios") return;

    if (isLoading && announceWait && !announcedWait.current) {
      announcedWait.current = true;
      AccessibilityInfo.announceForAccessibility("Loading posts");
    } else if (!isLoading && announcedWait.current) {
      announcedWait.current = false;
      AccessibilityInfo.announceForAccessibility(
        state.kind === "ready" ? "Posts loaded" : "Loading ended",
      );
    }
  }, [announceWait, isLoading, state.kind]);

  return (
    <View style={styles.feed}>
      <Text accessibilityLiveRegion="polite" style={styles.visuallyHidden}>
        {isLoading ? "Loading posts" : ""}
      </Text>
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
    </View>
  );
}
```

Read and subscribe to reduced-motion changes through the installed
`AccessibilityInfo` API or the app's abstraction. Start with a static placeholder
if the preference is unknown and motion might be unwanted. Use the installed
animation system's efficient opacity or transform path where supported. Avoid
per-frame React updates and layout animations for large lists. Profile on an
available representative device when evaluating overhead.

- [React Native accessibility](https://reactnative.dev/docs/accessibility)
- [AccessibilityInfo API](https://reactnative.dev/docs/accessibilityinfo)
