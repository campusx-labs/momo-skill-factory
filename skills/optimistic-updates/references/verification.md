# Verification and Local Repair

## Plan Before Editing

Use the target's own scripts, package manager, workspace configuration, CI and
governing instructions. Resolve command working directories and inspect scripts
that might deploy, reach a service, generate code, or test another package.
Use root commands only when they cover the actual target. If a script is absent,
look for an authorized, compatible framework/project command. Adding scripts,
configuration, fixtures, test files or tooling needs approval and must respect
repository restrictions.

Choose an authorized isolated dev/test target, an existing proof method and
exact lint, typecheck, and build/bundle gates. For Expo, distinguish export,
native compilation and runtime. For SSR, choose the framework build. Treat
remote builds, EAS releases, deploys, signing, and credentialed service writes
as separate actions requiring authorization.

## Focused Check and Repair

1. Establish a baseline that exposes the defect using controlled latency,
   rejection or completion order. Fast success can mask absent optimism. Apply
   the [Contract](../SKILL.md#contract) to test controls.
2. After each substantive slice, run the cheapest behavior check that could
   falsify it. If unavailable, use the narrowest meaningful existing test or
   static check and carry forward the runtime blocker.
3. Fix local defects and rerun the same check before expanding. If the result
   contradicts ownership or the approach, reassess the controlling boundary.
   Stop after three unsuccessful repairs of the same defect. Report the
   evidence and blocker. Do not weaken assertions or omit checks to claim success.

Use available browser or native tools when permitted. Do not require a
specific tool, MCP server, or simulator unless the target check requires it.
A supplied manual result needs platform and source attribution. Runtime claims
need runtime evidence.

## Behavior Matrix

Select relevant cases. Collect evidence for every required reader and recovery
claim.

| Case | Observable evidence |
| --- | --- |
| Pending | Shared provisional state appears before the response. |
| Existing readers | Every affected reader preserves membership, order, shape, and counts. |
| New reader | First mount or navigation sees pending state, including an absent key/argument variant. |
| Success | Canonical fields and IDs replace the preview; only confirmed IDs drive effects. |
| Accepted write, reconciliation failure | Recover the failed client read/callback, preserving confirmed acceptance and avoiding a repeated write. |
| Definitive rejection | Remove the rejected intent even if a revalidation GET is held. Preserve newer work, input and safe retry. |
| Unknown server outcome | Distinguish it from rejection and reconcile/retry under the server contract. |
| Overlap | Check related writes, out-of-order completion, rename/delete and create/edit as relevant. |
| Lifecycle | Check focus/refetch, navigation, last-reader unmount/remount and subscriptions. |
| Query shapes | Exercise relevant filters, order, counts, cursors, distinct pagination groups and loaded-empty results. |
| Durable offline, if claimed | Restart and reconnect on the target, then verify delivery, deduplication and conflict handling. |

## Manual Pending-Reader Script

Use when an affected reader can first mount while a write is pending.

Adapt the action, affected views and response controls to a disposable target.
Use existing authorized controls or an approved [development transport](tanstack.md#development-only-response-control).

| Step | Expected result |
| --- | --- |
| 1. Open a list with a complete task named “Old”, leaving its detail key unvisited. Hold the rename request and submit “New”. | The list and other mounted readers show “New” before confirmation. |
| 2. Open detail as a second reader. Hold its first GET unresolved. | Detail immediately shows “New” from the compatible record. In a separate incomplete-record case, missing required fields stay loading. |
| 3. Release the first GET with “Old” while the write is still held. | Detail and list still show “New”. |
| 4. Reject the write definitively and hold the revalidation GET. Check both readers before releasing it. | Both readers remove the rejected name and show the authoritative name while the GET is still held. Newer/unrelated work stays intact and the failed input is available for retry. |
| 5. Repeat and release a successful response with a normalized name. | Both readers show the canonical name after settlement. |

## Final Gates

Run the focused/regression checks, required target lint/format and typecheck,
and build/bundle for affected configured targets. One command can cover
multiple gates when its output supports the claim. Check shared packages as
required by actual dependents and repository policy. Report pre-existing
unrelated failures separately and keep their repairs outside the approved scope.

A missing build script calls for checking supported alternatives. For
Markdown-only skill changes, validate frontmatter, resources, applicable
packaging and evaluations, and repository checks in place of app builds.
An export is bundle evidence for its named platform. It does not substitute for
native compilation or rendered behavior. Apply the [report statuses and
handoff](../SKILL.md#6-verify-and-report) to the actual evidence.
