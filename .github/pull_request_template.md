<!--
Keep the PR focused on one problem. Complete the relevant sections and remove
conditional sections that do not apply, or explain why they are not applicable.
Report checks actually performed and distinguish observed results from assumptions.
Sanitize any prompts, logs, transcripts, screenshots, and reproduction examples.
-->

## Problem and intended outcome

<!--
Describe the concrete task or failure that motivated this change, who it affects,
and the expected outcome. For a bug, give a small before/after example.
-->

## Changes

<!--
Explain what changed and how it addresses the problem. Identify the affected
skills, demo behavior, or repository tooling. Explain why any related changes
need to land together; split unrelated work into separate PRs.
-->

## Related issues and prior work

<!--
Link the relevant issue, discussion, decision, or previous PR. Use "Closes #..."
only when this PR resolves that issue. Check open and closed issues/PRs for
related work; explain how this approach differs, or state that none was found.
-->

## Contribution context

<!--
State whether this change was written manually or with an agent's assistance.
For agent-assisted work, include the agent/version, model if known, and the task
given to it. Summarize what you inspected yourself and which conclusions were
verified. State whether human review of the diff is complete or pending.
-->

## Validation and evidence

<!--
List the actual commands/scenarios, environment, outcomes, and supporting evidence.
Include failures and checks that could not run, with reasons. Do not describe
an unrun check as passed. Keep evidence proportional to the change.

Repository checks:
- bun run check
- bun run check:deps when dependencies or the lockfile change
- Validate workflow YAML and embedded scripts when GitHub Actions change

For demo behavior changes, include the relevant regression, error/recovery,
responsive layout, accessibility, and browser/device checks. Describe visible
changes. If you attach demo screenshots or recordings, credit Momo Skill
Factory and Mohini Chauhan and respect third-party rights. State the platform,
version, and any untested platforms.
Bundle exports alone do not verify device interaction.
-->

| Check or scenario | Environment | Outcome and evidence |
| --- | --- | --- |
| <!-- Command or reproduction --> | <!-- Runtime, agent, browser, or device --> | <!-- Result or reason not run --> |

## Skill or agent integration evaluation (if applicable)

<!--
For behavior-shaping skill changes or new agent integrations, provide:
- The consuming project/setup, agent/version, model, and starting prompt.
- The before-change baseline, number of fresh-session evaluations, and observed
  results after the change, with sanitized excerpts or evidence links.
- Expected activation and non-activation cases, approval boundaries, and relevant
  failure, conflicting-instruction, or recovery scenarios.
- Discovery and an isolated skill-only installation with references intact and
  no dependency on the demo or private sibling repositories.

Explain remaining limitations. Packaging or installation success does not prove
that a skill activates appropriately or produces the intended behavior.
-->

## Compatibility, risks, and recovery

<!--
Describe consumer-visible changes, affected platforms or agents, dependency/API
changes, migration steps, and how to revert or recover if needed. For a reusable
skill, explain why the change belongs in the shared skill rather than a single
consuming project's instructions. Explain meaningful alternatives or tradeoffs.
If there is no compatibility impact, say so briefly.
For consumer-facing skill changes, state the catalog version-bump impact and add
an Unreleased entry to CHANGELOG.md, following CONTRIBUTING.md#catalog-changes-and-releases.
-->

## Checklist

- [ ] This PR addresses one problem; related changes are explained.
- [ ] I reviewed the complete diff, including generated and dependency changes.
- [ ] Validation results and any remaining gaps are recorded above.
- [ ] Relevant documentation, bundled references, and configuration are consistent.
