# Verification and Local Repair

## Plan Before Editing

Inspect affected apps' scripts, workspace, CI, and repo rules. Name each check's
working directory and safe target. Use root scripts only when they invoke the
app's check. Inspect side effects before commands that cross package or service
boundaries. Use the framework's local build for SSR and Expo and distinguish
Expo export from native build or runtime. Releases, remote builds, deploys,
signing, and credentialed writes need separate authorization.

Use existing authorized tests and tooling. Get approval for new tests, fixtures,
dependencies, or scripts when required by the repo. If a script is absent, use
a supported authorized alternative or report the blocker. Preserve repo rules.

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

Check relevant reader and recovery claims. In-memory caches provide no offline
durability guarantee.

| Case | Observable Evidence |
| --- | --- |
| Pending | The provisional change is visible before the authoritative response, not only after a successful write |
| Existing readers | Every affected list/detail/header/selector/count updates under its own membership/order semantics |
| New reader | Mount or navigate to an affected reader while pending, including a previously absent query key/argument variant |
| Success | Canonical fields replace provisional values; no duplicate temporary entity or invalid dependent navigation |
| Committed write, reconciliation failure | A client callback/refetch error after acceptance does not trigger snapshot rollback, claim server rejection, or automatically repeat the write |
| Definitive rejection | Safe state recovery does not erase newer work; input needed to retry is preserved and rejection is handled |
| Unknown server outcome | Transport failure is not falsely reported as authoritative rejection; reconciliation/retry respects server guarantees |
| Overlap | Related writes, out-of-order completion, and rename/delete or create/edit conflicts preserve the chosen policy |
| Lifecycle | Refetch, focus, navigation/unmount, and subscription updates do not erase newer pending work |
| Query shapes | Relevant filters, sort, counts, pages/cursors, IDs, distinct pagination groups, and loaded-empty results remain coherent |

Use authorized runtime tools. Attribute supplied runtime evidence and its scope.
Missing runtime access blocks claims requiring runtime proof.

## Final Gates

After the approved batch, run:

1. The relevant focused behavior checks (including regression evidence where available).
2. The target's required lint/format checks.
3. The target's typecheck.
4. The relevant build/bundle check for the affected configured target(s).

A combined script can cover several gates if its commands and results support
that claim. Check affected shared packages as required by their actual dependents
and repository policy; do not run an unrelated app's build for reassurance.

Record each gate as passed, failed, blocked, or not applicable with its reason.
If the app lacks a build script, check supported alternatives.
Review the final diff and untracked files after checks. Remove artifacts your
checks generated. Check for stale imports or invalidations when a read path changes.

Report pre-existing unrelated failures separately; do not fix them without
authorization. A required failing or blocked gate prevents "fully verified".
Use IMPLEMENTED, VERIFICATION FAILED when any required executed check fails;
list unavailable/unexecuted gates separately. Use IMPLEMENTED, VERIFICATION
BLOCKED only when no required executed check failed but required evidence is
unavailable, forbidden, or not yet executed.
Finish with action status, commands and working directories, actual platform
coverage, remaining scope, and blockers. A web bundle is not iOS/Android build
or behavioral evidence, and passing lint/typecheck/build is not proof of optimism.
