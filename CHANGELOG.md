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
| Added | `optimistic-updates` | Add the `optimistic-updates` skill for React and React Native. Install it independently of the demo. |
| Added | `optimistic-updates` | The skill uses existing Convex data and requires TanStack Query for other API data. Migration from another client requires approval before implementation. |
| Changed | `optimistic-updates` | Separate action suitability from existing optimism, setup, and proof. Add copyable approval, review, and verification workflows with a platform handoff. |
| Fixed | `optimistic-updates` | Stop actions that depend on declined migration while continuing independently approved work. Add worked examples for newly mounted readers, overlapping writes, and canonical identity handling in TanStack Query and Convex. |
| Added | License | The [Restricted Use License](LICENSE) permits skill use and private adaptation for app development. You may share credited screenshots or recordings to explain the demo. Redistributing the skill or demo files requires written permission. |

See the [validation record](skills/README.md#packaging-and-behavior-validation)
and [release policy](MAINTAINING.md#catalog-changes-and-releases).
