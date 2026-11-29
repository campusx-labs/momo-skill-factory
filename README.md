# Momo Skill Factory

<img alt="Momo Skill Factory" src="apps/expo/assets/branding/momo-with-glasses-transparent.png" width="112">

Coding-agent skills with an optional demo. The first skill,
[optimistic-updates](skills/optimistic-updates/SKILL.md), helps assess, implement,
and test optimistic updates in React and React Native.

**TanStack Query is required for non-Convex API data.** If the affected data uses
another client, the skill proposes a migration to TanStack Query and stops if you
decline. Existing Convex data stays on Convex. The skill asks for approval before
making changes. Installing the skill copies only its files.

## Install a skill

Run from the project where you want to use the skill. You need Node.js 22.20+
and Git. Read the [catalog license](skills/LICENSE) first. The installer may
omit that file when it copies a skill.

```sh
npx skills@1.7.4 add campusx-labs/momo-skill-factory --skill optimistic-updates --agent codex --copy
```

To install from a local checkout, replace `campusx-labs/momo-skill-factory` with
the path to that checkout. Choose `codex`, `claude-code`, `cursor`, or
`github-copilot` with `--agent`. On Windows, use `npx.cmd` if PowerShell blocks
`npx`.

See the [validation record](skills/README.md#packaging-and-behavior-validation).

## Run the demo

The demo runs without installing the skill. Use Node.js **24.22.2** and Bun
**1.4.4**. For a fresh checkout, run from the repository root.

```sh
bun install --frozen-lockfile
cp apps/express/.env.example apps/express/.env
bun run backend
```

In a second terminal, run `bun run web` and open [localhost:3000](http://localhost:3000).
The default API origin check accepts `http://localhost:3000` and rejects
`http://127.0.0.1:3000`. The API itself listens on `127.0.0.1:8080`. For an
existing setup, set `PORT=8080` and `CORS_ORIGINS=http://localhost:3000` in
`apps/express/.env`.

### Try it

Like a post in **Before** and watch the heart and count update after the server
confirms. Open demo settings, switch to **After**, and turn on **Reject next like**.
Close settings and like a post again. The heart and count update immediately,
then roll back when the server rejects the change.
You’ll see a **Like undone** notice with a **Retry** action.

Use `bun run ios` or `bun run android` with an Expo SDK 58-compatible client.
See the [backend guide](apps/express/README.md#run-locally) for simulator, emulator,
and physical device setup.
The API is for trusted development environments.

## Development

- [Skills and evaluation results](skills/README.md)
- [Expo assets](apps/expo/assets/README.md)
- [Express backend](apps/express/README.md)
- [Shared API types](packages/contracts/src/optimistic-updates.ts)

Run `bun run check` and `bun run typecheck` before submitting changes. For
dependency changes, also run `bun run check:deps`. See [CONTRIBUTING.md](CONTRIBUTING.md)
for CI and release checks, [CHANGELOG.md](CHANGELOG.md) for catalog changes, and
[SECURITY.md](SECURITY.md) for reporting a vulnerability.

## License and permitted use

This is a source-available project. Mohini Chauhan licenses it under the
custom [Restricted Use License](LICENSE).
CampusX is the project affiliation. You may use and privately adapt the skills
to build and sell your own apps. You may run the demo locally for evaluation
or demonstration and share screenshots or recordings to explain it. Credit
Momo Skill Factory and Mohini Chauhan and respect third-party rights.
Redistributing the skills or demo files, or using the demo in a product,
requires separate written permission.

See [THIRD-PARTY-LICENSES](THIRD-PARTY-LICENSES) for upstream terms, artwork sources,
and open rights review items.
