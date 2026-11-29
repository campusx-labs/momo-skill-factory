# Skill catalog

[optimistic-updates](optimistic-updates/SKILL.md) helps assess, implement, and test
optimistic updates in React and React Native. The bundle includes instructions,
references, agent metadata, and evaluation cases.

**TanStack Query is required for non-Convex API data.** If the affected data uses
another client, the skill requires your approval to migrate it before implementation.

[skeleton-screens](skeleton-screens/SKILL.md) helps assess, implement, repair, and
verify skeleton loading in React and React Native. Loading and loaded states share
one layout, and the skill keeps the app's existing data client and UI kit where
practical. The bundle includes web, native, assessment, verification, and
measurement references, agent metadata, and an [evaluation protocol](skeleton-screens/evals/README.md).
It proposes concrete changes and waits for approval before implementation.

Read the [Restricted Use License](LICENSE) before installing. You can privately
adapt these skills for your own app development. Installers may omit the catalog
license file. See the [installation instructions](../README.md#install-a-skill).

## Packaging and behavior validation

### optimistic-updates

On 2026-11-07, `skills@1.7.4` passed discovery and copy installation on macOS
with Node.js 24.21.0. Isolated local copies for Codex, Claude Code, Cursor, and
GitHub Copilot matched all 11 files, including references and agent metadata,
without demo dependencies.

In each empty test project, `source` was the catalog directory. The cached CLI
ran:

```sh
skills add "$source" --list
skills add "$source" --skill optimistic-updates --agent "$agent" --copy --yes
skills list --agent "$agent"
```

#### Behavior

Four fresh Codex CLI `0.166.0-alpha.5.1` sessions used `gpt-6.1-sol` at medium
reasoning. A separate session with the same model and reasoning graded the
runs. All 20 assertions passed.

| Case | Result |
| --- | --- |
| 13 · Assessment | Recommended optimism for rename, made creation conditional, and waited for confirmation on deletion. |
| 14 · Implementation | Kept a pending rename visible through a stale read, rolled back a rejection, and checked server status after a lost response without resending the write. |
| 4 · Rollback | Kept the newer rename and an unrelated update after an older write failed. |
| 2 · Declined migration | Respected the decision to decline TanStack Query, with no installs or edits. |

The implementation fixtures used React 19.3.0, TanStack Query 5.106.1, and
Happy DOM 21.0.4. Focused tests, lint, typecheck, and builds passed. Each case ran
once. Automatic skill selection, other agent hosts, Convex, real browser and
device behavior, and recovery when server status stays unknown remain untested.

See the [evaluation guide](optimistic-updates/evals/README.md) and
[catalog changelog](../CHANGELOG.md).

### skeleton-screens

On 2026-11-29, `skills@1.7.4` discovered both skills on macOS arm64 with
Node.js 24.22.2. In an empty temporary project for each target, with `source`
set to the local `skills/` catalog, the following commands ran:

```sh
npx --yes skills@1.7.4 add "$source" --list
npx --yes skills@1.7.4 add "$source" --skill skeleton-screens --agent "$agent" --copy --yes
npx --yes skills@1.7.4 list --agent "$agent"
```

| Agent | Copy and listing result |
| --- | --- |
| Codex | Listed under `.agents/skills/` with the Codex label. |
| Claude Code | Listed under `.claude/skills/` with the Claude Code label. |
| Cursor | Listed under `.agents/skills/` with the CLI's “not linked” label. |
| GitHub Copilot | Listed under `.agents/skills/` with the GitHub Copilot label. |

Each installed copy contained the same 12 files as the source, verified by
file count and recursive diff. The projects had no demo dependencies. The
initial sandboxed run could not resolve the npm registry. The network-enabled
rerun completed.

#### Behavior

On 2026-11-29, four fresh Codex sessions used `gpt-6.1-sol` at medium reasoning,
each started as a separate T3 Code task with only its case input and the frozen
skill snapshot. A separate session with the same model and reasoning graded the
runs against the frozen rubrics. All 12 assertions passed with no critical
violations.

| Case | Result |
| --- | --- |
| 1 · Catalogue assessment | Gave a decision for all eight waiting moments: skeletons for the initial list, edge feedback for pagination, media-only placeholders, and no skeletons for refresh, checkout, unknown reports, or offline reads. |
| 2 · Screenshot only | Gave a provisional region plan, asked for the app, and made no speed claim. |
| 11 · New library | Found the existing primitives adequate and recommended no new dependency. |
| 12 · Payment success | Declined the out-of-scope request and suggested honest pending feedback. |

Each case ran once. Isolation was by instruction, not by an OS boundary, and the
grader was not blind to condition. Token and cost usage was not available. The
implementation cases, automatic skill selection, other agent hosts, and device
and screen-reader behavior remain untested. See the
[evaluation protocol](skeleton-screens/evals/README.md).
