# Application assets

## Browse social artwork

| Category | Images |
| --- | --- |
| [Memes](memes/) | Returning to work, before and after ChatGPT, mouse at a point, programmer at the movies |
| [Travel](travel/) | Heritage India, nature valley |
| [Entertainment](entertainment/) | Music night, movie night |
| [Quote cards](quote-cards/) | Three numbered Daily Practice cards in carousel order |

See the [artwork notices](../../../THIRD-PARTY-LICENSES) for meme sources.

## App resources

- [Branding](branding/README.md) covers Momo logos, README banners, app icons, and splash images.
- [Fonts](fonts/) contains the bundled Inter typefaces.

The [asset registry](../src/constants/optimistic-updates/instagram-assets.ts) maps
API artwork IDs to bundled images. Edit sample post content in the
[Express seed data](../../express/src/features/optimistic-updates/data.ts).
When moving an asset, update its imports, configuration, and attribution.

## Artwork sources

| Files | Source |
| --- | --- |
| `travel/heritage-india.png`, `travel/nature-valley.png`, `entertainment/music-night.png`, `entertainment/movie-night.png` | OpenAI image generation from text prompts. |
| `quote-cards/notes-01.png` | Existing quote card edited with the OpenAI image tool. The supplied quote was retained and a DP monogram replaced the photographic avatar. |
| `quote-cards/notes-02.png`, `quote-cards/notes-03.png` | Existing typography cards with sample copy. The violet DP monogram from `quote-cards/notes-01.png` replaced both ocean-photo avatars. |
| `branding/instagram/instagram-wordmark.svg`, `branding/instagram/instagram-wordmark.png` | Wikimedia Commons SVG and a white PNG made from it. |

[provenance.json](provenance.json) records sources, dimensions, hashes, and
applicable prompts for the seven generated or edited images. The demo uses
fictional account names. A Shutterstock preview served as visual direction only,
with no source image supplied to generation.

The [Restricted Use License](../../../LICENSE) covers first-party artwork
for demo and evaluation use within the licensor's rights. The Instagram name
and wordmark are Meta trademarks. Review brand usage and artwork rights before
release. See [the wordmark source](https://commons.wikimedia.org/wiki/File:Instagram_logo.svg)
and [third-party notices](../../../THIRD-PARTY-LICENSES).

The original `notes-02.png` and `notes-03.png` in commit `b5bd285` contain
the ocean-photo avatars. Their source and rights remain unverified.
See [Momo branding](branding/README.md) for the shared app assets.
