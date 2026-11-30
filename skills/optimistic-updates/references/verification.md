# Verification and Local Repair

## Plan Before Editing

Use the target scripts, package manager, workspaces, CI and repo rules. Check
working directories, actual targets and side effects. Root commands qualify if
they cover the target. Find compatible supported alternatives to missing scripts.
New tools, tests, fixtures or configuration require approval and must respect
repo restrictions. Use an authorized isolated target. Distinguish Expo export,
native compilation and runtime. Use the framework build for SSR. Remote builds,
releases, deploys, signing and credentialed writes need separate authorization.

## Focused Check and Repair

1. Establish a baseline with controlled latency, rejection or completion order.
   Fast success can hide the defect. Follow the [test boundary](../SKILL.md#contract).
2. After each slice, run the cheapest falsifying check. If unavailable, use a
   narrow test or static check and carry the runtime blocker.
3. Fix local defects and rerun the same check. Reassess ownership/approach when
   contradicted. Stop that defect after three unsuccessful repairs. Preserve
   assertions and checks. Report the evidence and blocker.

Use available browser/native tools as permitted. Specific tools, MCP servers
or simulators depend on the target. Runtime claims require runtime evidence.
Attribute supplied results by platform and source.

## Behavior Matrix

Select relevant cases and cover every required reader and outcome.

| Case | Evidence |
| --- | --- |
| Pending | Visible before response across affected readers. |
| First mount | New key/variant sees pending. Compatible seeds show during loading. |
| Shapes | Preserve membership, order, counts, cursors, groups and loaded-empty cases. |
| Success | Canonical fields/IDs replace previews. Confirm before dependent effects. |
| Reconciliation failure | Preserve confirmed acceptance and repair reads without replay. |
| Rejection | Drop rejected intent with revalidation held. Preserve newer work and retry input. |
| Unknown | Test lost response and safe recovery, including ordered release. |
| Overlap | Exercise out-of-order replies, rename/delete and create/edit as relevant. |
| Lifecycle | Test focus/refetch, navigation, last-observer remount and subscriptions. |
| Durable offline if claimed | Restart and reconnect. Check delivery, deduplication and conflicts. |

## Manual Pending-Reader Script

Follow the [held-read script](verification-examples/pending-readers.md).

## Final Gates

Run focused/regression, target lint/format, typecheck and configured
build/bundle checks. Combined commands count with evidence. Check shared
dependents as required. Report unrelated failures and respect scope.
For Markdown-only skill changes, validate frontmatter, links, applicable
packaging/evals and repo checks. Exports prove bundling on their own platform.
Apply the [report rules](../SKILL.md#6-verify-and-report) to actual evidence.
