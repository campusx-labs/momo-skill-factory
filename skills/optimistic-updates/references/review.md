# Review the Approved Plan

Agree on mode and expected token cost with the plan. When subagents and model
selection are available, use a fresh read-only reviewer at the most capable
model the user has, from a different model family when available. If model
selection is unavailable, use a fresh reviewer on the same model. If subagents
are unavailable or disallowed, do a separate self-review pass and fill each
checklist line with file:line evidence. Use a second reviewer only by user
request or for a risky change, such as migration or many readers.

Give the reviewer only the approved plan, diff, and checklist. Run at most two
review rounds. Verify findings against the code before fixing them, recheck
affected behavior after repairs, and report out-of-plan findings for separate
approval.

```markdown
Review the approved plan and diff read-only. Cite file:line for each finding.
- [ ] Only approved actions and files changed. No unrelated cleanup.
- [ ] Every affected reader is covered, including first mount while pending.
- [ ] Before confirmation, no access is granted, no acceptance, fulfillment or delivery is claimed, and no irreversible effect is unlocked. Real-ID navigation and dependent writes wait for confirmation.
- [ ] Each affected record has one owner.
- [ ] Success, rejection, unknown outcomes, retry, and overlap have recovery paths.
- [ ] Deviations from the approved plan are listed.

Must fix
<violations with evidence>

Suggestions
<optional improvements within the approved plan>

Out of scope
<findings needing separate approval>
```
