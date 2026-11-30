# Measure Product Outcomes

Use existing authorized instrumentation. If a measure needs new collection,
propose it before adding production tracking. Measure the current experience
before edits when possible.

Match the route, build conditions, platform/device, viewport, motion preference,
network/CPU, cache state, and data/media payload. Compare cold loads, cached loads,
refresh, and pagination separately. Set the outcome, sample count, and acceptable
regression margin first, using the product's budgets. Alternate or randomize
variant order and include failed and abandoned attempts. Report sample counts,
distributions, and uncertainty. Small samples help debug regressions.

Use one monotonic clock per attempt. Define what makes primary content and its
controls usable. Record the interaction, first visible feedback, placeholder
appearance and removal if shown, usable content, media readiness, and empty, error,
or cancelled outcomes. Distinguish required media from optional media. A skeleton
paint, API response, or client-side navigation mark measures a different event
from primary content becoming usable.

| Question | Evidence |
| --- | --- |
| How quickly does the app respond? | Time to visible feedback and to usable primary content. Check fast reads for flashing. |
| How does the wait feel? | Consistent questions after realistic tasks, with the order of variants balanced across participants. |
| Do users finish? | Completion and abandonment within a defined window. Include failures and distinguish navigation and errors from attempts whose outcome could not be observed. Treat engagement as diagnostic. |
| What does rendering cost? | Web LCP, INP, and CLS when applicable, plus layout movement on reveal, commit time, long tasks, DOM size, animation, and transfer. For native, use release-build JS/UI frame timing, dropped frames, memory, and animation lifecycle on representative devices. |

Web Vitals targets are page-level. INP requires interactions, and CLS can exclude
shifts shortly after input. An earlier skeleton paint can move FCP without moving
content readiness. Keep production image caching in comparisons. Compare a static
variant if animation overhead or motion comfort is in doubt. Observe cleanup after
replacement, navigation, backgrounding, and failure.

For an A/B test, randomize by stable user or session and keep fetch and cache
behavior identical. Size the sample for the baseline and smallest meaningful effect.
Report relevant platform and network segments. Use task or user evidence for
perceived wait and satisfaction.
