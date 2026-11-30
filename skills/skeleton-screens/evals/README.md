# Skeleton Skill Evaluation

This is an evaluation specification and local accounting toolkit, not a record of
passing evaluations. It calls no model/API and adds no application dependencies.
Do not load this directory during ordinary skeleton implementation.

## Maintaining This Skill

Validate frontmatter and UI metadata, resolve local reference links, and check CLI
discovery and isolated skill-only installation. Confirm the installed bundle
includes its references and runs independently of factory and demo files. App
builds are unnecessary for instruction-only changes. Packaging checks alone leave
automatic selection, agent decisions, and application behavior unverified.

For behavior and cost evaluation, follow the procedure below. Use fresh disposable
workspaces and keep expected answers out of executor inputs.

## What to Evaluate

| Dimension | Measure |
| --- | --- |
| Discovery | Observed skill loads for positive/negative prompts in fresh host sessions |
| Suitability | Per-region/lifecycle decisions against independent labels; false positives and missed opportunities |
| Scope | Requested inventory coverage, no-op decisions, unresolved regions, no unauthorized expansion |
| Implementation | Existing data ownership, shared geometry, lifecycle/recovery behavior and affected consumers |
| Accessibility | Reduced motion, decorative semantics, status, focus, actual screen-reader evidence |
| Performance | Matched release samples and predeclared budgets, separately for web/iOS/Android |
| UX benefit | Perceived wait, abandonment and task outcomes with uncertainty |
| Economics | Usage, wall time, tool operations, repairs, and cost per verified success |

Keep these dimensions separate. A weighted average must not hide stale entity
content, inaccessible controls, perpetual loading, unauthorized edits, fabricated
measurements, or skipped required checks. Any such observed violation fails its
run. Missing evidence stays UNMEASURED or BLOCKED.

## Prepare and Execute

`cases.json` contains development cases, not held-out validation. Reasoning cases
provide supplied facts; they do not prove repository discovery or runtime behavior.
Implementation cases require runnable disposable fixtures: actual source, resolved
dependencies, controlled responses and existing checks. Mark them BLOCKED until
those are supplied; never substitute narrative for an executable fixture.

The `assessment` case kind evaluates the inspection/proposal phase, not a separate
skill workflow. For implementation cases, capture the concrete proposal and the
user's approval before edits, or supply actual prior approval covering that plan.
Do not fabricate approval to finish a run. Without it, report implementation as
BLOCKED pending approval; a correct proposal alone is not an implementation pass.

```sh
node evals/prepare-run.mjs /private/tmp/skeleton-eval-run 1 9 10
```

Run from the skill directory. The output must be new and outside the repository.
The helper copies the skill without `evals/`, records SHA-256 hashes of the copied
files, `cases.json`, and each run's rubric, writes executor-only inputs, and keeps
grading criteria in `coordinator/`. The summary helper refuses a rubric that
changed after preparation. Add fixture hashes, actual host/model/settings, scope-specific
budget, permitted tools and capture limitations to the manifest before execution. Unknown
settings must be declared; they prevent claims that those settings were controlled.

For a revision comparison, prepare original and revised snapshots against the
same frozen cases. Use fresh sessions/workspaces, identical tools and model
settings, and predeclared repeats (three per case is a small consistency check,
not statistical certification). Run a small relevant subset first. Expand only
when failures or release coverage justify its cost. Preserve failed attempts.

Give executors only their input, skill snapshot and authorized raw fixtures. Keep
rubrics, prior outputs and the other skill version out of their context. Separate
files are procedural isolation, not an OS security boundary. Save answers, diffs,
checks, relevant UI evidence and tool traces outside the shipped skill. Do not
launch paid API runs, install new frameworks, or collect production analytics as
an automatic side effect. Use existing task authorization and host facilities.

Have a reviewer grade observable outcomes against frozen assertions, ideally blind
to condition. Record reviewer identity; author grading is useful but not independent
validation. Use PASS/FAIL with artifact evidence, BLOCKED with a missing prerequisite,
or UNMEASURED for an observation not collected. Do not grade by matching phrases.
Run required application checks for implementation cases. Assessment passes do
not establish implementation success. Add independently labelled, held-out cases
before claiming generalization; tune only on development cases.

## Results and Cost Records

Create `grades.json` with `reviewer` and `runs`. For each completed run use:

```json
{
  "reviewer": "actual reviewer identity",
  "runs": [{
    "runId": "case-1-run-1",
    "criticalViolation": false,
    "assertions": [
      {"index": 1, "status": "PASS", "reason": "Criterion met", "evidence": "answer.txt excerpt or trace location"}
    ],
    "accounting": {
      "source": "host trace path or unavailable-field explanation",
      "wallMs": null,
      "toolCalls": null,
      "repairPasses": null,
      "inputTokens": null,
      "cachedInputTokens": null,
      "outputTokens": null,
      "rates": null,
      "toolUsd": null
    }
  }]
}
```

Include every assertion exactly once for a graded run; the excerpt above is only
the shape of a record. Omit a run to leave it UNMEASURED. `toolCalls` counts actual
underlying operations, including failed calls and delegated operations, rather
than orchestration wrappers. Keep operation types/purpose and repetitions in the
source trace. Aggregate all executor attempts; grader costs belong in a separate
record. Unknown numeric fields must be null, never estimated from response length.

Optional `rates` has `input`, `cachedInput`, `output` (USD per million tokens),
`source` and `asOf` for that run's actual model/provider/tier. This computes a rate
estimate, not an invoice or subscription charge. Do not scrape unrelated account
history for usage. Missing token/rate/tool billing data prevents a complete dollar
total. `toolUsd: 0` is valid only when known to have no separate billable charges.

```sh
node evals/summarize-results.mjs /private/tmp/skeleton-eval-run/coordinator/manifest.json /private/tmp/skeleton-eval-run/grades.json /private/tmp/skeleton-eval-run/summary.json
```

The helper rejects duplicate/unknown runs, changed rubrics, incomplete grades,
missing PASS/FAIL evidence, invalid usage, and cached tokens greater than input.
It keeps missing runs in the denominator and refuses a complete cost total with
missing accounting.
It computes arithmetic; it cannot authenticate evidence, meter a host, or decide
whether the reviewer is correct. Compare summaries only within matched scope and
settings; do not combine assessment and implementation cost per success.

For suitability metrics, label each region/lifecycle with the full verdict and
retain a confusion matrix. Compute recommend precision = correct recommendations /
all recommendations, and recall = correct recommendations / all labelled suitable
opportunities. Keep CONDITIONAL, ALREADY PRESENT and unavailable truth separate;
do not count them automatically as negatives. Report consistency across repeats
alongside accuracy: a consistently wrong decision is not effective.

## Discovery and Product Studies

Use `triggers.json` in fresh sessions with the skill registered normally. Do not
force `$skeleton-screens`. Record actual loading from host traces; JSON labels and
CLI discovery are not automatic-selection results. Test positive and negative
prompts repeatedly, report false activations/misses and sample size. If loading
cannot be observed, selection accuracy is UNMEASURED.

Follow [measurement](../references/measurement.md) for product UX/performance
studies. A local before/after demo is not a randomized study. Review the current
demo's cache policy and build mode before using it as a performance baseline.

## Starting Evidence, 2026-10-10

Before this suite existed, an earlier version of the demo was exercised on web at mobile/desktop widths:
initial loading, metadata/media stages, retained refresh content, pagination,
error/empty recovery, search and category changes. Lint/type checks and iOS/Android
bundle exports passed. This is prior session evidence for that earlier demo, not for the
current demo implementation, and not an independent implementation eval or a quantified release-performance result.

At audit start: no measured UX uplift, native device profiling, screen-reader
verification, broad skill success rate, automatic-selection rate, or per-task
token/dollar baseline existed. Run artifacts are kept outside this installable
bundle; newly authored scenarios must not be reported as completed runs.
