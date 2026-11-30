# Verify the Loading Experience

## Choose Evidence Proportional to the Change

Inspect target-app scripts, repository restrictions, and existing runtime tools.
Identify commands and their working directories before running them. Use existing
tests, browser/native tooling, or attributed manual evidence; do not require a
particular host tool or install a test framework as a side effect.

Use a permitted local/dev environment with controlled latency, cache state, and
failure where available. Avoid production delay switches and live-data changes.
Capture a baseline that exposes the defect: a fast successful request alone can
hide an absent skeleton or a refresh that incorrectly removes useful content.

Use the behavior batches defined in SKILL.md: finish the region's layout, state
mapping, reveal, recovery, and accessibility before its focused verification.
Check the relevant transitions together, not after each placeholder or file edit.
A shared primitive batch needs representative consumers with materially different
constraints. Repair defects before expanding to the next batch.

Run target-required static checks and relevant build or bundle checks at the
repository's required points and before completion when permitted. Avoid repeating
the full suite for each small edit; rerun affected checks when a later change
invalidates their evidence or a failure needs repair. A repository restriction on
new tests or builds is not permission to bypass it; record unavailable evidence
accurately.

## Select Relevant Behavior Cases

| Case | Observable outcome |
| --- | --- |
| Initial slow read | Shell remains available; missing region has a representative placeholder before data arrives |
| Fast/cached read | Useful content appears promptly without unnecessary skeleton flashing or enforced waiting |
| Shared layout and reuse | Source shows one structural layout definition for both states at every level the skeleton draws, including section order; viewport/orientation changes affect both consistently; pages reuse placeholder appearance and motion |
| Reveal | Card/media geometry remains appropriate; content is not clipped merely to match placeholders |
| Independent regions | Useful sections reveal without waiting for unrelated requests; coherent groups remain together |
| Refresh | Existing usable content and focus remain; updating feedback is localized |
| Search/entity changes | Old results are clearly contextualized or replaced; late responses/timers do not show the wrong region |
| Pagination | Existing items, keys, and scroll remain stable; loading is at the correct edge |
| Media | Available text can render; reserved media frame handles load and failure without indefinite shimmer |
| Empty/error/offline | Placeholder ends according to actual state; empty differs from error; recovery is usable |
| Accessibility | Shapes are skipped, status is concise, busy clears, and focus remains useful |
| Reduced motion | Static presentation respects the initial preference and changes during the session |
| Responsive/native layout | Relevant viewport, orientation, long text, font scaling, themes, and RTL remain usable |
| Cleanup/performance | No stale timers, unnecessary mounted trees, unbounded placeholders, or animation after replacement |

Exercise only cases relevant to the changed boundary, while retaining evidence
for all claimed behavior. A shared component change needs representative affected
consumers with materially different constraints. Keep web, iOS, and Android
coverage separate; a web export does not prove native behavior.

## Reporting

Report suitability, implementation status, and verification separately. For each
required check record passed, failed, blocked, or not applicable, with its command
or observed evidence and platform. Attribute user-supplied observations. Missing
runtime tooling blocks runtime claims, not useful code inspection or scoped fixes.
A failed required check prevents fully verified status even when other checks
pass; report unavailable checks separately from executed failures.

For each claim, distinguish observed behavior, measured rendering performance,
user-study evidence, and unmeasured outcomes. Use
[measurement](measurement.md) for comparable baselines, UX outcomes, performance
budgets, and per-run cost; do not infer those results from behavior checks.

For broad work, carry the inventory forward: inspected regions, intentional
non-skeleton decisions, repairs, implemented changes, unresolved conditions, and
unassessed scope. Do not silently reduce an app request to one demonstration.

## Skill Authoring Checks

Validate frontmatter and UI metadata, resolve all local reference links, and run
the repository's required CLI discovery and isolated skill-only installation.
Check that the installed bundle contains its references without depending on
factory/demo files. App builds are not needed for instruction-only changes.

For skill behavior and cost evaluation, follow [the eval protocol](../evals/README.md).
Use fresh disposable inputs/workspaces and observable outcomes; keep expected
answers out of executor inputs. Respect the target repository's testing rules.
Structural validation and package discovery do not demonstrate automatic skill
selection or agent execution quality.
