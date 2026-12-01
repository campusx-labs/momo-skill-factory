# Shared Layout

If an existing component owns the layout, keep both states there or extract the
common structure into a component with slots. Reuse an existing skeleton built on that component.
To repair a copy, pass the loaded children and decorative placeholders through the
same slots, then delete the duplicated markup. If extraction is blocked or outside
the approved scope, stop the layout change and report the constraint.

Choose the slot content where the code decides what to render while loading and
after the content arrives. Placeholders should work without records, queries,
effects, or interactive controls. Reuse layout components where the layouts match and
primitives where the layouts differ. If the app has no design system, use its
actual styles and elements. Name inconsistent layout rules that block a match
and propose the smallest local correction.

## React Web Card

```tsx
type CardSlots = { media: ReactNode; title: ReactNode; price: ReactNode; placeholder?: boolean };
function ProductCardFrame({ media, title, price, placeholder }: CardSlots) {
  return (
    <article className="card" aria-hidden={placeholder || undefined}>
      <div className="card-media">{media}</div>
      <h3 className="card-title">{title}</h3>
      <p className="card-price">{price}</p>
    </article>
  );
}
export const ProductCard = ({ product }: { product: Product }) => (
  <ProductCardFrame media={<img src={product.imageUrl} alt={product.imageAlt} />}
    title={product.name} price={formatPrice(product.price)} />
);
export const ProductCardSkeleton = () => (
  <ProductCardFrame placeholder media={<Placeholder fill />}
    title={<PlaceholderLine width="70%" />} price={<PlaceholderLine width="30%" />} />
);
```

Set the aspect ratio on `.card-media`. Use `span` for lines inside text slots and
size it from the slot's line height, such as `1lh`.

## React Native Row

```tsx
type RowSlots = { thumbnail: ReactNode; headline: ReactNode; placeholder?: boolean };
function ArticleRowFrame({ thumbnail, headline, placeholder }: RowSlots) {
  return (
    <View style={styles.row} accessibilityElementsHidden={placeholder}
      importantForAccessibility={placeholder ? "no-hide-descendants" : undefined}>
      <View style={styles.thumbnail}>{thumbnail}</View>
      <View style={styles.headline}>{headline}</View>
    </View>
  );
}
export const ArticleRow = ({ article }: { article: ArticleData }) => (
  <ArticleRowFrame
    thumbnail={<Image source={article.thumbnail} style={{ width: "100%", height: "100%" }} />}
    headline={<Text style={type.headline}>{article.title}</Text>} />
);
export const ArticleRowSkeleton = () => (
  <ArticleRowFrame placeholder thumbnail={<Placeholder style={StyleSheet.absoluteFill} />}
    headline={<PlaceholderLine textStyle={type.headline} width="80%" />} />
);
```

Give `styles.thumbnail` a definite dimension such as width and an `aspectRatio`.
Use `type.headline` and the app's font scaling rules to size the placeholder line.

## Several Sections

Give each section a named slot, such as `header` and `items`, and avoid a generic
`children` prop for arranging sections. Both branches fill the same slots, and
the shared layout alone sets their order and spacing.

```tsx
function FeedLayout({ header, items }: { header: ReactNode; items: ReactNode }) {
  return <View style={styles.feed}>{header}<View style={styles.list}>{items}</View></View>;
}
const loaded = <FeedLayout header={<FeaturedStrip entries={data.featured} />}
  items={data.articles.map((article) => <ArticleRow key={article.id} article={article} />)} />;
// FeaturedStripSkeleton uses a plain row.
const loading = (
  <PlaceholderGroup>
    <FeedLayout header={<FeaturedStripSkeleton />}
      items={placeholderKeys.map((key) => <ArticleRowSkeleton key={key} />)} />
  </PlaceholderGroup>
);
```

`PlaceholderGroup` hides its placeholders and runs their only animation:

```tsx
function PlaceholderGroup({ children }: { children: ReactNode }) {
  const opacity = useRef(new Animated.Value(1)).current;
  const reduceMotion = useReducedMotion(); // the app's AccessibilityInfo wrapper
  useEffect(() => {
    if (reduceMotion !== false) return; // static while unknown or reduced
    const pulse = Animated.loop(Animated.sequence([0.55, 1].map((toValue) =>
      Animated.timing(opacity, { toValue, duration: 800, useNativeDriver: true }))));
    pulse.start();
    return () => pulse.stop();
  }, [reduceMotion, opacity]);
  return <Animated.View style={{ opacity }} accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants">{children}</Animated.View>;
}
```

On the web, the wrapper takes `aria-hidden` and one CSS opacity animation, which
`prefers-reduced-motion: reduce` turns off.

## Lists

Choose a bounded placeholder count representative of the viewport. Avoid implying
an exact result count before it is known. Keep the existing `FlatList` or other
virtualizer with its header and separators. Pass placeholder keys as loading data
and render those rows through the shared row component. Keep real record IDs stable
and use placeholder keys that cannot collide with them. The list can remain the
visible scroll container. Its decorative rows stay plain views or elements.
