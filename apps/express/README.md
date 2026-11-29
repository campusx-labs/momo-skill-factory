# Demo backend

Express on Bun serves the sample feed and like updates. Before and After use
separate demo instances. Bookmarks, comments, reposts, and drafts stay in the app.

## Run locally

Copy [.env.example](.env.example) to `apps/express/.env`. From the repository
root, run `bun run backend` for watch mode or `bun run backend:start` to start
without a watcher.

The API listens on `127.0.0.1:8080`. Set `CORS_ORIGINS=http://localhost:3000`
and open the desktop web app at `http://localhost:3000`. Feed allocation uses
`crypto.randomUUID()`, which requires a secure context. Browsers on other devices
would need an HTTPS origin and an HTTPS API endpoint.

Keep the API on loopback for the iOS Simulator and Android Emulator. From the
repository root, start Expo with the API address for your platform.

| Platform | Command |
| --- | --- |
| iOS Simulator | `EXPO_PUBLIC_API_URL=http://localhost:8080 bun run ios` |
| Android Emulator | `EXPO_PUBLIC_API_URL=http://10.0.2.2:8080 bun run android` |

For a physical device, set `HOST=0.0.0.0` in `apps/express/.env` and restart
the API. This exposes the development API on the LAN. Set `EXPO_PUBLIC_API_URL`
in `apps/expo/.env` to your computer's network address, such as
`http://192.168.1.10:8080`, and use the same trusted network for both devices.

## API

| Endpoint | Purpose |
| --- | --- |
| `GET /health` | Check that the server is running. |
| `POST /api/instagram/instances` | Create or resume an instance with a client-generated `instanceId` (UUID v4). |
| `GET /api/instagram/instances/:id` | Read posts and artwork choices. |
| `PATCH /api/instagram/instances/:id/likes` | Update a post's liked state. |
| `POST /api/instagram/instances/:id/reset` | Replace an idle instance with a new `instanceId`. |

A like update takes `postId`, `liked`, `expectedRevision`, `operationId`,
`delayMs`, and `reject`. An uncertain write can be retried with the same
operation ID and payload. A stale revision returns `revision_conflict`.
Creation and reset retries reuse the original allocation ID. An expired instance
returns `instance_expired`. A reset invalidates the old instance URL.

Edit the sample feed in [data.ts](src/features/optimistic-updates/data.ts).
Both apps use [the shared API types](../../packages/contracts/src/optimistic-updates.ts).
Artwork IDs map to files in the [Expo asset registry](../expo/src/constants/optimistic-updates/instagram-assets.ts).

## Limits

Instances expire after an hour of inactivity or an API restart. The API caps
live instances at 64 overall and 8 per IP address. It allows 120 requests per
minute per IP, 64 in-flight requests overall, and 8 per IP. Each instance allows
one write at a time and retains up to 40 write results and 40 allocation IDs.
Request bodies are limited to 16 KiB after decompression. Simulated delays
are capped at five seconds.

The API uses the direct connection address for quotas. A reverse proxy can
cause clients to share a quota. Review deployment controls before internet
hosting. Transport limits live in [index.ts](src/index.ts). Shutdown drains
accepted requests for up to 10 seconds before closing stalled connections.
