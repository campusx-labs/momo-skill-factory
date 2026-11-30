# React Native Implementation

## Fit the Existing Stack

Inspect the installed React Native/Expo versions, architecture, UI primitives,
font scaling, animation system, and configured targets. Reuse compatible native
primitives and theme tokens. A shared web/native API may use different renderers;
do not assume DOM styles, SVG imports, accessibility, or dependencies transfer.

Place reusable placeholders inside the real content's shared native layout
([examples](shared-frame.md#react-native-row)).
Reuse suitable installed skeleton components. If none exist, create lightweight
shapes with native Views or the existing UI components, using the installed
animation facilities when motion is appropriate. Keep appearance, animation, and
static reduced-motion behavior reusable across screens.

Do not treat a web preview as proof of native module compatibility. When adding
a dependency, check the target's Expo workflow, native linking/build requirements,
and resolved versions. Do not require a package if existing primitives suffice.

## Layout and Lifecycle

Both states must inherit flex constraints, spacing, image aspect ratios, and
typography sizing from the same native layout definition. Account for safe areas,
orientation, tablet widths, font scaling, and RTL where supported. Let placeholders
follow that layout as it reflows; do not maintain a separately drawn copy of the
screen. Web and native may have different content layouts, each shared with its
own loading state.

Keep the skeleton usable on first render. Prefer known layout constraints over
mounting and measuring an expensive content tree. When measurement is necessary,
avoid first-frame collapse and repeated measure/update loops.

Separate initial loading from pull-to-refresh, screen focus refetch, pagination,
and media readiness. Preserve loaded items, refresh controls, stable identities,
and scroll position. Do not replace a virtualized feed with a large animated
placeholder tree. Keep existing app-state and request lifecycle handling; do not
introduce another cache or navigation controller.

Handle image failure independently from data readiness. Stop animation/timers
when placeholders disappear, screens unmount, or the relevant lifecycle makes
them inactive. Use existing lifecycle facilities rather than a new global owner.

## Accessibility and Motion

Read reduced-motion preference and subscribe to changes through the installed
AccessibilityInfo API or the app's established abstraction. Prefer a static
placeholder until the preference is known if that prevents unwanted animation.

Hide decorative descendants using the appropriate iOS/Android accessibility
properties. Setting a parent to non-accessible does not by itself guarantee all
children are hidden. Preserve the rest of the screen's accessible content and
focus, expose busy state where appropriate, and provide one concise region status.
Avoid competing announcements from every list item or animation loop. Verify
VoiceOver/TalkBack behavior for the platforms actually exercised.

Mount the status element before loading starts and change only its text.
Android announces changes to a mounted `accessibilityLiveRegion` (or `aria-live`); iOS has no live
regions, so announce the start and end with `AccessibilityInfo.announceForAccessibility`
when that wait needs announcing. On React Native Web the same element renders as
an ARIA live region, so the web rules also apply.

Lay placeholder rows out in plain `View`s. Do not render a placeholder strip in a
`ScrollView` or `FlatList`: on web it becomes a focusable scroll container inside
the hidden group.

```tsx
// One group owns hidden state and the only animation for this reveal.
<View style={styles.feed}>
  <Text accessibilityLiveRegion="polite" style={styles.visuallyHidden}>
    {isInitialLoading ? "Loading posts" : ""}
  </Text>
  {isInitialLoading ? (
    <PlaceholderGroup>
      <FeedLayout header={<StripSkeleton />} items={placeholderKeys.map((k) => <PostSkeleton key={k} />)} />
    </PlaceholderGroup>
  ) : (
    <FeedLayout header={<Strip entries={data.strip} />} items={data.posts.map((p) => <Post key={p.id} post={p} />)} />
  )}
</View>
```

Prefer the installed animation system's efficient path for opacity/transform
effects when supported. Avoid per-frame React updates and layout animations for
large placeholder lists. Profile on an available representative device; do not
claim frame-rate or battery improvements without measurement.

## Primary References

- [React Native accessibility](https://reactnative.dev/docs/accessibility)
- [AccessibilityInfo](https://reactnative.dev/docs/accessibilityinfo)
- [Native Skeleton Placeholder](https://github.com/chramos/react-native-skeleton-placeholder)
- [React Content Loader native](https://github.com/danilowoz/react-content-loader#native)
