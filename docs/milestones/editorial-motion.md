# V3 editorial motion

[Accordions, storage notes and Index](disclosures.md) · Scroll locations, previous behaviour, motion timings, fallbacks and all ten portfolio titles.

Local v3 at ec2fffd53343f685eec0a3e07417b01a73912053 with an empty index and the prior release, seasonal, developer and V4 documentation edits in place. Owner visual review pending.

## Scroll guide

Start with motion allowed and a fresh document. Scroll at reading speed, pause at a title and then scroll back up. A reveal plays once per route and element ID. Back and repeated scrolling keep the settled text. On a direct visit or refresh, headings already in view stay in their final position. To see a masthead lift, follow a portfolio link to a new route with motion allowed. Return with Back and check that the same title stays still. A reload starts a new visit for the remaining offscreen headings.

| Where | What moves | What stays ready |
|---|---|---|
| Home / | After the existing ink entrance and seasonal press, the two work lines rise in sequence. Featured names follow word by word. Posters ease down in scale and into alignment inside their frames. | Press controls, descriptions, case links and end links. The project without a poster keeps its list still. |
| Archive /projects | The archive masthead arrives in two beats. The existing shutter still marks a change of preview. | Filters, rows, preview title, focus and keyboard selection. No new entrance on filter changes. |
| Case studies /projects/[slug] | The project name rises by word. A hero still, when present, settles in its frame. As the story scrolls, each small section label moves in from the left. | Reading copy, links, playback controls, metadata, version entries and previous/next navigation. |
| About /portfolio#about | The name, career, tools, interests and contact headings step through their words. Credentials moves as one heading. | The interactive identity artwork, disclosure actions, feeds and form fields keep their existing behaviour. |
| /tech-arsenal | The two lines of the tool atlas open separately. | Search, filters, group labels and changing tool details. |
| Creative Lab /lab and /lab/[slug] | The studio title enters one line at a time. Each experiment name settles on its own URL. | The orbital emblem, interactive experiments, fallback artwork, instructions and room links retain their own timing. |
| Shared footer | Two coloured impressions approach the wordmark from opposite directions once per document. Moving the mouse still adjusts registration afterwards. | The actual wordmark, link hit areas, navigation, consent actions and Back to top. |

About is an anchor on the identity page. Experiments share a dynamic room template. Privacy copy, the design system, error messages, machine-readable routes and older unused sections get no new type treatment. A short page can bring its footer into view on arrival.

## Line containment

- Each display row has a stationary mask. Multiword titles use the browser's natural word positions to find line starts. They regroup on width changes and font replacement. Explicit two-line titles, single headings and story labels have fixed masks in the HTML. Letter overhang gets space on both sides, including the end of tightly tracked lines.
- The display row is 1.12em tall. Each word reserves 0.12em for descenders below its 1em line box. Entry moves only the inner type, beginning at 86% of its natural height with a downward offset capped at 0.15em or 16px, whichever is smaller. The stagger, duration and curve remain. The lateral story label travels 0.65em. The heading, masks, paragraph and controls keep their layout throughout.
- For visual review open /portfolio#about and /projects/quickgas-admin-portal at 390×844 and 1440×900. Compare a hard reload with entry via a link from another page. On a fresh client visit pause halfway through the lift. Check the tail of the g, the top of the next row and the gap before the biography. Check the case title, neighbouring summary and the first story label above the paragraph. Rotate and check the new line breaks. Compare reduced motion and scripting disabled.

- Display type straightens over 680 ms with a quick rise and long deceleration. Stagger by 90 ms and cap the delay at 240 ms. Word spans retain real spaces for selection and copying. Server markup uses normal wrapping.
- Stills start at 114% of their fitted size and settle over 900 ms. A fixed frame clips the edges. Only the still moves, leaving the shared project frame, videos and buttons available throughout. The two decorative footer impressions converge over 780 ms.
- Pages Router supplies the current path without search or hash. Fresh client titles start during layout before paint. Scrolling type starts within 48px of the viewport, while still outside it. Fast jumps, restored positions and late callbacks that find text already visible leave it settled. Rewrapping retires the animation before words regroup. Plates and footer ink retain their 16% threshold. Changing paths, including between two slugs in the same template, disconnects the observer and clears animation attributes. The footer has one shared identity. No animation delays focus, routing or native scrolling.
- Change reduced motion while scrolling to see the composition settle immediately. Without script, viewport observation or a matching motion preference, the text and images use their final layout. [Seasonal review](seasonal-print.md) covers static and animated press behaviour.

## Why native motion

CSS keyframes handle fixed timings and separate IntersectionObservers time type and artwork. GSAP core and ScrollTrigger would become useful for a coordinated timeline that visitors scrub or reverse. This design has independent entrances, native scrolling and no pinning. It adds no animation package, paid plugin or scroll listener. The earlier whole-page transition stays retired. Shared case imagery still uses its own supported View Transition.

[Decision](../DECISIONS.md#v3-editorial-motion) · [Production checks](../VERIFICATION.md#v3-editorial-motion) · [Handoff](../STATUS.md). Review speed and wrapping on real devices, collect native Safari and physical iPhone evidence, then prepare a new candidate only after owner authorization. The existing inventory covers earlier work.
