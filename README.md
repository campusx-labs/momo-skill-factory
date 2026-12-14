<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="apps/expo/assets/branding/momo-skill-factory-banner-dark.png">
    <img alt="Momo Skill Factory: Give your agent the skills to build for web, iOS, and Android." src="apps/expo/assets/branding/momo-skill-factory-banner-light.png" width="100%">
  </picture>
  <p>
    Coding-agent skills for React and React Native apps, including Expo.
    Each skill installs on its own.
  </p>
</div>

<br>

| I want to… | Go to |
| --- | --- |
| Use a skill in my own project | [Install a skill](#install-a-skill). You don't need to clone this repository. |
| See what a skill's results look like | [Try the demo](#try-the-demo) |
| Contribute to this repository | [Contribute](#contribute), then follow the [contributing guide](CONTRIBUTING.md) step by step. |

---

## Install a skill

**You don't need to clone this repository.** Run the install command from the
project where you want to use the skill. The installer copies only that skill's
files into your project. The demo apps and their dependencies are not installed.

You need Node.js 22.20+ and Git. Read the [catalog license](skills/LICENSE)
first. The installer may omit that file when it copies a skill.

| Skill | Use it to | Before you install | Install command |
| --- | --- | --- | --- |
| [optimistic-updates](skills/optimistic-updates/SKILL.md) | Assess, implement, and test optimistic updates in React and React Native, including Expo. | Non-Convex API data must use TanStack Query. If it uses another client, the skill proposes a migration and stops if you decline. Existing Convex data stays on Convex. | `npx skills@1.7.4 add campusx-labs/momo-skill-factory --skill optimistic-updates --agent codex --copy` |
| [skeleton-screens](skills/skeleton-screens/SKILL.md) | Assess missing or broken loading placeholders in React and React Native, including Expo. Implement and verify approved changes. | No setup needed. The skill works with your existing data client and UI kit. | `npx skills@1.7.4 add campusx-labs/momo-skill-factory --skill skeleton-screens --agent codex --copy` |
| [haptics-feedback](skills/haptics-feedback/SKILL.md) | Plan, add, or review standard UI haptics in Expo and on the web. | Specify the interaction and target platforms. Ask for a plan if you want to review it before edits. | `npx skills@1.7.4 add campusx-labs/momo-skill-factory --skill haptics-feedback --agent codex --copy` |

Each skill needs your approval before making changes. For `haptics-feedback`, a
direct request to implement supplies that approval.

The install commands use `--agent codex`. Replace `codex` with the value for
your agent:

| Agent | `--agent` value |
| --- | --- |
| Codex | `codex` |
| Claude Code | `claude-code` |
| Cursor | `cursor` |
| GitHub Copilot | `github-copilot` |

On Windows, use `npx.cmd` if PowerShell blocks `npx`. To install from a local
checkout, replace `campusx-labs/momo-skill-factory` with the path to that
checkout.

---

## Try the demo

The demos are optional and run without installing a skill.

| Demo | Skill | What it shows |
| --- | --- | --- |
| Optimistic Updates | [optimistic-updates](skills/optimistic-updates/SKILL.md) | Instagram-style post likes in two modes: **Before** waits for the server, and **After** updates immediately and rolls back if the server rejects the change. |
| Skeleton Screens | [skeleton-screens](skills/skeleton-screens/SKILL.md) | A fictional video feed with **Before** spinners and **After** skeletons. Thumbnails, the feed, and video details each load on their own. On web, you can switch between three UI setups. |
| Haptics Feedback | [haptics-feedback](skills/haptics-feedback/SKILL.md) | A simulated ride with haptic cues for selection, pickup placement, driver assignment, and arrival. **Before** and **After** compare the same ride with haptics off and on. |

### 1. Set up

You need Node.js **24.22.2** and Bun **1.4.4**.

```sh
git clone https://github.com/campusx-labs/momo-skill-factory.git
cd momo-skill-factory
bun install --frozen-lockfile
cp apps/express/.env.example apps/express/.env
```

### 2. Start the API and the web app

```sh
bun run backend
```

The API listens on `127.0.0.1:8080`. In a second terminal, run:

```sh
bun run web
```

Open [localhost:3000](http://localhost:3000). Use `localhost`, not
`127.0.0.1`: the API's default origin check accepts `http://localhost:3000`
and rejects `http://127.0.0.1:3000`. If you already have an
`apps/express/.env`, make sure it sets `PORT=8080` and
`CORS_ORIGINS=http://localhost:3000`.

### 3. Try the demos

**Optimistic Updates**

1. In **Before**, like a post. The heart and count update after the server
   confirms.
2. Open **Settings** (the profile picture in the navigation bar on narrow
   screens). Switch to **After** and turn on **Reject next like**.
3. Close settings and like a post again. The heart and count update
   immediately, then roll back when the server rejects the change.
4. You'll see a **Like undone** notice with a **Retry** action.

**Skeleton Screens**

1. Open **Skeleton Screens** from the drawer or visit [the demo route](http://localhost:3000/skeleton-screens).
2. Choose **You** to open loading settings. Pick **Before** or **After**,
   set the feed speed and image scenario, then select **Replay first load**.
3. Try **Show more** and open a video to see its description and comments load
   independently. **Application setup** switches between Uniwind and React
   Native. The web app also offers React + CSS.

**Haptics Feedback**

1. Open **Haptics Feedback** from the drawer or visit [the demo route](http://localhost:3000/haptics-feedback).
2. Change ride options, then choose **Pickup** and drag the pin to an entrance
   or use the entrance buttons. Confirm the pickup and request a ride to see
   the driver get assigned, approach, and arrive.
3. Open ride settings to switch between **Before** and **After** or choose
   **Replay ride**. Use a supported iOS or Android phone to feel the cues. The
   web demo runs without haptics.

### Run on iOS or Android

Use `bun run ios` or `bun run android` with an Expo SDK 58-compatible client.
See the [backend guide](apps/express/README.md#run-locally) for simulator,
emulator, and physical device setup. The API is for trusted development
environments.

---

## Contribute

Bug fixes, skill improvements, new skills, and demo changes are welcome. The
[contributing guide](CONTRIBUTING.md) walks you through it step by step:
open an issue, create a branch, make the change, run the checks, and open a
pull request.

Useful references while you work:

- [Skill catalog](skills/README.md)
- [Expo assets](apps/expo/assets/README.md)
- [Express backend](apps/express/README.md)
- [Shared API types](packages/contracts/src)
- [Changelog](CHANGELOG.md)

To report a vulnerability, follow [SECURITY.md](SECURITY.md) instead of opening
a public issue.

---

## License and permitted use

This is a source-available project. Mohini Chauhan licenses it under the
custom [Restricted Use License](LICENSE).
CampusX is the project affiliation. You may use and privately adapt the skills
to build and sell your own apps. You may run the demos locally for evaluation
or demonstration and share screenshots or recordings to explain them. Credit
Momo Skill Factory and Mohini Chauhan and respect third-party rights.
Redistributing the skills or demo files, or using a demo in a product,
requires separate written permission.

See [THIRD-PARTY-LICENSES](THIRD-PARTY-LICENSES) for upstream terms, artwork sources,
and open rights review items.
