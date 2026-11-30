# Demo backend

A small Express server, run with Bun, that supplies data to the two demos.

| Demo | What the server provides | What stays in the app |
| --- | --- | --- |
| Optimistic Updates | Instagram-style posts and their likes | Bookmarks, comments, reposts, and drafts |
| Skeleton Screens | A fictional video catalog with adjustable loading speed and errors | Thumbnail images, which are bundled with the app |

The server is for local development only. Data lives in memory and is lost
when the server restarts.

| I want to… | Go to |
| --- | --- |
| Start the server | [Run locally](#run-locally) |
| Change a port or allowed origin | [Settings](#settings) |
| See what each endpoint does | [API](#api) |
| Change the sample posts or videos | [Edit the sample data](#edit-the-sample-data) |
| Know what the server refuses | [Limits](#limits) |

---

## Run locally

From the repository root:

```sh
cp apps/express/.env.example apps/express/.env
bun run backend
```

`bun run backend` restarts the server when you edit a file. Use
`bun run backend:start` to run it without restarting.

The server listens on `127.0.0.1:8080`. Start the app in a second terminal for
your platform:

| Platform | Command |
| --- | --- |
| Web | `bun run web`, then open [localhost:3000](http://localhost:3000) |
| iOS Simulator | `EXPO_PUBLIC_API_URL=http://localhost:8080 bun run ios` |
| Android Emulator | `EXPO_PUBLIC_API_URL=http://10.0.2.2:8080 bun run android` |

### Physical devices

A phone can't reach `127.0.0.1` on your computer. To test on one:

1. Set `HOST=0.0.0.0` in `apps/express/.env` and restart the server. Anyone on
   your network can now reach it, so use a network you trust.
2. Set `EXPO_PUBLIC_API_URL` in `apps/expo/.env` to your computer's network
   address, such as `http://192.168.1.10:8080`.

The web demo can't run from another device over plain HTTP. It creates IDs with
`crypto.randomUUID()`, which browsers allow only on `localhost` or HTTPS.

---

## Settings

Set these in `apps/express/.env`. The [example file](.env.example) has working
values for local development.

| Variable | Default | What it does |
| --- | --- | --- |
| `CORS_ORIGINS` | None, required | Web addresses allowed to call the server, separated by commas. The web app needs `http://localhost:3000`. |
| `PORT` | `8080` | Port the server listens on. |
| `HOST` | `127.0.0.1` | Network address to listen on. Only this computer can connect by default. |
| `NODE_ENV` | `development` | `development`, `test`, or `production`. `production` turns on stricter HTTPS headers. |

The server stops at startup if a value is invalid.

---

## API

Request and response types are shared with the app through
[`@momo/contracts`](../../packages/contracts/src). `GET /health` reports whether
the server is running.

### Optimistic Updates

The demo shows two feeds side by side: **Before** and **After**. Each feed gets
its own copy of the posts, called an instance, so a like in one feed doesn't
change the other.

| Endpoint | What it does |
| --- | --- |
| `POST /api/instagram/instances` | Creates a feed, or returns it again if it already exists. The app sends a new random ID (UUID v4). |
| `GET /api/instagram/instances/:id` | Returns the feed's posts and artwork choices. |
| `PATCH /api/instagram/instances/:id/likes` | Likes or unlikes a post. |
| `POST /api/instagram/instances/:id/reset` | Replaces the feed with a fresh copy under a new ID. The old ID stops working. |

A like request sends:

| Field | Meaning |
| --- | --- |
| `postId` | The post to change. |
| `liked` | `true` to like, `false` to unlike. |
| `expectedRevision` | The post version the app last saw. If the post has changed since, the server answers `revision_conflict` and the app reloads it. |
| `operationId` | An ID for this change. Sending the same ID and fields again is safe, which lets the app retry when it doesn't know whether a request succeeded. |
| `delayMs` | How long the server waits before answering, up to 5000 ms. |
| `reject` | `true` makes the server refuse the change, to show the like being undone. |

A feed that has expired, or whose server has restarted, answers
`instance_expired`. The app then creates a new one.

### Skeleton Screens

| Endpoint | What it returns |
| --- | --- |
| `GET /api/youtube/videos` | One page of up to six videos. |
| `GET /api/youtube/videos/shorts` | Shorts. |
| `GET /api/youtube/videos/channels` | Subscribed channels. |
| `GET /api/youtube/videos/channels/:id` | The channel that published video `:id`. |
| `GET /api/youtube/videos/details/:id` | A video's description. |
| `GET /api/youtube/videos/comments/:id` | A video's comments. |

Every video endpoint accepts these settings, which the app's loading settings
control:

| Parameter | Values | Effect |
| --- | --- | --- |
| `latency` | `0`, `1200`, `3000` | Milliseconds the server waits before answering. |
| `images` | `fast`, `slow`, `mixed`, `failure` | How long each thumbnail takes to load, or whether one fails. The server sends this timing; the app applies it. |
| `outcome` | `success`, `error`, `empty` | Whether the request works, fails, or returns nothing. |

The video list also accepts filters: `category`, `search`, `page` (`0` to `3`),
`subscriptions` (`true` to show only subscribed channels), and `channel`.

---

## Edit the sample data

| Demo | Sample data | Images |
| --- | --- | --- |
| Optimistic Updates | [Posts](src/features/optimistic-updates/data.ts) | Each `artworkId` must match an image in the [app's asset registry](../expo/src/constants/optimistic-updates/instagram-assets.ts). |
| Skeleton Screens | [Videos](src/features/skeleton-screens/data.ts) | Each artwork and avatar ID must match an image in the [app's artwork registry](../expo/src/constants/skeleton-screens/artwork.ts). |

If you change the data's shape, update the [shared API types](../../packages/contracts/src)
too, then run `bun run typecheck` from the repository root.

---

## Limits

The server has no login, so it limits how much anyone can use.

**Optimistic Updates**

- A feed expires after an hour without use, or when the server restarts.
- At most 64 feeds exist at once, and 8 per IP address. Each browser tab uses
  two, one for Before and one for After.
- Each IP address can make 120 requests a minute and have 8 in progress at
  once. The server handles 64 at once overall.
- Each feed handles one like change at a time and remembers its last 40
  changes for retries.
- Request bodies can be up to 16 KiB.

**Skeleton Screens**

- The server handles up to 100 video requests at once.
- Server delays are capped at 3 seconds. The app adds up to 4 more seconds
  for thumbnails.

**Before hosting it on the internet**

IP limits use the address that connects directly to the server. Behind a
reverse proxy, every visitor shares one limit. Review hosting and abuse
controls first. Network timeouts are set in [index.ts](src/index.ts). When the
server stops, it gives requests already in progress up to 10 seconds to finish.
