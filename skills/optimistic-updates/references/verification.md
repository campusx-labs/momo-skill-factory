# Verification and Local Repair

## Plan Before Editing

Use the target app's scripts and workspace/CI configuration. A parent-workspace
script qualifies only if it demonstrably runs the affected app's checks. Read
invoked scripts that may deploy, generate code against a service or target another
package. Resolve working directories and safe dev/test targets.

Record the proof method and exact lint, typecheck, and relevant build/bundle gates
in the approval plan. Use existing authorized tests or runtime tooling. Explicitly
request permission for new test files, fixtures, frameworks, dependencies, or
tooling where needed; invocation does not authorize installing a test stack.
Use repository-required guidance when present; a stricter prohibition must be
resolved or reported, not overridden by this skill.

If a script is missing, inspect documented framework/project alternatives rather
than inventing `npm run build` or hardcoding Bun. A standard supported command
may be appropriate when authorized and compatible with the actual app. Missing
tools or an unavailable target are blockers, not passes. Do not add scripts or
configuration merely to make a gate appear green without approval.

For Expo, distinguish bundling/export checks from native compilation and runtime
proof. For web SSR, select the framework's appropriate build. Do not automatically
run EAS releases, remote build jobs, production deploys, signing, or credentialed
service writes under the label "build check". Check command side effects first.

## Focused Discriminating Check

Before implementing, establish a baseline that can expose the missing/incorrect
behavior. A request completing too quickly can mask absent optimism. Use controlled
latency, rejection, and outcome order in an isolated authorized dev/test target.
Do not introduce latency/failure toggles into production or manipulate live records.

Immediately after a substantive edit, run the cheapest focused behavior check
that could falsify the current hypothesis. If unavailable, run the narrowest
meaningful existing test or static check and retain the runtime blocker. A diff
alone is not enough when an executable check exists. Do not widen scope before
this first check.

If it fails with a local defect, repair that slice and rerun the same check. If
it contradicts the ownership/approach, inspect the nearest controlling boundary
and reassess. Use at most three unsuccessful repairs of the same defect before
reporting a blocker. Do not lower assertions, remove checks, or fix unrelated
failures to manufacture success.

## Behavior Matrix

Select cases that exercise the action's actual readers and recovery policy.

| Case | Observable Evidence |
| --- | --- |
| Pending | Observe the provisional change in each affected existing reader before the authoritative response. Check each view's shape, membership and order. |
| New reader | Mount an affected reader with an absent query key or argument variant. For an API GET, hold the first request open and observe the pending change on any compatible known record, then release a stale response and check again. |
| Success | Canonical fields replace provisional values; no duplicate temporary entity or invalid dependent navigation |
| Committed write, reconciliation failure | A client callback/refetch error after acceptance does not trigger snapshot rollback, claim server rejection, or automatically repeat the write |
| Definitive rejection | Safe state recovery does not erase newer work; input needed to retry is preserved and rejection is handled |
| Unknown server outcome | Transport failure is not falsely reported as authoritative rejection; reconciliation/retry respects server guarantees |
| Overlap | Related writes, out-of-order completion, and rename/delete or create/edit conflicts preserve the chosen policy |
| Lifecycle | Refetch, focus, navigation/unmount, and subscription updates do not erase newer pending work |
| Query shapes | Relevant filters, sort, counts, pages/cursors, IDs, distinct pagination groups, and loaded-empty results remain coherent |

Use available browser automation or native tools when permitted; do not require
Playwright, a specific MCP, a simulator, or a named host tool unconditionally.
When a developer supplies manual runtime evidence, record its scope and provenance
rather than claiming the agent executed it. No runtime access means verification
blocked for claims requiring runtime proof, even when static checks pass.

## Final Gates

After the approved batch, run:

1. The relevant focused behavior checks (including regression evidence where available).
2. The target's required lint/format checks.
3. The target's typecheck.
4. The relevant build/bundle check for the affected configured target(s).

A combined script can cover several gates if its commands and results support
that claim. Check affected shared packages as required by their actual dependents
and repository policy; do not run an unrelated app's build for reassurance.

Record each gate as passed, failed, blocked or not applicable with its reason.
A missing build script alone does not make the build gate inapplicable. Report
pre-existing unrelated failures separately and leave them for separate approval.
A web bundle covers web build only. Use focused runtime checks for behavior.
Apply the [reporting statuses](../SKILL.md#5-report-evidence-and-remaining-scope).

## Review

- Compare the diff with the approved plan and Contract. Check provisional
  claim limits and pending visibility in every affected reader, including new mounts.
- Confirm rejection removes only its own change and unknown outcomes remain
  distinct from rejection. Check canonical identity reconciliation for duplicates.
- Check for a second cache or owner, dead code, duplication and deviations from
  app conventions.
- Confirm findings at the changed lines and fix those in the approved plan.
  Recheck changed hunks and rerun affected focused and static checks. Limit review
  to two rounds and report remaining findings.
