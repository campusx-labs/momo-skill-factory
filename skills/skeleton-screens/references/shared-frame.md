# Shared Frames

Names and styling are illustrative; use the app's own components, tokens, and styling system.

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
  <ArticleRowFrame thumbnail={<Image source={article.thumbnail} style={StyleSheet.absoluteFill} />}
    headline={<Text style={type.headline}>{article.title}</Text>} />
);
export const ArticleRowSkeleton = () => (
  <ArticleRowFrame placeholder thumbnail={<Placeholder style={StyleSheet.absoluteFill} />}
    headline={<PlaceholderLine textStyle={type.headline} width="80%" />} />
);
```

Set `aspectRatio` on `styles.thumbnail`. Use `type.headline` and the app's font
scaling rules to size the placeholder line. Keep any loading status outside the hidden row.

## Composition Level (Several Sections)

```tsx
function FeedLayout({ header, items }: { header: ReactNode; items: ReactNode }) {
  return <View style={styles.feed}>{header}<View style={styles.list}>{items}</View></View>;
}
const loaded = <FeedLayout header={<FeaturedStrip entries={data.featured} />}
  items={data.articles.map((article) => <ArticleRow key={article.id} article={article} />)} />;
const loading = <FeedLayout header={<FeaturedStripSkeleton />} items={<ArticleRowSkeleton />} />;
```

Apply this only to the levels the skeleton actually draws. A skeleton for one card needs a card frame, not a screen frame.
For virtualized lists, keep one `FlatList` or virtualizer with the same header and separators. Pass a bounded set of placeholder keys as loading data and render those rows through the same row frame. Placeholder keys must never collide with record IDs.

## Separate Fallback (Suspense)

`<Suspense fallback={<ProductCardSkeleton />}><ProductDetails /></Suspense>` uses
the same `ProductCardFrame` in the fallback and loaded card. Keep the frame and
fallback available before the resource they cover loads.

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
