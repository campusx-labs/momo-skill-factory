# Changelog

Changes that affect people who install the skills, newest first. Each release
has its own section. New changes go in **Unreleased** until the next release.

| Type | Meaning |
| --- | --- |
| Added | A new skill or capability |
| Changed | Different behavior in an existing skill |
| Fixed | A bug fix |
| Removed | A skill or capability that was taken out |
| Security | A fix for a vulnerability |

## Unreleased

| Type | Affects | Change |
| --- | --- | --- |
| Added | `optimistic-updates` | Add the `optimistic-updates` skill for React and React Native, installable without the demo. It keeps existing Convex data on Convex and requires TanStack Query for other API data. Migrating from another client needs your approval first. |
| Added | `skeleton-screens` | Add the `skeleton-screens` skill for React and React Native, installable without the demos. It reuses content layouts, the existing data client and UI kit, and covers every in-scope route and action in app assessments. It loads references as needed and asks for edit approval even for imperative requests. The skill prefers an independent review of the full diff, reports observed verification and missing evidence, and asks before committing. |
| Added | `haptics-feedback` | Add the `haptics-feedback` skill to plan, implement, and audit standard UI haptics, with guidance for web and Expo. |
| Added | License | The [Restricted Use License](LICENSE) permits skill use and private adaptation for app development. You may share credited screenshots or recordings to explain the demo. Redistributing the skill or demo files requires written permission. |
| Changed | `optimistic-updates` | Simplify reference loading, add a shared-reader TanStack rename example and diff review, and remove bundled evaluations. |

See the [release policy](MAINTAINING.md#catalog-changes-and-releases).
