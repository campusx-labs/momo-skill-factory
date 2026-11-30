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
| Removed | `optimistic-updates` | Remove maintainer evaluation files from skill installs. |
| Added | `optimistic-updates` | Add progressively loaded TanStack and Convex examples for favorite toggles and pending rename readers. |
| Changed | `optimistic-updates` | Require explicit plan approval before edits and give one verdict per action. Source evidence can support a RECOMMEND verdict before implementation checks. Keep payment and purchase completion server-confirmed. |
| Fixed | `optimistic-updates` | Drop rejected TanStack previews during refetch, preserve count queries, and reconcile cached rename readers. |
| Changed | `optimistic-updates` | Route assessment and implementation references separately and review each implemented slice against its approved scope. |
| Added | `optimistic-updates` | Add the `optimistic-updates` skill for React and React Native. Install it independently of the demo. |
| Added | `optimistic-updates` | The skill uses existing Convex data and requires TanStack Query for other API data. Migration from another client requires approval before implementation. |
| Added | License | The [Restricted Use License](LICENSE) permits skill use and private adaptation for app development. You may share credited screenshots or recordings to explain the demo. Redistributing the skill or demo files requires written permission. |

See the [validation record](skills/README.md#packaging-and-behavior-validation)
and [release policy](MAINTAINING.md#catalog-changes-and-releases).
