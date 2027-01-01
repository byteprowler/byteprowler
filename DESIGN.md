# ByteProwler V3 · Creative foundation

The `v3` branch opens at `/`. The former preview URL, `/v3`, redirects to the homepage. The existing profile and integration sections are available at `/portfolio`, with the original project archive and case studies at `/projects` and `/projects/[slug]`. The opening is for people evaluating Joshua Ogo's frontend work and people curious about how an interface is made.

## Reference observations

| Reference | Browser evidence and design implications |
| --- | --- |
| [Prajwal Nepal](https://prajwalnepal.com.np/) | The page scrolled natively while presenting an interactive object as the opening composition. The available controls advertised spinning, taking it apart, and pausing motion. Activation of the disassembly control timed out in the browser session. The useful idea was to give visitors an object with several meaningful states. |
| [Ruka Morikawa](https://miuka.moe/) | The document returned HTTP 200, but the browser rendered no readable content during the inspection window. Interaction and responsive behavior remain unverified. |
| [BriceLab](https://www.bricelab.dev/) | The live entry screen presented a hold interaction with a Space alternative. The pointer-hold test reached 35%. The transition into the lab remained unverified. The V3 print uses a native range and keeps the archive reachable immediately. |
| [Houmahani Kane](https://houmahani.com/) | The browser reported that the experience could not finish loading. The indexed document exposed featured work, experiments, and contact. The 3D interactions could not be verified. |
| [Made by Igor](https://www.madebyigor.com/) | The live opening exposed separate Index and Lab controls, and the work sequence had its own counter. A wheel event left the reported document offset at zero while a canvas appeared. The Index activation timed out. The prototype borrows the idea of a compact editorial control with its own visual treatment and keeps scrolling native. |
| [ByteProwler V2](https://byteprowler.vercel.app/) | The live page showed the terminal boot layer, skip controls, and telemetry. The verified name, assets, and portfolio infrastructure are the reusable identity. |
| [ByteProwler prototype](https://byteprowler0.byteprowler.workers.dev/) | The live opening exposed a conventional section list, a command control, and a character loading state beside developer copy. |
| [Joshua Ogo prototype](https://joshua-o.byteprowler.workers.dev/) | The live opening presented Skip Intro, Index, and a separate exhibition entry around a kinetic-type composition. No internal states of either rejected prototype were confirmed. |

## Three directions

| | Three-Plate Press | Cut Folio | Shadow Theatre |
| --- | --- | --- | --- |
| Central idea | Visitors align three ink plates and pull a digital print. | Visitors rearrange cut-paper folios to discover relationships between pieces of work. | Visitors move a light across a shallow stage and discover shapes cast by project artifacts. |
| Visual language | Cobalt proof bed, pale stock, fine guidance marks, one acid ink, compact typesetting. | Mineral red, off-white cutouts, offset serif headlines and exposed paper edges. | Mist, charcoal and saffron, narrow captions, strong directional light and oversized silhouettes. |
| Signature | Sweep alignment continuously or isolate each of the three ink plates. | Reorder the cutouts with drag or move controls to rebuild a headline and change the foreground exhibit. | Move the light in two axes to change what overlaps and which silhouette is resolved. |
| Navigation | An acid index slip opens from the masthead with numbered route links. | A visible set of edge tabs acts as the folio's contents. | A small scene strip lists the stage, work and biography as ordinary links. |
| Motion | Lateral impressions, changes in line registration, and a three-band reveal at the work threshold. | Paper pieces move on shared axes across cuts. | Brief diagonal light sweeps and shadows tie each scene to the same stage. |
| Work | A compact archive threshold now, with a larger proof-sheet exhibition possible after review. | An asymmetrical table of spreads with direct case-study links. | Framed stills and project silhouettes lead into individual case studies. |
| Accessibility | Native range, plate buttons, disclosure and anchors. Static positions under reduced motion. | Move controls and a stable reading order alongside the visual rearrangement. | Two labeled sliders and persistent scene links. Shadows are supplementary. |
| Cost and feasibility | Bounded SVG paths with event-driven updates, CSS Modules, and no additional runtime dependency. | CSS masks and transforms are lightweight, but reordering and focus continuity need more QA. | Possible with layered SVG or CSS. Accurate occlusion across sizes raises rendering and layout costs. |

**Recommendation — Three-Plate Press.** The edition number becomes a rule visitors can manipulate. The three plates yield distinct compositions, including single-plate impressions. The same ink colors reappear at the work threshold, giving the scroll transition a visual relationship to the opening.

## Runtime design

- `src/styles/v3.module.css` owns the preview palette. Paper `#e8ecdf`, carbon `#171d2d`, cobalt `#263eac`, acid `#edff84`, and line gray `#8b949b` define the interface. Ink colors distinguish the three SVG groups. Arial Black sets the nameplate, Arial handles identity copy, and Cascadia Mono or Courier New sets print marks and controls.
- The masthead uses the existing `public/svg/byteprowler.svg` as an ink mask. The V2 katakana and favicon recur in the preview. The large composition is generated from paths and shares the same layout with keyboard, pointer, touch, and reduced-motion users.
- Motion belongs to registration, opening the index slip, and crossing the threshold into work. Key sets the contour, Grain adds a finer ripple, and Accent carries the high-contrast edge. All three share the same geometry at 50%. The slider and Align button can reach the same position as the drag detent. Gesture speed briefly offsets each plate by a different amount. That offset is removed in reduced motion. Pointer updates are limited to one per animation frame, and the scroll observer disconnects after the first reveal.
- The existing profile and project catalog remain canonical. The project archive and slug routes are delegated to the current Pages Router. Contact, resume, analytics, visitor count, GitHub, Discord, music activity, AniList, Supabase, metadata, deployment configuration, and tests remain available through the existing application.

## Milestone 2 · The folded impression

The first register prototype communicated displacement through parallel waves. The folded impression uses nested contours to make the same registration mechanism read as an object with volume. Its three lobes tie the shape to the edition number. The horizontal axis changes plate separation, and the vertical axis bends the shared shape. Center registration exposes the existing ByteProwler mark. The reverse sheet shows the katakana wordmark on coral stock.

Opening stock is warm cream, cobalt is the front, coral is the reverse, and midnight blue is the work threshold. The initial offset is the composed resting state. The same contour geometry appears in the INDEX preview and the scroll-driven work impression.

### Motion language

| Interaction | Behaviour |
| --- | --- |
| Opening | The wordmark prints laterally and the sheet seats into the opening beneath it. Both are present in the first render. |
| Register and links | A brief response follows input. The ink settles over a longer beat, with a bounded offset from drag speed. Directional link arrows move the same way the destination reads. |
| Turn sheet | The reverse swaps stock and ink and reveals the katakana stamp. Reset returns to the original front composition. |
| INDEX | A cropped slip opens with a longer settling curve and retracts faster. Focus and hover change the contour preview while each destination remains an ordinary link. |
| Scroll | The press lifts as it exits. Three groups of the same contour drawing translate and rotate into the work threshold as it enters, following native scroll in supported browsers. |
| Page routes | Next's route transition preserves the direct URL. Focus lands on the destination heading and Back restores the source control. |
| Project previews | Milestone 3 can reuse the short settling beat between a static poster and an optional supplied recording. The archive entry in this milestone links to the existing project routes. |

The press uses 42 SVG contours and samples the pointer at most once per animation frame. CSS handles the settle and scroll timelines. Reduced motion removes the timed choreography and speed offsets. Touch users can scroll vertically over the sheet and use the fold buttons for vertical adjustment.

### Additional references

- Houmahani Kane's depth gallery explains how bounded velocity can give motion a physical response and how a palette can change with an environment. The press applies those ideas to ink separation and the front and reverse of a sheet. [Codrops tutorial](https://tympanus.net/codrops/2026/03/09/building-a-scroll-reactive-3d-gallery-with-three-js-velocity-and-mood-based-backgrounds/)
- Hoverstat.es describes Soft Labor's SVG typography resolving through interaction. Here, the ByteProwler marks resolve through registration and turning the sheet. [Hoverstat.es](https://www.hoverstat.es/)

## Milestone 3 · Selected Work

The work threshold leads into four editorial spreads. DE Clothing uses warm stock and an enlarged storefront image. Quickgas takes a cobalt type-led spread with its verified development highlights. JL PowerTools reverses the image and text positions on a dark ground. The portfolio spread returns to cream and shows the earlier portfolio on two devices. The archive reconciles these plates with the complete catalogue through a persistent project list, an active preview and URL-backed filters.

The case studies retain the twelve canonical routes. The same media frame is used on the archive, featured spreads and study openings. Supported browsers can carry that frame across navigation through the View Transitions API. Browser history and reduced motion use ordinary navigation. The existing route focus handler restores the departure control and its scroll position. Case-study content comes from the existing catalogue, including project descriptions, verified highlights, versions, technology and available links.

The exhibition draws on the decision to give featured work and the catalogue different levels of emphasis. [Designing Against the Gallery](https://tympanus.net/codrops/2026/05/02/designing-against-the-gallery-a-two-year-journey-to-a-layered-portfolio-experience/)

### Supplying genuine recordings

All twelve projects currently have no screen recording. DE Clothing, JL PowerTools and ByteProwler Portfolio have repository-supplied stills. The remaining nine use their actual project text in the viewing area.

1. Put the recording under `public/projects/<slug>/` with the exact existing slug and filename casing. Use `preview.webm` and/or `preview.mp4`. One format is enough. WebM and H.264 MP4 can be supplied together for broader compatibility.
2. Use a short recording of the real interface. Crop to the interface, keep text legible, and remove private information. A 1280 × 720 recording at 30 fps is a practical starting point. Supply a matching `poster.webp` when the project lacks a usable still.
3. If speech or meaningful sound carries context, supply a WebVTT file such as `captions.en.vtt` and include a corresponding caption entry. Muted by default, the preview is primarily a visual walkthrough.
4. Add the following shape to the matching entry in `src/lib/content/projects.ts`, using just the files supplied. Set `loop: true` only for a short recording with a useful loop.

```ts
previewVideo: {
  sources: [
    { src: "/projects/<slug>/preview.webm", type: "video/webm" },
    { src: "/projects/<slug>/preview.mp4", type: "video/mp4" },
  ],
  poster: {
    src: "/projects/<slug>/poster.webp",
    alt: "Describe the visible interface and significant state.",
  },
  captions: [
    { src: "/projects/<slug>/captions.en.vtt", lang: "en", label: "English" },
  ],
  loop: true,
},
```

The player mounts its sources after media hover, keyboard focus on Play, or explicit playback. Reduced motion and data saving use the explicit Play control. Offscreen, hidden-tab and competing playback pause the player. The authored still remains available when playback stops or fails. Add supplementary images as `galleryMedia: [{ src, alt }]`.

## Milestone 4 · Identity and capabilities

The identity route uses an editorial reading map. Three labelled threads connect Joshua’s practice, development journey and interests to destinations visitors can also reach directly. An object collection would have required speculative personal artefacts. A typographic overlay would have kept the bio readable but offered less orientation. The selected map uses a small SVG with independently drawn paths and native pressed buttons, with no always-running animation. Reduced motion displays the final path immediately.

The career chapters group existing roadmap entries by phase. Native disclosures expose the original periods, descriptions, skills and organisation links. The credentials archive opens the supplied certificate images and PDFs in compact rows. The personal shelf delays integration requests until a source is selected and distinguishes cached collection picks from live activity. Missing configuration, failed service requests and empty activity use separate outcomes without invented entries.

The tool atlas keeps category, status and text filters. Its inspector derives project and tool relationships from each case study’s existing stack. The selected tool is stored in a shallow URL query so browser history can restore the originating project link. A missing match means the tool is absent from the recorded project stacks. The role-based resume dialog shares the existing matcher and telemetry. The supplied frontend PDF is both the direct-access document and the fallback for recommendations whose PDFs have yet to be supplied.

The homepage folding INDEX links to /portfolio#about, /portfolio#contact and /tech-arsenal. Identity has stable anchors for the journey, credentials, interests and contact. Both routes use the creative layout and shared Pages Router focus restoration.

Research references include [Jonás Reymondin’s portfolio walkthrough](https://tympanus.net/codrops/2026/03/16/jonas-reymondins-portfolio-reclaiming-the-ui-eye-through-systems-code-and-pixel-motion/) for context-aware navigation, and [A Personal Project Platform](https://tympanus.net/codrops/2025/09/17/the-making-of-a-personal-project-platform-a-portfolio-that-grew-out-of-process-and-play/) for a personal catalogue that can grow with its subject.

## Milestone 5 · Creative Lab

The Lab is an experimental studio with separate material palettes. The cream entrance uses an original interference figure and a ruled three-part index. Each room gives its working surface the largest share of the page. The opening folding INDEX has a Lab entry, and experiment links use direct Pages Router URLs and the existing history/focus restoration.

| Concept | Evaluation |
| --- | --- |
| Sectional sculpture | Three fins give V3 a recognizable form. Perspective, rotation and disassembly have meaningful touch and button controls. A small projected SVG mesh fits mobile and needs no GPU dependency. |
| Gravity typesetting | The BYTEPROWLER wordmark supplies the material. Collision, throwing, pausing and reassembly give the visitor real control. Canvas offers a small render surface, with shorter rows and snapshot composition on reduced motion. |
| Optical interference | Two interacting gratings provide visual depth and a direct light-control model. Pointer, tap and buttons expose the same controls. SVG can update only on input. |
| Digital origami | Folding a designed sheet would be tactile and inexpensive to project. Convincing constraints and an equally usable non-drag workflow need more iteration, and paper folding echoes the opening press. |
| Acoustic room | Locating a source could make a spatial composition feel alive, but the primary feedback would need audio and a developed equivalent for visitors who cannot hear it. A useful mobile version would need deliberate audio controls and a parallel visual composition. |

Third form, Type gravity and Interference were selected because disassembly, momentum and illumination give the three rooms different ways to respond.

Third form projects an original tapered, swept mesh with perspective and depth ordering. Turning and separating fins require no continuous rendering. The small specimen stamp marked III toggles construction lines. Type gravity uses a DPR-capped Canvas backing store, bounded time step, velocity damping, collision response and a finite simulation budget. Its animation clock stops when paused, off screen, hidden or unmounted. Reduced motion uses discrete throw compositions. Interference redraws a bounded SVG grating under a radial light, with three pigment treatments and no idle loop or texture assets.

Each room is a separate lazy chunk selected by its static route. The homepage and studio index avoid prefetching experiment code. The lab requires no new dependencies, external models, shaders or WebGL. Canvas unavailability leaves the wordmark and room navigation readable. Keyboard and touch controls parallel the graphical interactions.

Reference points include the [Matter.js demo](https://brm.io/matter-js/demo/#mixed) for directly moving bodies, [Three.js shape examples](https://threejs.org/examples/#webgl_geometry_shapes) for making geometry legible as a specimen, and [Houmahani Kane](https://houmahani.com/) for the idea of entering an authored environment with a readable fallback.

Browser reference inspection included pointer drags on the visible Matter.js mixed scene, the Three.js shapes demo and BriceLab. Each canvas changed between before and after captures. Those observations establish rendered behavior but do not isolate the effect of the drag from each scene’s own motion. The Prajwal Nepal canvas capture timed out during this pass.
The material keeps its full swatch visible at narrow sizes and uses the same normalized viewport coordinates for pointer, touch and directional control. In a controlled Edge pass, Type gravity rendered its first frame 207–322 ms after selection, with a sampled median frame interval of 16.7 ms on the desktop run. Experiment-only JavaScript compressed to roughly 1.5–2.0 KB per room. The homepage and studio index requested none of those three chunks. The physics draw count stayed constant during pause, while off screen and after route exit. Both canvas observers disconnected at exit.

## Milestone 6 · Experience integration and motion choreography

### Rendered experience audit

The desktop and emulated mobile baseline covered home, archive, case study, Identity, Tool Atlas, the Lab and all three experiments, Contact and an unknown URL. Home had the only folding INDEX. Archive and case pages offered local back links, Identity and Tool Atlas used a different navigation bar, and the Lab used its own room index. The room index is useful within the Lab. Site destinations now use the same fold everywhere, with the home imprint and contextual back links retained.

Room typography, accent palettes and interaction models were distinct and readable across the two baselines. The archive preview used a separate masked reveal, the case study used image continuity and the home opening used the plate fold. These pieces were worth retaining. The home scroll already carried the press into the archive entrance but ended after Featured Work. A compact two-link margin now points from selected work to practice and experiments. The closing imprint adds a consistent last beat across routes.

The 404 retained V2 terminal copy, neon accents and terminal primitives. It now shares the editorial frame, the navigation fold and links back to home and the archive. The previous contact layout was readable with a generic feedback line. Contact now closes Identity in an ink-blue layout with linked field errors, visible pending feedback, a duplicate-specific receipt and a persistent successful receipt. The form preserves the verified fields, endpoint and server-side validation. Existing Resume Protocol remains reachable from Contact and the footer links the supplied PDF.

### Motion architecture

CSS tokens set response to 150 ms, route release to 360 ms, image continuity to 420 ms and the INDEX fold to 460 ms. Settle and release curves distinguish arrival from departure. The spring-like curve is reserved for brief graphic feedback. A 40 ms stagger is available when adjacent elements have a genuine reading order. Reduced motion makes shared timings instantaneous and disables route overlay playback.

The route edge is a two-tone clipping plane keyed to outgoing and incoming chapters. It runs once after route commit, cancels on another navigation and leaves document flow, clicking and focus to the browser and Pages Router. It has no direct-load or same-path animation. Project image transitions retain their existing view transition, with a short-lived flag preventing overlapping route motion. Lab navigation gets the same chapter edge while each experiment owns its internal motion. Presses and image transitions keep their local choreography. Focus indicators appear immediately. The resume dialog reveals from one edge and closes immediately to restore focus. Contact draws a border on the receipt and uses field-level outlines for validation.

The shared colophon uses the three reading-map lines as a quiet visual signature. Its privacy link location is reserved in markup and only becomes visible when actual links exist. Milestone 6 adds no tracking calls or dependencies.

### Development roadmap

1. Milestone 6 · Experience Integration and Motion Choreography
2. Milestone 7 · Custom Component System and Design Tokens
3. Milestone 8 · Privacy, Consent Management and PostHog Analytics
4. Milestone 9 · Creative Enhancement and Complete Visual Review
5. Milestone 10 · Final Quality Assurance and Deployment

Milestone 7 covers accessible action, form, overlay, navigation, media and feedback primitives. Milestone 8 covers opt-in analytics and replay permission, withdrawal, masking, persistent access to preferences and verification that rejected consent prevents tracking. Milestone 9 revisits the creative references and evaluates additional meaningful interactions and selective spatial work. Milestone 10 completes release verification and deployment review.

Milestone 7 inventory includes buttons, inputs, text areas, search, selects, dropdowns, comboboxes, checkboxes, radios, switches, sliders, dialogs, drawers, tooltips, popovers, tabs, accordions, notifications, media controls and loading, empty, validation and error states. A development-only showcase can make those states reviewable.

Milestone 8 will include accept, reject and granular choices, separate analytics and replay permissions, disabled optional tracking before consent, persistent preferences, withdrawal, permanent settings access, privacy policy information, input masking, SDK initialization verification and consent-aware events. Rejected consent must be verified through network requests and replay behavior.

Milestone 9 benchmarks are Prajwal Nepal, Miuka, BriceLab, Houmahani Kane and Made by Igor. Evaluate meaningful motion, experimentation and personality, with selective Three.js only where a spatial interaction warrants it.

## Milestone 7 · V3 component system

### Audit and migration inventory

The rendered baseline covered the archive, Tool Atlas, Contact and Type Gravity. The archive used independent pressed filter buttons, the atlas used separately styled native search and selects, and Contact repeated validation markup inside the label. Resume Protocol had its own modal behavior and body-scroll guard. Project media had separate playback and failure markup. The Lab controls already communicate actions specific to their scenes.

| Surface | Decision |
| --- | --- |
| Contact | Use shared fields, input, textarea, actions and persistent status. Keep endpoint, validation, request lock and duplicate handling. |
| Archive | Use shared pressed buttons and empty feedback. Keep URL-backed filters and project preview behavior. |
| Tool Atlas | Use shared native search, selects and reset. Keep categories, query behavior and relationships. |
| Resume Protocol | Use the shared native modal and action hierarchy on the V3 path. Keep recommendation logic, download/fallback rules and the older presentation used by legacy callers. |
| Project media | Share the control and failure presentation. Keep the existing player, lazy sources, mutual exclusion and off-screen pause logic. |
| Personal shelf | Share loading, empty and unavailable feedback. Retain the integration calls and selection policy. |
| Press, folding INDEX, diagrams, Lab physics and artistic controls | Preserve their own interaction mechanics. Their control patterns belong to the individual artworks. |
| Legacy UI | Preserve public component contracts for existing legacy callers and their regression tests. No V3 primitives depend on the terminal components. |

### Architecture and use

The V3 components live in src/components/v3. Controls owns Button, ActionLink, Field, Input, Textarea, Select, SearchSelect, Choice, ChoiceGroup, Range, Feedback and Notification. Overlays owns the native dialog, confirmation and drawer variants, a native popover for actions and a focusable tooltip. Disclosure owns Tabs and Accordion. Rendered components accept useful native attributes. Use Field with a render callback to attach the generated ID and description to the control. Keep links as anchors and use Button for actions. Use aria-pressed for independent toggles and fieldset/legend for related preferences. Keep a submission receipt in a stable Feedback region. A notification is optional feedback with one explicit dismiss action.

Native selectors retain their platform popup, disabled options and keyboard behavior. SearchSelect pairs a labeled search input with a native select, preserves the previous selection while filtering, and announces empty results. It avoids a custom ARIA option navigator. Dialogs use the browser top layer and modal background restriction, preserve the previous body overflow value and restore focus to the opener. Popover uses browser light dismissal and Escape. Tabs use roving focus, Arrow Left/Right and Home/End. Accordion uses native details and summary. The range and preference fixtures have no external effects.

### Tokens and motion

control-tokens.css sets semantic background, surface, foreground, muted, accent/on-accent, border, focus, success, warning, error, information and disabled roles. Paper is the default, Ink supplies Contact and Clay is available for studio specimens. The tokens also define body and utility typography, a 44 px target, rule width, spacing and an overlay layer reference. Native top-layer overlays let the browser arbitrate layering. Use palette overrides at chapter boundaries and leave tokens named for roles. controls.module.css consumes the existing editorial duration, settle and spring-like curves. Focus appears immediately. Pending buttons block repeat activation, pressed feedback is tactile, and disclosures and feedback reveal from an edge. Reduced motion removes displacement and reveals while preserving state.

### Showcase and future changes

Open /design-system with a local Next development server. The server returns 404 for the same route in a production build, and the showcase is absent from the sitemap and site navigation. Its synthetic controls include off-by-default, independent preference switches. Existing analytics contracts are untouched. The showcase sends no analytics requests and implements no consent persistence. There are no new packages.

Build future controls by extending a native element where possible. Keep product logic in the calling feature, add semantic token overrides at palette boundaries, and add a behavior test where the component owns a new contract. Use a showcase fixture before introducing a new interaction into a production route.

The Clay fixture verifies that selected text variants retain a solid accent fill and a separate focus outline. The Contact form now gets required markers, field borders and validation feedback directly from the shared tokens. The development fixture and compiled production workflows were tested separately to avoid mixing development-server navigation behavior with production history checks.
## Milestone 7.1 · Custom rendered controls

The Milestone 7 baseline rendered a native SELECT in Tool Atlas. Its searchable specimen put a filter field beside another native SELECT. The revised production Atlas uses custom selection triggers and DOM-rendered listboxes for Category and Status. Find a tool uses a single editable combobox that filters the Atlas and selects a tool into the existing URL-backed inspector. The same components power the development showcase.

Selection.tsx owns a shared active-descendant interaction model. The focused trigger or input retains focus while the listbox highlight moves. Options have distinct selected, highlighted and disabled states. Arrow keys move between enabled options. Non-editable selects also support Home, End and buffered typeahead. Escape closes the panel, and outside interaction dismisses it. The editable control keeps text editing keys available and has a labeled clear action. Use stable, unique option values. Supply prefiltered results only when the feature already owns search rules, as the Atlas does.

The panel uses chapter tokens, registration rules, checked markers and a clipped directional reveal. It sizes and flips against the viewport and detaches scroll, resize and outside-interaction listeners on close. Touch chooses the same DOM options. There are no new form or headless dependencies. Text entry, choice inputs, range adjustment and modal semantics retain their native behavior.

Shared input rules now show a directional focus edge. Buttons use a moving registration band and a decorative pending mark. Choice indicators remain visibly distinct in Paper, Ink and Clay. The range has a custom active track, handle and numeric readout. The modal adds a ruled backdrop and an animated Escape dismissal in the regular motion mode. Feedback distinguishes receipts, failures and unavailable content with both text and a graphic marker. Production consumers include Contact, the Atlas, archive filters, Resume Protocol, the personal shelf and project playback markup. The Press and Lab continue to own their specialized interactions.

Browser checks covered desktop, tablet and emulated mobile for the production controls and the Paper, Ink and Clay specimens. A production dropdown was confirmed as a button controlling a DOM listbox. Checks covered positioning, typeahead, highlighting, keyboard selection, touch options, Escape, outside dismissal, contact validation and receipt, and archive filter history. Gzipped shared and route JavaScript/CSS increased by about 3.5 KB on Tool Atlas and 0.5–0.8 KB on the sampled home, archive and Identity routes, compared with the Milestone 7 webpack build.

## Milestone 8 · Consent and PostHog

### Tracking audit

The previous V3 App shell called the manual pageview helper on load and on pathname changes. A configured production origin could initialize PostHog without a visitor choice and use its default browser persistence. Autocapture, automatic pageviews and replay were already disabled. Explicit link, resume, project, contact and integration events used the same entry point. No script was embedded in the document head. The homepage counter also created a first-party visitor identifier and sent an increment independently of PostHog. The contact, Supabase and public-content integration contracts remain separate from optional telemetry.

### Consent and storage

The consent store starts unresolved and disabled, validates the stored policy version and timestamp, and rejects replay-only records. Explicit dismiss keeps the unresolved state. Rejection and partial or full grants publish synchronously and persist as byteprowler_privacy_v1. The only fields are version, usage analytics, session replay and the choice timestamp. Choices expire after 180 days. Storage exceptions fail closed on restore. An affirmative choice can apply in memory on a page with blocked storage, and must be made again on a later load if it could not be saved. Storage events re-read the authoritative record across tabs.

| Storage | Purpose and control |
| --- | --- |
| byteprowler_privacy_v1 in localStorage | Necessary preference record. Contains no visitor identifier. |
| byteprowler_anon_visitor_id and its _expires companion, byteprowler_view_cooldown_until | Optional first-party statistics after analytics consent. Existing six-hour cooldown. Without permission the page reads the public count using GET. Withdrawal removes the keys. |
| Legacy ph_byteprowler-portfolio and matching explicit consent prefix | Older V3 analytics storage, cleared where accessible on this origin when analytics is off. |
| SDK identity and session state | Memory in the active consent generation. No SDK browser persistence, cookie or opt-in storage is needed for the new implementation. |
| byteprowler_boot_sequence_seen | Historical BootSequence sessionStorage key. The current V3 routes do not mount that sequence. |

### SDK and delivery

The lockfile resolves PostHog Web SDK 1.450.1. Usage analytics lazy-imports the regular SDK. Analytics plus replay lazy-imports the full no-external entry, which includes the recorder and avoids executable scripts from the vendor. Analytics-only disables remote configuration and flags. Replay permission may make an initial remote configuration request because this SDK starts recording only after receiving its replay settings. The client never identifies a visitor, enables person profiles, or allows automatic pageviews, autocapture, surveys, web experiments, console replay, network headers or bodies, canvas or cross-origin iframe recording.

The app owns permission enforcement and transport above the SDK. Its public before_send hook discards the SDK copy and forwards only approved events using abortable, no-referrer fetch. Capture uses the documented event ingestion endpoint. Replay delivery uses the same snapshot batch envelope inspected in 1.450.1. This avoids SDK retry and unload queues sending accepted payloads after consent changes. Validate the pinned snapshot envelope and real ingestion before a dependency upgrade or deployment. A remote configuration request already dispatched by the SDK can finish after withdrawal. Its recorder is shut down and the old generation rejects subsequent snapshots. The app aborts its own in-flight sends; bytes received earlier cannot be recalled.

Replay requires analytics and a distinct affirmative grant. It runs on the opening URL with no query or hash. Navigation pauses it before the route changes, with another guard at delivery. It masks text and input values, masks element attributes, substitutes a canonical replay URL and blocks privacy UI, forms, video, iframe and canvas subtrees. Contact, search, projects and document interactions are outside its route scope. Early recorder shutdown can attempt a final buffer flush; the generation and route gates discard it if permission has changed. Previously accepted data may remain with the provider.

References for initialization, consent controls, recording, and event delivery. [SDK configuration](https://posthog.com/docs/libraries/js/config) · [SDK reference](https://posthog.com/docs/libraries/js/reference) · [Replay privacy](https://posthog.com/docs/session-replay/privacy) · [Recording rules](https://posthog.com/docs/session-replay/how-to-control-which-sessions-you-record) · [Event ingress](https://posthog.com/docs/product-analytics/capture-events)

### Event taxonomy and extension

Pageviews report canonical, allowlisted paths. Initial load records the current page only after acceptance or a valid restore. Consecutive same-path views, hash links and URL-backed filters deduplicate. A return to a different path through browser history counts as a new view. The app records case study views, explicit external, GitHub and live project clicks, resume views or download requests, contact start and successful submission, and deliberate activity refreshes. The Press records explicit alignment and reverse-side actions. Lab and experiment opens are represented by route views. Resume signals can include preset IDs, step or focus count. Raw selected-role labels and focus text are excluded.

To add an event, extend EventName and eventNames in posthog.ts, add minimal value constraints in allowedField if needed, and call capturePortfolioEvent from a deliberate action. Do not import or initialize the SDK from a feature. Allowed data is limited to verified project metadata, normalized destination hosts, the integration label, constrained resume IDs and counts, fixed action sources and canonical paths. SDK metadata is restricted. Arbitrary query strings, account identities, visitor text and clipboard content do not enter this boundary. No pre-consent event is queued.

### Configuration and policy follow-up

Use the existing NEXT_PUBLIC_POSTHOG_KEY and NEXT_PUBLIC_POSTHOG_HOST deployment contracts for the project token and HTTPS ingestion origin. Keep production-only configuration and the existing supported production hostname. If either the service or its resources are unavailable, portfolio functions work independently. Enable the project's recording feature if replay is intended, then verify real ingress with an authorized environment and opted-in synthetic sessions. No live service settings were changed during this work.

Confirm the operator's formal legal identity if different from the public profile, PostHog hosting region and retention, hosting and mail-provider retention, and any jurisdiction-specific rights or wording before publishing the policy. Withdrawal cannot delete previously delivered provider data. This implementation makes no regulatory certification claim.

### Intercepted browser verification

A production-mode browser run with synthetic configuration covered consent scenarios A–K. Fresh visits, notice dismissal, rejection, and corrupt, outdated or expired preferences produced no optional traffic or identifiers. Analytics-only consent restored after reload and sent page events without recorder requests. Replay required its own permission and produced SDK snapshots on the opening page. Withdrawal stopped subsequent optional traffic in both tabs and removed the optional visit identifier. Blocking the analytics endpoint left the Press and policy accessible. Synthetic Contact fields, a protected homepage fixture, and arbitrary query values were absent from the permitted payloads, including 13 decompressed replay fields. The desktop, tablet and mobile screenshots and responsive checks use browser emulation. Ingestion was intercepted locally, so vendor-side acceptance and retention require separate verification.

Manifest measurements compare the retained Milestone 7 final build with Milestone 8. Unique homepage and shared application scripts and styles increased from 162,851 to 167,563 gzip bytes. The analytics-only SDK import is 121,885 gzip bytes and the replay-capable import is 237,226 gzip bytes. Each figure sums the respective import's unique chunks and neither SDK import is requested by the fresh visitor path. No dependency was added.

Mobile touch emulation verified changing a draft preference, rejecting optional tracking, and reopening settings with the saved rejection and zero optional requests. A local production-mode route smoke check returned HTTP 200 for all 12 case studies, all three experiments, and the core destinations including /privacy. /design-system returned HTTP 404. ESLint, TypeScript and all 94 automated tests passed.

## Milestone 9 · Creative refinement

The baseline review used rendered desktop and mobile captures of the opening, archive, case study, Identity, Tool Atlas, Lab and its three rooms, Contact, policy and the custom 404. The privacy banner was the largest break in visual hierarchy. On desktop it read as a second masthead. On mobile it took space from the Press before the visitor reached the artwork or controls. The notice now uses the shared Ink palette in a fixed, bounded panel. The equal-weight actions remain visible alongside dismissal, settings and policy. On the opening page the panel lifts only when its usual position would cover the Press toolbar or Turn sheet and enough space is available above them. Scroll and resize checks run at most once per frame while the notice is visible. Preferences remain in the shared dialog. Consent, replay scope and transport retain their Milestone 8 contracts.

| Experience | Assessment and decision |
| --- | --- |
| Opening and INDEX | The blue plate and paper reverse communicate the interaction even in still frames. Alignment has a clear outcome and the keyboard controls explain the gestures. The intrusive notice was the immediate hierarchy problem. Keep the fold, progress feedback, and preview navigation and preserve space for the Press. |
| Featured Work and archive | Distinct spread palettes and asymmetric media placement give projects room to differ. The preview has useful feedback but the media edge and case-study affordance were comparatively quiet. Added an editorial frame to featured media and a directional link response on hover and focus. The archive's filter and preview order remain useful under touch. |
| Case studies | White space separates the project overview from project facts. The hierarchy is strong and media varies with supplied assets. Preserve direct links and the shared-image transition. Genuine screen recordings remain pending. |
| Identity and Tool Atlas | The reading map establishes relationships from a single origin and makes Journey and Interests easy to find. Atlas selection benefited from a structural mark, so the selected row now gets an inset rule and displaced arrow. Preserve the searchable combobox, custom category panel, credential archive, and on-demand integrations. |
| Lab and experiments | The opening artwork was visually separate from the experiment links, which sat below the first frame. Reduced the vertical gap and made hover or keyboard focus on each link deform the SVG emblem into a different state. Third Form already communicates depth through separated fins and occlusion. Type Gravity gives velocity a visible consequence and Interference gives spatial input a visible optical consequence. Kept their renderers and interaction contracts. Adding Three.js would add startup and GPU costs without solving the navigation and composition issues found here. |
| Contact, footer, policy and 404 | Ink already gives Contact and the footer a clear change of register. Form validation and the persistent receipt carry interaction feedback. The policy and 404 benefit from spare compositions and direct exits. Reviewed these without adding decorative motion. |
| Cross-route motion | Retained the 360 ms route-edge and its shared-image bypass. A narrower cut, parallel colour strips and horizontal registration marks use the print vocabulary with less coverage of the arriving page. No navigation delay or second transition system was added. |

Reference review used Edge pointer and wheel probes. [Prajwal Nepal](https://prajwalnepal.com.np/) and [Miuka](https://miuka.moe/) responded to native scrolling. Prajwal sequences a distinct canvas-led opening before showing work, while Miuka puts named work near the opening. These informed the decision to retain one dominant interactive opening and bring destinations closer to the Lab introduction. [Hover States](https://www.hoverstat.es/) pairs ideas with contextual examples and [Three.js examples](https://threejs.org/examples/) makes individual studies easy to reach. [GSAP Showcase](https://gsap.com/showcase/) and [Awwwards](https://www.awwwards.com/) were inspected as scrollable reference indexes. [Codrops](https://tympanus.net/codrops/) returned a challenge in Edge, so its alternative navigation and material studies were reviewed through public written descriptions only. The browser reached [Brice](https://www.bricelab.dev/), [Houmahani](https://houmahani.com/), and [Igor](https://www.madebyigor.com/) but the pointer and wheel probe did not establish the full interactions. [Godly](https://godly.website/) was blocked in the browser. Use spatial framing and a narrow palette of meaningful transitions as principles, without importing reference graphics or page compositions.

Production-readiness work remaining includes physical-device and screen-reader checks, final review of real project media when supplied, and the separately authorized live PostHog ingestion check and policy confirmations recorded in Milestone 8. Milestone 10 begins after review.

The second browser iteration reduced the small-screen panel height and kept it anchored near the bottom while using the Press. The first collision rule moved the notice over too much of the artwork on phones. Visitors can scroll covered controls above the panel. The notice also clears the footer privacy controls when they come into view. The Press now includes fixed registration marks so dragging has a visible target and alignment brings the guide and marks together without adding another control.

The production build manifests show 142,006 to 142,616 gzip bytes of unique homepage and shared JavaScript and 25,557 to 26,088 gzip bytes of CSS. The combined increase is 1,141 bytes, which includes the collision check, Lab preview feedback and editorial motion styles. No dependency was added and no new renderer or continuous animation loop was introduced. These are build asset measurements, without physical-device frame timing.

Final verification used Edge emulation at 320, 390, 768, 1024, 1440 and 1920 CSS pixels and at 844 × 390 in landscape. Align was operable with the floating notice still visible at all seven sizes, using native scrolling where necessary. The destination gallery passed at desktop, tablet and mobile sizes, including all 12 direct case-study URLs. All 11 intercepted consent scenarios passed, including cross-tab withdrawal, blocked analytics, and a sensitive-input review of nine decompressed replay fields. Ink notice body text measured 9.44:1 against its background and the action labels measured 12.47:1 against the action surface. These checks do not establish full accessibility conformance. Production build, TypeScript, ESLint and all 94 automated tests passed.

The standalone walkthrough passed on desktop, tablet and reduced-motion mobile. It covered INDEX dismissal and focus return, archive filtering, the desktop shared-image handoff, history and scroll restoration, the Atlas custom dropdown and combobox, all three experiments, Resume dialog focus return, and Contact validation plus error, duplicate and success stubs. The reduced-motion mobile pass ran no route-edge animations. The walkthrough recorded zero unexpected console errors.

### Milestone 9 follow-up · Fixed privacy notice and verification file

The notice was already position fixed and an application-level sibling of the pages. Its scroll handler measured Press and footer controls and wrote a larger bottom inset when their rectangles intersected the notice. This caused the position changes. The new body portal uses a 24 px desktop inset, a compact mobile inset and safe-area-aware edges, independent of the page tree. A dedicated view-transition layer holds the notice in place during the project handoff. Scroll padding and footer clearance leave page and footer controls reachable without moving the notice. The preference dialog, consent state and analytics enforcement continue to use their existing contracts.

The Search Console verification document lives at public/google1ab91fb4cfeffaae.html and is served as a static public file. Production standalone staging must include the public directory alongside the generated server and static chunks. The file is excluded from the sitemap. Google Search Console ownership verification remains pending until the file is deployed to the associated domain and verified there.

### Milestone 10 · Production readiness

- Audit SEO metadata and canonical URLs, verify sitemap and robots.txt, and review structured data, Open Graph and social sharing images.
- Verify Google Search Console ownership on the associated deployed domain.
- Verify live PostHog analytics and session replay, confirm privacy policy configuration, verify live contact delivery and exercise the existing third-party integrations.
- Add genuine project screen recordings when supplied and verify playback and fallbacks.
- Run physical-device and cross-browser testing, manual screen-reader checks, automated accessibility testing, and Lighthouse and Core Web Vitals assessments.
- Review security headers, audit dependency security, verify production deployment compatibility, and document a rollback strategy.
- Complete final content and visual review before release.

Milestone 10 is pending review and authorization.

Follow-up QA confirmed the same portal geometry across all ten route and section views at 1440 × 900 and 390 × 844, through page scrolling, at the footer, and after the archive-to-case-study handoff and Back. The opening and Selected Work also passed at 320 × 640 and 844 × 390. Edge browser emulation verified footer settings and focus return. All 11 intercepted consent scenarios, TypeScript, ESLint and 94 tests passed. The standalone production build served the exact 53-byte verification document with HTTP 200, without redirects, authentication, cookies or page markup. The sitemap excluded the file.

### Milestone 9.1 · Privacy overlay layout isolation

A global selector keyed on the notice's visibility and replaced the shared footer's bottom padding with the notice height cap, bottom inset and half a rem. A second visibility selector changed root scroll padding. Because the footer is shared at application level, the same extra space affected public routes, even though the notice was in a body portal. Removed both selectors and the footer clearance hook. The fixed notice now owns its sizing and safe-area insets. Some underlying content may be temporarily covered. Customize preferences remains available on the notice, and the footer's permanent Privacy Settings button remains available after dismissal or a consent choice. The native preference dialog retains modal focus management without changing body overflow. Analytics and replay enforcement retain their previous contracts.

Homepage baseline and corrected measurements, in CSS pixels. Each cell reports the notice visible and dismissed.

| Viewport | Baseline document | Corrected document | Baseline footer | Corrected footer |
| --- | --- | --- | --- | --- |
| 1440 × 900 | 5149 / 4902 | 4902 / 4902 | 508.36 / 261.95 | 261.95 / 261.95 |
| 820 × 900 | 3901 / 3630 | 3630 / 3630 | 498.69 / 227.48 | 227.48 / 227.48 |
| 390 × 844 | 4291 / 4019 | 4019 / 4019 | 497.11 / 225.11 | 225.11 / 225.11 |
| 844 × 390 | 3511 / 3264 | 3264 / 3264 | 478.56 / 230.72 | 230.72 / 230.72 |

The checked-in Playwright regression compares document dimensions, section and footer bounds, scroll offsets and horizontal overflow with a one-pixel tolerance at four viewport sizes. It covers all public sitemap destinations plus Selected Work, Contact and the custom 404. It also exercises preferences focus return, notice opening, acceptance, rejection, navigation and browser history. Run it with a local build and an installed Playwright browser using `node scripts/check-privacy-layout.mjs http://127.0.0.1:3000 coverage/privacy-layout`. An optional third argument specifies a Playwright module path and a fourth selects a browser channel. The test blocks external requests and stubs local API calls.

The old build failed the new regression on homepage dismissal (5149 to 4902 px). The corrected build passed all 96 viewport and destination combinations, all 11 intercepted consent scenarios, TypeScript, ESLint and the existing 94 tests. The production standalone build passed and started locally.

## Milestone 10 · Release candidate

The Pages Router serves 21 canonical public routes with server-rendered headings, unique titles, descriptions, Open Graph and Twitter metadata. The homepage exposes factual Person and WebSite data, and the case studies expose CreativeWork and breadcrumbs. The V3 sharing card is a 1200 × 630 JPEG built from the existing Three-Plate Register artwork. Project metadata still prefers the supplied project image when available. The current public origin remains the fallback until the owner confirms the 2027 domain. Vercel preview builds emit noindex metadata and retain production canonicals. The custom 404 and disabled design showcase return HTTP 404. The verification file is a static public asset outside the sitemap.

The approved creative chapters and the Paper, Ink and Clay component palettes carry through to the release candidate. The INDEX, archive, Atlas controls, disclosure dialogs, Resume Protocol and Lab stay independent of optional tracking. The body portal and privacy layout isolation remain in place. The real provider contracts and production candidate gates are in RELEASE_CHECKLIST.md.

Local Edge baseline measurements on the 1440 × 900 production build used a reduced-motion profile and intercepted integrations. The homepage had 728 ms LCP, zero measured CLS, and 90 ms of long-task time above 50 ms during observation. Archive, Identity, Atlas, Lab, Type Gravity and Privacy LCP ranged from 288 to 520 ms with zero observed CLS. Homepage and shared payloads were 142,347 gzip bytes of JavaScript and 26,148 of CSS. These figures are controlled local laboratory samples with no network or CPU throttling. They are neither Lighthouse results nor field Core Web Vitals.

Automated axe-core coverage on eleven rendered Edge destinations reported zero violations in the configured WCAG 2.x AA tag subset. It supplements keyboard and responsive checks, with screen-reader and physical-device checks still open. The local browser matrix included 320, 390, 768, 820, 1024, 1440 and 1920 px widths plus landscape at 844 × 390, with no horizontal overflow across seven representative routes. Skin and interaction verification remains subject to the hosted manual gates.

The release leaves dependency versions unchanged. The registry production dependency audit returned zero advisories at the time of review. The local runtime exposes nosniff, frame denial, a strict referrer policy and a restricted device permissions policy, and omits the framework header. Production browser source maps remain disabled. The deploy job now requires a successful CI push from the same repository on main. CSP and HSTS remain hosted-environment verification items. Preserve the approved analytics/replay scope and confirm policy and live ingestion before enabling live optional tracking.

See RELEASE_CHECKLIST.md for production gates, configuration names, press and project recording instructions, hosted verification and rollback. Release remains subject to explicit approval for 2027.

### Browser engine evidence

The standalone pass used Edge, Chromium, Firefox and Playwright WebKit. Edge exercised all 21 canonical routes. The other engines used ten representative routes and the same reduced-motion interaction walkthrough. The separate Edge journey verified the normal-motion project handoff, route edge, modified clicks, history and restoration. Earlier WebKit runs intermittently reported CSS and counter access-control errors under local interception. The focused standalone archive navigation and one full diagnostic run completed without those errors. Reproduce or rule out this behaviour on the hosted preview and physical Safari before release.

## Post-candidate corrections · Identity and IGNIS

The default Off the Clock shelf uses the existing AniList client and public configuration contract. Its GraphQL request follows `User(name: $username) { favourites { anime(page: 1, perPage: 4) { nodes { id title { english romaji } siteUrl } } } }`. The shared client also requests its existing media fields for compatible callers. The shelf preserves the order delivered by the connection and uses the returned AniList links. React Query caches the results with a 15-minute freshness window. Loading, unavailable and empty states contain no substitute titles. AniList opens recent anime and manga activity independently. Listening, Code and Presence continue to fetch on selection, and selecting the active category again returns to the favourites. [AniList Favourites](https://docs.anilist.co/reference/object/favourites) · [User reference](https://docs.anilist.co/reference/object/user)

The IGNIS WebM was correctly configured and playable. The project lacked both a custom poster and a fallback cover, so the archive and case-study media gates never mounted the player. The homepage's explicit curatorial list also omitted IGNIS. The project now uses an authentic frame from the supplied recording as its cover and appears in Selected Work. The media component distinguishes pointer-owned playback from keyboard and explicit playback so incidental pointer exit cannot cancel a keyboard-owned player. Off-screen, blur and other-player pause paths still apply. The original WebM remains unchanged.

IGNIS browser evidence includes native direct playback from the development server and the production-mode preview, plus homepage hover, archive playback, case-study keyboard focus and mobile tap. Edge reported VP9 and Opus, 2272 × 1440 dimensions, and 40.539 seconds. The real player advanced, looped and paused off-screen. A local-only dual placement of the supplied recording proved that starting a second real player paused the first. Reduced motion and emulated Data Saver left the still in place until explicit play. The browser suite verified the original WebM response, correct MIME type and byte-range support. Physical devices and other browser codecs remain separate checks.

The browser tested AniList with intercepted profile data, plus an unavailable state and on-demand Listening, Code and Presence toggles. Live owner favourites were outside local verification because the actual configuration value was left unread.

### Public music activity

Off the Clock reads `/api/music/recent` only while Listening is selected. The Pages Router endpoint returns provider-independent `ListeningTrack` records. `siteSettings.music` defines the enabled state, provider, public username, profile URL, history limit and now-playing visibility. These settings form the future CMS boundary. No new environment variables or credentials are required.

The active ListenBrainz adapter makes public, read-only requests to `/1/user/{username}/listens?count=15` and `/1/user/{username}/playing-now`. It uses the supplied titles and artist credits, and only exposes track links when the response includes a usable HTTPS origin URL. It returns up to five completed listens and an optional currently playing row. A shared per-process request and short cache avoid duplicate calls. Requests are spaced at least one second apart per process, use four-second timeouts and respect the rate-limit reset header. A client leaving the category cancels its request. Upstream work is cancelled when the last subscriber disconnects. The shelf uses a 60-second query freshness window and does not poll.

Recent entries are collapsed only when they share a recording identifier and the exact listening timestamp. Repeats with different timestamps and submissions without enough identity evidence are preserved. The playing-now response lacks a session timestamp, so a matching title or recording identifier alone does not suppress a completed listen.

The legacy Last.fm endpoint returns its unavailable response without making network requests. The unused legacy TrackCard and Last.fm library remain for their existing regression coverage. ListenBrainz failures do not activate Last.fm. Both unauthenticated public endpoints returned HTTP 200 for the configured account during local verification. The history endpoint returned 15 records and the playing-now endpoint returned an empty list in that sample.

[ListenBrainz public endpoints](https://listenbrainz.readthedocs.io/en/latest/users/api/core.html) · [Rate limits and client identification](https://listenbrainz.readthedocs.io/en/latest/users/api/index.html#rate-limiting)

Standalone production verification returned five live normalized listens. Edge Playwright verified the same text rows at 1440, 820 and 390 pixels, with no horizontal overflow, browser errors or Last.fm requests. AniList, GitHub and Discord were intercepted for category checks. A separate synthetic playing-now response verified the label, and a delayed response confirmed that leaving Listening cancels the browser request.

## I2 · Local published content foundation

`src/lib/content/domain.ts` defines schema version 1 using the existing project, profile, journey, credential, resume and technology types. `local.ts` projects repository content into that public contract. `load.ts` calls the local provider by default and validates its output before returning JSON-safe content and non-blocking diagnostics. Future provider adapters can supply the same shape or normalize their data at this boundary. No CMS integration, network fetching, editorial ISR or webhook is configured.

Project identity is seeded from the existing case-sensitive slugs and is independent of editable titles. A future adapter must carry the stable ID forward even if a route alias is introduced. The published project array preserves archive and case-study sequence. Exhibition order is a separate ID list. Existing archive Featured filtering retains its own flag. The technology projection uses existing node IDs where available and preserves the Atlas name-matching rules and original stack display strings. Unmapped labels remain displayable and appear in diagnostics. A blank optional journey organization is valid source content, and its blank optional URL is omitted from the public projection.

The projection allowlists public profile and contact details and excludes GitHub enrichment configuration, private repository URLs, explicitly non-public journey records and integration configuration. The approved frontend resume is exposed as an available PDF. The other source variants retain their authored metadata and are flagged when marked READY without an approved public file. Validation checks exact schemas, identifiers, references, enums, URL schemes, caption tags, and local asset path types. It rejects unknown fields and invalid data as a unit. Path validation establishes permitted syntax and file type. It does not prove ownership or inspect asset contents.

The project archive consumes normalized project props at build time. Case-study static path generation and the sitemap use the same loader. Case-study templates and their GitHub enrichment, the home exhibition, Identity and Tool Atlas still read existing source modules. These paths can move incrementally while preserving their layout, link, filter and transition behavior.

`snapshot.ts` parses and serializes a versioned content snapshot with generation, revision, canonical UTC timestamp, normalized content, optional commit SHA and optional per-asset integrity hashes. Serialization sorts object keys and preserves array order. Asset manifest entries carry public paths and sizes. The utility validates hash format when present. Computing and verifying actual binary hashes and requiring a complete archive manifest belong to the archive milestone. No official snapshot or release manifest was created.

Before producing a local artifact, run `node scripts/check-public-assets.mjs`. The filename-only scan rejects unapproved extensions, suspicious export names and symlinks. Normal image, font, PDF, video and caption types are allowed. The existing Search Console HTML verification filename is the explicit exception. Review unexpected names with the owner before publishing. The gate is a separate command and does not inspect contents. The previously observed streaming-history ZIP was absent from the I2 inventory. That finding does not establish the contents of older deployment artifacts.

## End of impression

The shared cobalt footer closes V3 with a printing callback. The home wordmark carries two decorative, accessibility-hidden ink layers. Fine pointer movement and recent velocity offset those layers within a five-pixel bound. Motion tokens return the ink to register on exit. The three existing strokes converge into an upward arrow on hover or keyboard focus. Back to top uses native scrolling, moves focus to the page heading, and scrolls immediately with reduced motion. Footer links and Privacy Settings remain grouped within the shared colophon. The footer styles have no consent-dependent clearance.

`src/lib/content/portfolioEdition.ts` defines the permanent edition identifier 003 and the 2027 copyright start. Static and initial hydration markup share the configured starting year. Once mounted, the footer uses the current UTC year to format the range and schedules the next January boundary that changes it. For dates beyond the browser timer limit, one timeout at a time re-arms against the same boundary. Returning to a visible page or restoring it from browser history recalculates the deadline. No annual build or source edit is required. The regression tests cover pre-launch, launch, subsequent years and rollover while the footer stays mounted.
