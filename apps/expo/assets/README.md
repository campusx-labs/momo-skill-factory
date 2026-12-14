# Application assets

## Browse demo artwork

| Category | Images |
| --- | --- |
| [Memes](memes/) | Returning to work, before and after ChatGPT, mouse at a point, programmer at the movies |
| [Travel](travel/) | Heritage India, nature valley, Kashmir shikara |
| [Entertainment](entertainment/) | Music night, movie night |
| [Quote cards](quote-cards/) | Three numbered Daily Practice cards in carousel order |
| [Video thumbnails](video-thumbnails/) | GTA VI cover, $1M in 30 days, five levels of Claude, iPhone 18 Pro, glass cabin, Bombay street food |
| [Shorts](shorts/) | Three memes padded to 9:16 for portrait cards |
| [Channel avatars](channel-avatars/) | Eight fictional channel emblems |
| [Rides](rides/) | Auto rickshaw, white sedan, and white SUV cutouts |

See the [artwork notices](../../../THIRD-PARTY-LICENSES) for meme sources.

## App resources

- [Branding](branding/README.md) covers Momo logos, README banners, app icons, and splash images.
- [Fonts](fonts/) contains the bundled Inter typefaces.

The [Optimistic Updates registry](../src/constants/optimistic-updates/artwork.ts) maps
API artwork IDs to bundled images. Edit sample post content in the
[Express seed data](../../express/src/features/optimistic-updates/data.ts).
The [Skeleton Screens registry](../src/constants/skeleton-screens/artwork.ts)
maps video artwork and channel avatar IDs to bundled images. Lettered thumbnails
lead the feed; travel and entertainment images fill later pages, and Shorts mix
those images with padded memes. Edit its
fictional catalog in [the Express seed data](../../express/src/features/skeleton-screens/data.ts).
The [Haptics Feedback registry](../src/constants/haptics-feedback/artwork.ts)
maps ride options to the bundled vehicles. Its map uses locally drawn SVG
streets, buildings, parks, and labels.
When moving an asset, update its imports, configuration, and attribution.

## Artwork sources

| Files | Source |
| --- | --- |
| `travel/heritage-india.png`, `travel/nature-valley.png`, `entertainment/music-night.png`, `entertainment/movie-night.png` | OpenAI image generation from text prompts. |
| `quote-cards/notes-01.png` | Existing quote card edited with the OpenAI image tool. The supplied quote was retained and a DP monogram replaced the photographic avatar. |
| `quote-cards/notes-02.png`, `quote-cards/notes-03.png` | Existing typography cards with sample copy. The violet DP monogram from `quote-cards/notes-01.png` replaced both ocean-photo avatars. |
| `video-thumbnails/*.jpg` except `gta-vi-cover.jpg` and `iphone-18-pro.jpg`, `travel/kashmir-shikara.jpg`, `channel-avatars/*.jpg` | OpenAI image generation from text prompts, then cropped and resized. |
| `video-thumbnails/gta-vi-cover.jpg` | User-supplied copy of Rockstar Games' Grand Theft Auto VI cover art, cropped to 16:9 without the publisher watermark. Not licensed. |
| `video-thumbnails/iphone-18-pro.jpg` | User-supplied phone product render, cropped to 16:9. Source and rights unverified. |
| `shorts/*.jpg` | The matching `memes/` images scaled and padded with black. |
| `rides/auto.png`, `rides/sedan.png`, `rides/suv.png` | Built-in OpenAI ImageGen, 14 November 2026. The prompts describe a green-and-yellow three-wheeler, white four-door sedan, and white six-seat SUV. User-supplied examples served as visual direction. Each original 1254 × 1254 PNG retains its alpha channel. See the exact prompts in [provenance.json](provenance.json). |
| `branding/instagram/instagram-wordmark.svg`, `branding/instagram/instagram-wordmark.png` | Wikimedia Commons SVG and a white PNG made from it. |

Skeleton Screens JPEGs were encoded at quality 85 with macOS `sips`. Channel
avatars were resized to 144 × 144 pixels. Thumbnails and Shorts retain their
dimensions.

[provenance.json](provenance.json) records sources, dimensions, hashes, and
applicable prompts for twenty-eight generated, edited, or supplied images. The demo uses
fictional account and channel names. A Shutterstock preview served as visual direction only,
with no source image supplied to generation.

The [Restricted Use License](../../../LICENSE) covers first-party artwork
for demo and evaluation use within the licensor's rights. The Instagram name
and wordmark are Meta trademarks. Skeleton Screens video titles name
third-party products and services; the GTA VI and iPhone thumbnails are supplied
third-party images. Review brand usage
and artwork rights before release. See [the wordmark source](https://commons.wikimedia.org/wiki/File:Instagram_logo.svg)
and [third-party notices](../../../THIRD-PARTY-LICENSES).

The original `notes-02.png` and `notes-03.png` in commit `b5bd285` contain
the ocean-photo avatars. Their source and rights remain unverified.
See [Momo branding](branding/README.md) for the shared app assets.
