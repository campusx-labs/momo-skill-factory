# Check the Loading Experience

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
| Layout as content arrives | The layout owner in source, section order, card and media geometry as placeholders disappear, and wrapping across relevant widths, orientation, fonts, themes, and RTL. |
| Independently loading sections | Which useful content is interactive as each request completes. |
| Refresh, search, and entity changes | What remains visible during the wait and where late results, timers, and focus go after navigation. |
| Pagination | Where feedback appears and what happens to item keys and scroll position. |
| Media and unsuccessful reads | What replaces the placeholder, what still works, and whether recovery is available. |
| Accessibility and motion | Keyboard and screen-reader behavior during the wait and on completion, including preference changes mid-session. |
| Cleanup | Whether timers, duplicate trees, or animations outlive the wait. |
