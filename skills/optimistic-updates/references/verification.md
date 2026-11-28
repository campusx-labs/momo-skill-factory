# Verification and Local Repair

## Plan Before Editing

Identify the executable application and affected packages, then inspect their own
`package.json` scripts, workspace configuration, CI, and governing instructions.
Read the invoked script when it may deploy, generate code against a service, or
target another package. Resolve command working directories and safe dev/test
targets. Do not use factory/root scripts as a substitute for an app's checks
unless they demonstrably invoke the relevant checks for that app.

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

Select relevant cases for the action; do not require unrelated cases for every
change. Required all-reader and recovery claims must have evidence.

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

Record each gate as passed, failed, blocked, or not applicable with its reason.
For application code, absence of a build script does not alone make build validation
not applicable. For Markdown-only skill authoring, app builds are not applicable:
validate frontmatter/resources, plugin packaging, and available skill evaluations
instead, plus applicable repository lint/typechecks.

Report pre-existing unrelated failures separately; do not fix them without
authorization. A required failing or blocked gate prevents "fully verified".
Use IMPLEMENTED, VERIFICATION FAILED when any required executed check fails;
list unavailable/unexecuted gates separately. Use IMPLEMENTED, VERIFICATION
BLOCKED only when no required executed check failed but required evidence is
unavailable, forbidden, or not yet executed.
Finish with action status, commands and working directories, actual platform
coverage, remaining scope, and blockers. A web bundle is not iOS/Android build
or behavioral evidence, and passing lint/typecheck/build is not proof of optimism.