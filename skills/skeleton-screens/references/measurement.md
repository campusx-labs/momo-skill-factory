# Measure Effectiveness and Cost

Read when asked to evaluate effectiveness, profile performance, or measure skill
cost. Routine implementation needs the relevant behavior checks, not a new
analytics platform or a full experiment. Use existing authorized instrumentation;
propose missing collection rather than silently adding production tracking.

## Contents

- [Keep four questions separate](#keep-four-questions-separate)
- [Product measurement contract](#product-measurement-contract)
- [Skill execution cost](#skill-execution-cost)
- [Sources and limits](#sources-and-limits)

## Keep Four Questions Separate

| Question | Evidence | Insufficient on its own |
| --- | --- | --- |
| Did the agent choose suitable regions? | Independently labelled region/lifecycle decisions, including negative cases | Number of skeletons added |
| Does the implementation behave correctly? | Rendered transitions, recovery, accessibility, cleanup and affected consumers | Typecheck or bundle success |
| Does the product help users without overhead? | Matched performance samples plus user tasks/experiment | A screenshot or a subjective agent judgment |
| Is skill execution economical? | Recorded tokens, elapsed time, tool operations, retries and verified outcomes | Short instructions or a low call count |

## Product Measurement Contract

Before a comparison, record build/revision, route, platform/device, viewport,
motion preference, network/CPU conditions, cache state, data and media payload,
sample count, variant order, primary outcome, and acceptable regression margins.
Hold these constant between existing feedback and skeleton feedback. Separate
cold loads, cached loads, refresh and pagination; do not average them together.
Randomize or alternate variant order to reduce warm-cache/order bias. Keep failed
and abandoned attempts in the results. Tiny samples support debugging, not a
claim of statistically demonstrated improvement.

Useful local events, all tied to the same load attempt and monotonic clock:

- `load_start`: navigation/interaction initiating the scoped read.
- `feedback_visible`: first committed visible response, shell/status/skeleton.
- `skeleton_visible` / `skeleton_removed`: exposure duration, if shown.
- `primary_content_usable`: real primary content and required controls usable.
- `media_ready`: required images decoded/displayed; separate optional media.
- `load_error`, `load_empty`, `load_cancelled`: terminal outcomes.
- `task_complete` / `abandon`: only with a defined task and observation window.

Define the primary content per experience before measurement. A painted gray
rectangle, API response, or busy=false does not establish content usability.
Client-route marks complement navigation metrics; they are not new page loads.

| Measure | Method and interpretation |
| --- | --- |
| Feedback latency | `feedback_visible - load_start`; check fast responses for flashing |
| Time to usable content | `primary_content_usable - load_start`; skeletons must not hold ready content back |
| Perceived wait / satisfaction | Consistent questions after realistic tasks; counterbalance variants in usability sessions |
| Loading abandonment | Abandoned eligible load attempts / all eligible attempts; distinguish navigation, error and observation censoring |
| Task completion | Completed tasks / assigned tasks within a fixed window; include failures |
| Engagement | Scroll start or interaction can diagnose behavior; more time on page can mean confusion, not benefit |
| Web overhead | LCP, INP, CLS where valid, plus component commit/long-task traces, DOM nodes, animation and transfer cost |
| Native overhead | Release-build JS/UI frame timing, dropped frames, memory and animation lifecycle on representative devices |

Use the product's existing performance budgets. If none exist, propose margins
before measuring; do not invent universal CPU, node-count, or dollar limits.
Compare per-scenario distributions and sample counts. Web field targets commonly
use p75 LCP <=2.5s, INP <=200ms and CLS <=0.1; these are whole-page targets, not a
skeleton-specific pass or a substitute for before/after deltas. INP requires real
interactions. FCP may improve merely because placeholders painted earlier.
Measure reveal geometry as well as CLS: shifts shortly after input can be excluded
from CLS. Development timings and native bundle exports are not release profiling.

Test a static variant if animation overhead or motion comfort is in doubt. Prefer
simple shapes, bounded visible items and shared efficient animation. Inspect
cleanup after replacement, navigation/backgrounding and failure. A composited
animation or native driver alone does not prove acceptable frame time or battery
usage. Cached images should retain normal production caching; a demo with forced
image reloads is not representative production performance evidence.

For an A/B experiment, use stable randomized user/session assignment, identical
fetch/cache behavior and an a priori sample-size plan based on baseline rate and
minimum meaningful effect. Report uncertainty and segment relevant platforms and
network conditions. Do not claim perceived-speed uplift from automated timing
alone, or repeat a published percentage as an application's measured benefit.

## Skill Execution Cost

Keep skill execution cost separate from app runtime overhead. Capture per attempt:
skill/fixture hashes, executor model/settings, scope, wall time, input/cached-input/
output tokens, tool operations by type, repeated failed operations, repair passes,
and final quality status. Include retries and delegated work. Count underlying
operations inside a batched wrapper, not just the wrapper invocation. Classify an
avoidable call from its trace and missing purpose, not from its count alone.

For metered API use with dated, verified USD-per-million-token rates:

`model USD = ((input - cachedInput) * inputRate + cachedInput * cachedRate + output * outputRate) / 1_000_000`

Use the provider's token accounting; do not count reasoning tokens again when
already included in output. Add known tool/provider charges separately. Sum all
attempts, including failures. Keep grading/benchmark infrastructure costs separate
from executor costs and include both when reporting total evaluation spend.
Subscription quota percentages are not per-task dollar costs. If usage or rates
are unavailable, report unmeasured fields, not a fabricated estimate or zero.

Compare old/revised skills on identical fixtures and host/model settings. Report
quality first, then latency, tool operations and cost. Calculate cost per verified
success as total cost of all selected attempts / successful attempts, only with
complete accounting and at least one success. Report coverage beside this ratio;
an assessment success is not an implemented-and-verified success.

Prefer stable decision rules, existing primitives, selective context, and local
deterministic validation. Do not replace required runtime checks with cheaper
word matching. Budget exhaustion leaves unfinished coverage visible. A prompt can
encourage efficient behavior; enforcing a spend ceiling needs host-side metering.

## Sources and Limits

- [Clay: effectiveness](https://clay.global/blog/skeleton-screen): UX outcomes and perceived wait; numerical uplift is not a guarantee.
- [Web Vitals](https://web.dev/articles/vitals): web field metrics and thresholds.
- [React Native performance](https://reactnative.dev/docs/performance): JS/UI frames and release profiling.
- [OpenAI evaluation practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices): task-specific comparisons and calibrated grading.
- [OpenAI latency guidance](https://developers.openai.com/api/docs/guides/latency-optimization): fewer requests/tokens and deterministic work where appropriate.
- [OpenAI cost guidance](https://developers.openai.com/api/docs/guides/cost-optimization): measure quality alongside cost.

These inform the protocol; they do not establish this skill's effectiveness.
