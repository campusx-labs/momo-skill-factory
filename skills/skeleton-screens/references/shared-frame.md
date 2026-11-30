# Shared Frames

Names and styling are illustrative; use the app's own components, tokens, and styling system.

## Contents

- [The rule](#the-rule)
- [React web card](#react-web-card)
- [React Native row](#react-native-row)
- [Composition level](#composition-level-several-sections)
- [Separate fallback](#separate-fallback-suspense)
- [Repair](#repair-extract-a-frame-from-an-existing-component)
- [Anti-patterns](#anti-patterns)

## The Rule

One frame owns containers, arrangement, spacing, media proportions, and text
sizing. Both states pass content into the same slots. Placeholders fill those slots.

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

Set the aspect ratio on `.card-media`. Use `span` elements for placeholder lines
inside text slots and size them from the slot's line-height (for example, `1lh`).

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

Give `styles.thumbnail` a definite dimension, such as a width, and an `aspectRatio`
so the image and placeholder have a frame to fill. Use `type.headline` and the app's
font scaling rules to size the placeholder line. Keep loading status outside the hidden row.

## Composition Level (Several Sections)

```tsx
function FeedLayout({ header, items }: { header: ReactNode; items: ReactNode }) {
  return <View style={styles.feed}>{header}<View style={styles.list}>{items}</View></View>;
}
const loaded = <FeedLayout header={<FeaturedStrip entries={data.featured} />}
  items={data.articles.map((article) => <ArticleRow key={article.id} article={article} />)} />;
// Keep placeholderKeys bounded to a representative viewport. One group hides and
// animates every placeholder in this reveal; FeaturedStripSkeleton uses a plain
// row, not a scroll container.
const loading = (
  <PlaceholderGroup>
    <FeedLayout header={<FeaturedStripSkeleton />}
      items={placeholderKeys.map((key) => <ArticleRowSkeleton key={key} />)} />
  </PlaceholderGroup>
);
```

Apply this only to the levels the skeleton actually draws. A skeleton for one card
needs a card frame, not a screen frame.
For virtualized lists, keep one `FlatList` or virtualizer with the same header and
separators. Pass a bounded set of placeholder keys as loading data and render those
rows through the same row frame. Placeholder keys must never collide with record IDs.

## Separate Fallback (Suspense)

```tsx
function ProductDetails() {
  return <ProductCard product={readProduct()} />;
}

<Suspense fallback={<ProductCardSkeleton />}>
  <ProductDetails />
</Suspense>;
```

Here `readProduct()` reads from an existing resource that suspends while pending.
Both states use `ProductCardFrame`. Keep the frame and fallback available before the
resource loads.

## Repair: Extract a Frame From an Existing Component

1. Find the layout JSX in the content component.
2. Move the structure into `XFrame` with slots.
3. Pass the real children from the content component.
4. Replace the copied skeleton markup with the frame and placeholders.
5. Delete the copy and keep the content component's public props unchanged.

## Anti-patterns

| Pattern | Why it fails | Instead |
| --- | --- | --- |
| A skeleton repeats the card's `div`s or `View`s. | Layout changes can leave one tree behind. | Pass both states through the card frame. |
| Both states share only colors or spacing tokens. | Tokens do not enforce structure. | Share the containers that apply the tokens. |
| The real component mounts with fake records. | It may fetch or expose fake controls. | Pass decorative children directly into the frame. |
| A placeholder reads loading state or fetches. | It couples a reusable shape to a request. | Choose the slot content at the loading boundary. |
| SSR generates random widths or SVG IDs. | Server and client output can differ. | Use stable widths and hydration-safe IDs. |
| A loading branch rearranges the screen sections. | The branches can diverge in order and spacing. | Share the composition that places the sections. |
| Each section has its own animated placeholder group. | Several pulses run out of step and cost more. | Wrap everything that reveals together in one group. |
| A hidden placeholder strip scrolls. | Its scroll container can take keyboard focus. | Use a plain row, or make the group `inert`. |
