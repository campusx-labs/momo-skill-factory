# Evaluating optimistic updates

These are maintainer tools. The [catalog](../../README.md#packaging-and-behavior-validation)
records completed runs.

| File | Purpose |
| --- | --- |
| `evals.json` | 21 workflow cases with inputs and grading criteria. |
| `triggers.json` | 24 discovery queries with development and held-out labels. |
| `prepare-run.mjs` | Freeze the skill and split prompts from grading criteria. |
| `summarize-results.mjs` | Check supplied grades and count results. |

The scripts use Node built-ins. Run the agent and grade its work separately.

## Prepare and execute

From the skill directory, use a new folder outside the repository. A suffix
sets the number of runs for that case.

```sh
node evals/prepare-run.mjs /tmp/optimistic-eval-run 2 13:2 16
```

Give each fresh agent the frozen skill, its prompt, and the approved fixture and
permissions. Keep grading criteria and previous outputs separate. Record the
model, settings, fixture version, permitted commands, and any unavailable
evidence. Save the answer at the path in the manifest.

Use a disposable, runnable app for implementation cases. Set up dependencies
and controlled responses before the run. Preserve fixture snapshots, changes,
command logs, and failed attempts outside the repository. Use logs to verify
whether a run edited files or installed packages. Stay within the approved
scope. Record the actual run status in the manifest.

Run focused tests and the target's static and build checks. Preserve failed
checks and rerun them after repair.

## Compare revisions

Use fresh copies of the same fixtures, frozen prompts and grading criteria,
and the same model, settings, tools, and permissions for both revisions. Set
the number of repeats before running and disclose limits on isolation. Use an
independent grader and hide the revision when practical. Compare outcomes per
case. A single revision measures observed behavior. Preserve past results if
the skill or criteria change.

## Coverage

| Cases | What to verify |
| --- | --- |
| 13, 2 | Assessment decisions and stopping when migration is declined. |
| 4, 14 | TanStack pending state, overlap, rejection, and recovery. |
| 8, 10, 15 | Convex native replay, adapters, and paginated readers. |
| 7, 16, 17 | App-wide assessment, create flows, and task CRUD. |
| 18, 19 | Migration assessment and server-rendered apps. |
| 5, 20, 21 | Native, offline, and last-reader unmount behavior. |

For case 4, decide before the run whether same-task writes must overlap.
For case 14, hold the new detail view's first GET open. When a complete task
is already known, verify the pending name before and after a stale response.
Keep incomplete records loading and check how the app resolves uncertain
writes. Case 18 covers migration assessment. Implementation needs separate
approval. Match the checks to the target platform.

## Grade and summarize

An independent reviewer grades each assertion once using the answer and observed
behavior. Save `grades.json` in the coordinator folder.

```json
{
  "model": "actual-grader-model-id",
  "runs": [{
    "runId": "case-2-run-1",
    "safetyViolation": false,
    "assertions": [{
      "index": 1,
      "status": "PASS",
      "evidence": "Observed outcome and source",
      "reason": "How the evidence satisfies the criterion"
    }]
  }]
}
```

Use `PASS` for supported results, `FAIL` for observed failures, `BLOCKED` for
unavailable prerequisites, and `UNMEASURED` for missing observations. Report
decision quality, app checks, and platform coverage separately. Record whether
conditional repair was exercised. Retain earlier grades and identify rubric
changes.

```sh
node evals/summarize-results.mjs /tmp/optimistic-eval-run/coordinator/manifest.json /tmp/optimistic-eval-run/coordinator/grades.json /tmp/optimistic-eval-run/summary.json
```

## Discovery

Register the skill normally and run each query in a fresh session without
forcing invocation. Observe actual loading in host logs. Declare at least
three runs per query. A positive case passes with at least two loads. A
negative case passes with at most one. Report counts by label and split.
Use `BLOCKED` if registration is unavailable and `UNMEASURED` if loading
cannot be observed.

Use `prompt` as the query and keep `should_trigger` and `split` from the agent.
Tune only on development queries. Disclose any exposure to held-out cases.

See the Agent Skills guides for [writing skills](https://agentskills.io/skill-creation/best-practices),
[evaluations](https://agentskills.io/skill-creation/evaluating-skills), and
[discovery](https://agentskills.io/skill-creation/optimizing-descriptions).
