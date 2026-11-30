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
| Fixed | `skeleton-screens` | Cover every in-scope route and action in app assessments, review the full diff after implementation, report missing runtime evidence, and ask before committing. |
| Added | `optimistic-updates` | Add the `optimistic-updates` skill for React and React Native, installable without the demo. It keeps existing Convex data on Convex and requires TanStack Query for other API data. Migrating from another client needs your approval first. |
| Added | `skeleton-screens` | Add the `skeleton-screens` skill for React and React Native, installable without the demos. It assesses, implements, repairs, and verifies skeleton loading that reuses the real content's layout. It works with your existing data client and UI kit, loads references as needed, and asks for approval before editing. |
| Added | License | The [Restricted Use License](LICENSE) permits skill use and private adaptation for app development. You may share credited screenshots or recordings to explain the demo. Redistributing the skill or demo files requires written permission. |

See the [release policy](MAINTAINING.md#catalog-changes-and-releases).
