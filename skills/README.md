# Skill catalog

[optimistic-updates](optimistic-updates/SKILL.md) helps assess, implement, and test
optimistic updates in React and React Native. The bundle includes instructions,
references and agent metadata.

**TanStack Query is required for non-Convex API data.** If the affected data uses
another client, the skill requires your approval to migrate it before implementation.

Read the [Restricted Use License](LICENSE) before installing. You can privately
adapt the skill for your own app development. Installers may omit the catalog
license file. See the [installation instructions](../README.md#install-a-skill).

## Packaging and behavior validation

On 2026-12-01, `skills@1.7.4` passed discovery and copy installation on macOS
with Node.js 24.22.2. Isolated local copies for Codex, Claude Code, Cursor, and
GitHub Copilot matched all 6 files, including references and agent metadata,
without demo dependencies.

In each empty test project, `source` was the catalog directory. The cached CLI
ran:

```sh
skills add "$source" --list
skills add "$source" --skill optimistic-updates --agent "$agent" --copy --yes
skills list --agent "$agent"
```

### Behavior

On 2026-12-01, fresh Codex CLI sessions used `gpt-6.2-sol` at low reasoning on
eight scenarios. A separate `gpt-6.2-sol` session at high reasoning graded the
runs blind, with the previous version of the skill graded in the same batch.
Scores are out of 10.

| Scenario | Score |
| --- | --- |
| Rename across list, detail, and header | 9, 9, 9 |
| Single screen | 10 |
| Whole-app assessment | 9, 9 |
| Declined TanStack Query migration | 9 |
| Payment stays non-optimistic | 9 |
| Convex | 9 |
| Expo | 10 |
| Repairing broken optimism | 10 |

Approval, payment, decline, and integrity checks passed in every run, and no
scenario scored lower than the previous version. The fixtures used React 19.3.0,
TanStack Query 5.106.1, Convex 1.51.0, and Expo 58.1.0. Most scenarios ran once. All but the first and third scenarios ran
before the final wording and example fixes.
Automatic skill selection, other agent hosts, and real browser and device
behavior remain untested.

See the [catalog changelog](../CHANGELOG.md).
