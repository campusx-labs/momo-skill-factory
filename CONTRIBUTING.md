# Contributing

Thanks for helping improve Momo Skill Factory. This guide covers what you can
contribute and how to get a change merged, step by step.

| I want to… | Start here |
| --- | --- |
| Report a bug | [Open a bug report](https://github.com/campusx-labs/momo-skill-factory/issues/new?template=bug_report.yml) |
| Suggest a feature, demo, or new skill | [Open a feature request](https://github.com/campusx-labs/momo-skill-factory/issues/new?template=feature_request.yml) |
| Fix a bug, improve a skill, or update the docs | [Contribute step by step](#contribute-step-by-step) |
| Report a vulnerability | [SECURITY.md](SECURITY.md). Don't open a public issue. |

---

## Before you start

Read these before you contribute:

- [License](LICENSE)
- [Security policy](SECURITY.md)

---

## About this repository

This repository is a monorepo with two parts: **skills** that you install into
a coding agent, and **demo apps** that show what each skill builds.

- [Bun](https://bun.sh) workspaces manage the packages, with one lockfile at the root.
- [TypeScript](https://www.typescriptlang.org) is used throughout.
- The demo app uses [Expo](https://expo.dev) and [Expo Router](https://docs.expo.dev/router/introduction/)
  to run on web, iOS, and Android from one codebase.
- Styling uses [Uniwind](https://uniwind.dev) (Tailwind CSS for React Native)
  and [HeroUI](https://heroui.com) components on web.
- [TanStack Query](https://tanstack.com/query) handles server data in the demo.
- The demo API runs [Express](https://expressjs.com) on Bun.
- [Biome](https://biomejs.dev) formats and lints the code.
- [GitHub Actions](https://docs.github.com/actions) runs the checks on every pull request.

### Structure

```text
apps/
├── expo/         Demo app for web, iOS, and Android
└── express/      Demo API
packages/
└── contracts/    API types shared by both apps
skills/
└── <skill-name>/ One folder per skill
```

| Path | What it contains |
| --- | --- |
| `skills/<skill-name>/` | A skill's instructions, references, and evaluations. Each skill installs on its own. |
| `apps/expo/` | The demo app. Code is grouped by demo, such as `components/optimistic-updates/`. |
| `apps/express/` | The demo API. Each demo has a folder under `src/features/`. |
| `packages/contracts/` | Request and response types shared by the app and the API. |

---

## What you can contribute

**Welcome:**

- Bug fixes in a skill, the demo apps, or the repository tooling.
- Improvements to an existing skill's instructions, references, or evaluations.
- New skills for React and React Native apps. Open a feature request first so
  the scope can be agreed.
- Demo changes that show a skill's results more clearly.
- Documentation fixes and clarifications.

**Please don't:**

- Combine unrelated changes in one pull request.
- Add a new app, framework, or test framework without agreeing on it in an issue first.
- Add placeholder code, scripts, or skills that don't do anything yet.
- Add deployment or hosting setup. The demo is meant to run locally.
- Package the skills as plugins, marketplace listings, or prompt collections.
- Include secrets, credentials, personal data, or code from private projects.
- Submit code, images, fonts, or other material that you don't have the right to share.

---

## Contribute step by step

### 1. Find or open an issue

Search [open and closed issues](https://github.com/campusx-labs/momo-skill-factory/issues?q=is%3Aissue)
first. For anything larger than a typo, open an issue before you start so the
scope can be agreed.

### 2. Get the code

You need Git, Node.js **24.22.2**, and Bun **1.4.4**. Fork the repository on
GitHub, then clone your fork:

```sh
git clone https://github.com/<your-github-alias>/momo-skill-factory.git
cd momo-skill-factory
git remote add upstream https://github.com/campusx-labs/momo-skill-factory.git
bun install --frozen-lockfile
```

`upstream` points at this repository so you can start each branch from the
latest `main`. `bun install` also sets up a pre-commit hook that formats your
staged files.

### 3. Create a focused branch

Create one branch per change, starting from the latest `main`:

```text
<type>/<your-github-alias>/<short-description>
```

| Type | Use it for | Example |
| --- | --- | --- |
| `feature` | A new skill, demo, or capability | `feature/octocat/keyboard-avoidance-skill` |
| `bugfix` | A bug fix | `bugfix/octocat/tooltip-dismissal` |
| `hotfix` | An urgent fix for something broken on `main` | `hotfix/octocat/broken-install-command` |
| `chore` | Documentation, dependencies, tooling, or CI | `chore/octocat/update-expo` |

The types follow [Conventional Branch](https://conventionalbranch.org).
`feat` and `fix` are accepted as short forms of `feature` and `bugfix`.

- Use lowercase letters, numbers, and hyphens. Don't use spaces, underscores,
  or capital letters.
- Keep the description short and specific. Add the issue number if there is
  one, such as `bugfix/octocat/issue-42-tooltip-dismissal`.

Create the branch yourself:

```sh
git fetch upstream
git switch -c bugfix/<your-github-alias>/<short-description> upstream/main
```

Or ask your coding agent to do it:

```text
Fetch the latest main from the upstream remote and create a new branch from it.
Name it <type>/<your-github-alias>/<short-description> using the branch naming
rules in CONTRIBUTING.md, based on this change: <describe the change>.
```

Don't commit to `main`. The pre-commit hook blocks it.

### 4. Make your change

Keep the branch to the one problem described in your issue. If you change a
skill or the demo apps, also read [Changing a skill](#changing-a-skill) or
[Changing the demo apps](#changing-the-demo-apps).

### 5. Run the checks

| Command | When to run it |
| --- | --- |
| `bun run check` | Every change. Run `bun run check:fix` to fix formatting. |
| `bun run typecheck` | Changes under `apps/` or `packages/`. |
| `bun run check:deps` | When you add, remove, or update a dependency. |
| [Run the demo](README.md#try-the-demo) | Changes to how the demo looks or behaves. |

Keep a note of what you ran and anything you couldn't check. You'll need it
for the pull request description.

### 6. Commit

Write commit messages as `type(scope): summary`, following
[Conventional Commits](https://www.conventionalcommits.org). For example,
`fix(expo): dismiss web tooltips on pointer interaction`. The scope is optional.

Common types are `feat`, `fix`, `docs`, `refactor`, `chore`, `build`, and `ci`.

### 7. Open a pull request against `main`

Push your branch and open a pull request with `main` as the base branch. The
description opens with the [pull request template](.github/pull_request_template.md).
Fill it in using either option:

| Option | How |
| --- | --- |
| **Write it yourself** | Complete each section of the template, and delete sections that don't apply. |
| **Ask your coding agent** | Ask it to draft the description from the template, then review the draft before you submit. |

To ask an agent, you can use a prompt like this:

```text
Write a pull request description for my branch using
.github/pull_request_template.md. Base it on the commits and diff against main
and the checks I ran: <list them>. Leave out sections that don't apply, and
don't claim any check passed unless I listed it.
```

Either way, the description should cover:

- The problem and the related issue.
- What changed.
- Whether an agent helped, and what you checked yourself.
- The checks you ran and their results, including anything you couldn't check.

Open the pull request as a draft while you're still working, then mark it
**Ready for review**. The full set of checks runs once it's ready.

### 8. Get it reviewed

A maintainer reviews every pull request, and the checks must pass before it's
merged. Push follow-up commits to the same branch to address feedback.

Reviewers look at:

- Whether the change works, and doesn't break existing users of a skill.
- Evidence that matches the size of the change, such as check results,
  screenshots, or recordings.
- Accessibility, for changes to the demo's interface.
- Where any copied code or assets came from.

---

## Changing a skill

Each skill lives in its own folder:

| Path | Contents |
| --- | --- |
| `skills/<skill-name>/SKILL.md` | The instructions the agent follows. |
| `skills/<skill-name>/references/` | Detailed guides the skill reads when it needs them. |
| `skills/<skill-name>/agents/openai.yaml` | Display details for agents that support them. |
| `skills/<skill-name>/evals/` | Test cases for checking the skill's behavior. |

- Keep every skill self-contained. It must work when installed on its own,
  without the demo apps or this repository's dependencies.
- Keep the skill's existing checkpoints. For example, a skill that assesses a
  project and asks for approval before editing code must keep doing so.
- Add a row to the `Unreleased` table in [CHANGELOG.md](CHANGELOG.md)
  describing what changes for people who use the skill.
- Check that the skill still installs on its own. In an empty folder, run the
  commands below. Replace the `source` path with your checkout's `skills/`
  folder, and `codex` with any `--agent` value from the [README](README.md#install-a-skill).

  ```sh
  source=/absolute/path/to/momo-skill-factory/skills
  agent=codex
  npx --yes skills@1.7.4 add "$source" --list
  npx --yes skills@1.7.4 add "$source" --skill <skill-name> --agent "$agent" --copy --yes
  npx --yes skills@1.7.4 list --agent "$agent"
  ```

  The installed copy lands in `.claude/skills/<skill-name>/` for Claude Code and
  `.agents/skills/<skill-name>/` for the others. Compare it with
  `skills/<skill-name>/` using `diff -r`. Cursor's listing says "not linked",
  which is expected. The commands need access to the npm registry.
- If you change how the skill behaves, run its evaluations in a fresh agent
  session. See the [optimistic-updates evaluation guide](skills/optimistic-updates/evals/README.md)
  for an example. A successful install doesn't show that the skill behaves correctly.
- Report the checks you ran and their results in the *Validation and evidence*
  and *Skill or agent integration evaluation* sections of your pull request description.

**Adding a new skill:** use the same folder layout, add a row to the skill table
in the [README](README.md#install-a-skill), and describe the skill in
[skills/README.md](skills/README.md).

---

## Changing the demo apps

Put code beside the demo it belongs to:

| What | Where |
| --- | --- |
| Screens, components, hooks, and constants | `apps/expo/src/`, in the demo's folder, such as `components/optimistic-updates/` |
| Pages | `apps/expo/src/app/`. Keep these files short and import the screen. |
| Navigation drawer entries | `apps/expo/src/constants/demo-registry.ts` |
| Images | `apps/expo/assets/<demo-name>/`, with a note on where each one came from |
| API routes and sample data | `apps/express/src/features/<demo-name>/` |
| Shared request and response types | `packages/contracts/src/<demo-name>.ts` |

- Add a dependency to the app that uses it, from that app's folder. Commit the
  updated `package.json` and the root `bun.lock` together.
- The apps must not import each other's code. Share types through `packages/contracts/`.
- If you add a dependency, image, or font, list it in
  [THIRD-PARTY-LICENSES](THIRD-PARTY-LICENSES) with its source.

---

## Need help?

Ask in the issue for your change, or open a new issue. Maintainers can find
release and repository-settings guidance in [MAINTAINING.md](MAINTAINING.md).
