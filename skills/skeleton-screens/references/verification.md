# Verify and Review

Finish one loading behavior at a time. Cover layout, state, content arrival,
recovery, and accessibility. Group components that share the behavior. Run a
focused behavior check after each change and required repository checks. Fix
failures before expanding. Rerun checks invalidated by any later edit.

Use permitted tests, browser or native tooling, and attributed manual observations
already available. Use a local or development environment where you can control
latency, cache, and failures. Reproduce the defect before the fix when possible.
A fast, successful read can hide it. Keep simulation out of production and avoid
live-data changes or a new test stack just to demonstrate loading.

Choose cases that exercise the changed behavior. For shared components, select
consumers with different constraints. Exercise web, iOS, and Android separately
where the change reaches them.

| Case | What to observe |
| --- | --- |
| Slow initial and fast or cached reads | Whether feedback appears when needed, flashes, or holds back ready content. |
| Layout as content arrives | Section order, layout movement, card and media geometry, wrapping, and interaction responsiveness across relevant widths, orientation, fonts, themes, and RTL. |
| Independently loading sections | Which useful content is interactive as each request completes. |
| Refresh, search, and entity changes | What remains visible during the wait and where late results, timers, and focus go after navigation. |
| Pagination | Where feedback appears and what happens to item keys and scroll position. |
| Media and unsuccessful reads | What replaces the placeholder, what still works, and whether recovery is available. |
| Accessibility and motion | Keyboard and screen-reader behavior during the wait and on completion, including preference changes mid-session. |

## Review

- Trace each changed state to its shared layout owner and check the Core Rules
  for the status node, focus, decorative placeholders, and motion. Use busy
  state where useful. Busy state and loading announcements follow active reads.
  Show placeholders during those reads only where usable content is missing.
  Verify that placeholders, busy state, and loading announcements clear on
  cancellation, pause, disable, empty completion, or failure.
- Verify that approved media handling implements the assessment row. Check that
  a late request or timer cannot change feedback for a newer state. Cancel
  timers and stop animations when loading ends, on navigation, on unmount,
  or when the platform lifecycle deactivates the placeholder.
- Look for duplication and dead code. Check types and the app's conventions.
  Keep unrelated reformatting out of the diff.
- Give each finding a `file:line` and confirm it against the code. Fix only
  findings inside the approved plan. Report the rest as follow-ups. Reread hunks
  changed by fixes. Limit review to two rounds and disclose remaining findings.
  Remove scratch or harness files you created for this work.

Report who reviewed (self-review or the named separate reviewer), findings,
changes, remaining scope, deviations with reasons, and the evidence, platform,
and outcome of each check. Then close with the status label and, if you changed
files, the commit question.
