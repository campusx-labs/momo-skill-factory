# Application assets

- [Branding](branding/README.md) covers Momo logos, README banners, app icons, and splash images.
- [Optimistic updates](optimistic-updates/README.md) covers demo artwork and attribution.

The [asset registry](../src/constants/optimistic-updates/instagram-assets.ts) maps
API artwork IDs to bundled images. Edit sample post content in the
[Express seed data](../../express/src/features/optimistic-updates/data.ts).
When moving an asset, update its imports, configuration, and attribution.
