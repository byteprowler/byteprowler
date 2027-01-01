# Architectural decisions

## PR #5 integration

Keep the owner dispatch workflow and release controller from main. V3 retains its read-only generation CI caller. The listening API prefers an explicit ListenBrainz username, then the enabled V3 profile, with Last.fm available when ListenBrainz is unconfigured. Both UI clients retain relative listening notes. Preserve recording IDs and timestamps for deduplication so different recordings with the same title stay distinct. An upstream failure returns 503 with Retry-After so the shelf can distinguish an outage from empty history.

## Counter deferred in the proposed V3 source

Use a shared, unconditional off switch for the homepage and API. The date, consent and inherited credentials cannot enable counting. Preserve the daily counter code and migration for independent review. The dormant source requires another reviewed change before activation.

## V3 visits · retry and privilege boundaries

The primary key on Lagos date and browser digest arbitrates competing submissions. A receipt insert wins before any network budget can be charged. The limit applies to 60 fresh browser receipts per address per Lagos clock hour. An exhausted quota releases the uncounted insertion, while an accepted browser can always retrieve the total. Keep the definer inside the private schema with a pinned empty search path. Expose a service-only invoker in public. [Deployment and fallback](milestones/v3-homepage-visits.md#migration-audit-and-stop-conditions).

## V3 project posters

Size each shared media frame from the published artwork before the image loads. The painted background accepts a solid or a validated gradient, with a separate matte for a wider recording. Preserve the poster while playback starts and fade the video in place. The home and case entrance belongs to the still once on arrival. Returning from playback must not restart it.

## V3 document scrollbar and homepage visits

Use the root scrollbar with platform-native page scrolling. Stop scrollbar color inheritance at the body. Keep the control palette independent in nested lists. The consent-gated homepage counts one browser token per Lagos day with a transactional receipt, a separate source quota and a V3-only aggregate. The legacy key never selects a V3 row. [Audit and activation gates](milestones/v3-homepage-visits.md).

## V3 · First paint and editorial type

Server text ships in its final position. Initial hydration treats visible titles as read. On a new client route, the layout effect can start fresh in-view words in the same commit before paint. Offscreen titles have a 48px lead on either vertical edge. A live bounds check takes precedence over queued intersection records. A missed entrance is preferable to moving readable text backwards. Reflow retires the entrance before regrouping words. Keep the independent 16% threshold for artwork and the existing motion preference and route cleanup.

## V3 disclosure motion

Native details with a summary remain the source of truth for disclosure state. A shared inner box also handles plain-text children. The zero-to-one grid track uses intrinsic sizing, so resizing and late assets require no pixel cap or timeout. CSS transitions reverse in place. Keep the action popover and Index in overlay space so they do not displace reading content. [Visual guide and previous behaviour](milestones/disclosures.md).

The closing state defers content visibility while the track shrinks. Entry exposes focusable links immediately. If a link or button receives focus before the end, release the clipping boundary and finish the fade. Reserve the preview aspect ratio and fit the complete certificate. Older engines keep the native toggle. No motion package or second expansion state is required.

## V3 editorial motion

**Line containment supersedes the original travel.** Transforming words on a tight heading strut let the ink cross into other rows. Clipping that heading as a single rectangle still exposed collisions within the title. Use a stationary mask per visual line and move the words within it. Read the actual word rows before entry and after width or font changes. This preserves ordinary wrapping and selectable server text. Static text is the default. The press, seasonal artwork, route focus and media timing retain independent behaviour. [Dimensions and review](milestones/editorial-motion.md#line-containment).

**Portfolio expansion.** Owner review found the original movement too small and too local. Replace the 12 px heading drift with a longer, staggered lift for display type. Give story labels a shorter lateral movement to separate them from display headlines. Animate posters inside their existing frames and animate only the decorative layers of the closing wordmark. See the [route guide](milestones/editorial-motion.md).

The app now owns one observer per current path. This covers the persistent footer and changes of dynamic slug without attaching triggers to project filters or reading position. Native entry events and CSS still cover the required timing and easing. GSAP core and ScrollTrigger would add timeline management for sequences that currently need no scrubbing, pinning or playback controls.

The owner requested immediate page changes and selective type motion. Retire the decorative route sheet and the flag that suppressed it during shared project image transitions. Preserve route focus, native scrolling, image continuity, the opening and the seasonal print.

GSAP core and ScrollTrigger could coordinate a scrubbed timeline. These headings need just one viewport signal and short CSS keyframes. IntersectionObserver already serves the site's artwork and navigation. Using it here keeps the dependency graph stable and avoids a global scroll lifecycle. Render the title parts with the page so that hydration never splits or replaces text. Only the explicit line break and featured project words stagger. Ordinary section headings keep natural wrapping. [Timing and cleanup](milestones/editorial-motion.md).

## V4 proposal

**2026-12-26 · Planning only, pending owner approval.** The [product vision](PRODUCT.md#v4-vision) and [exploration stages](ROADMAP.md#v4-exploration) describe a future generation. No renderer, public name, delivery date or publishing system has been selected.

### Where the material lives

Prefer a shared scene driven by ordinary links and server-rendered content. A canvas-only interface would give precise control over every glyph but would require rebuilding selection, hit testing, focus and accessible reading. Independent effects on each page would be simpler to isolate but would lose the sense that one object carries the visitor between places. Prototype the shared approach against a static version of the same journey. Require equal task completion and measure its extra cost before choosing a library.

The owner should review the names Zero Matter, Gravitonium and Anytium for identity, originality and public use. Compare particles with a continuous surface using the same long project title. Choose the treatment that remains legible on the smallest screen and meets the frame budget. If neither passes, keep the static design and revisit the effect.

### When to introduce writing

**Recommendation: plan writing for V4 and keep blog implementation outside the V3 release.** Make the publishing decision independently of the 3D prototype.

| Option | Benefit | Cost or risk |
|---|---|---|
| Launch with V3 | Readers get useful articles earlier. The editorial layout already suits long-form reading. | New routes, navigation, metadata, content review and accessibility checks would require another candidate and verification cycle during the release hold. |
| Introduce with V4 | Writing can share the material's navigation and settle into a quiet, selectable reading surface. Time is available to prepare a credible first collection. | Delayed publication and a risk that the rendering experiment dictates the writing schedule. Protect reading with direct article URLs and a complete static view. |

Revisit when the owner has a first article set, an intended audience and a sustainable publishing cadence. If publication becomes urgent before V4, consider a separately approved post-launch V3 writing milestone with its own checks. Keep stable slugs, publication dates, canonical metadata and a plain reading layout independent of any Studio or CMS decision.

## Unstaged V3 release review

Record the full source file inventory digest relative to v3 HEAD, including the read-only pinned generation caller and excluding the developer-only origin change. Only a separately reviewed commit can become the approved source. The proposed owner squash carries the infrastructure of reviewed main and validates the application against that source. [Release gates](milestones/v3-owner-launch.md).

## V3 · Register-only snow

The owner narrowed the seasonal treatment to the Three-Plate Register. This supersedes the historical heading, rule and menu designs below. One decorative layer inside the artwork owns the clock, observer, falling particles and two New Year bursts. Its clip stops below the caption and above the sheet control. The register lines paint in front. The title entrance and native INDEX run independently.

Use small flakes with staggered starts, a gentle lateral drift and downward travel proportional to the available print height. Let them fade out within five seconds. The dense lines and seal already occupy the sheet, so leave out settled piles and input accents. Remove the unused snow mask, other layers and disclosure effects. Preserve the existing date logic, reduced motion, pause behaviour and loopback controls.

## V3 · Sparse powder on flat surfaces

The latest review supersedes the continuous white ridge and rule deposits below. Only four short, uneven areas of the glyph layer receive powder. The seats are on B, T, the first R and the second E, leaving the curves and diagonals clear. The local mask follows the width of the brand and the inherited letterforms supply contact with the ink. It is tuned for this brand and tracking. Recheck placement if either changes. Without CSS masking support the heading retains its plain ink. Neutral contact shading replaces the coloured outline. The heading still owns the entrance.

Remove the rule decorations altogether. INDEX keeps its native state, top seat and resettling transition, with two small edge deposits and two staggered grains on opening. All motion remains opt-in through the existing no-preference media query. No change to the fireworks or Lagos calendar.

## V3 seasonal refinement · Surface alignment

The screenshot review supersedes the percentage-based wordmark piles and inner menu drifts below. Use the actual brand string as decorative generated text behind the accessible heading. Inherited type, tracking and line height register the powder to the same ink. Small upward white text shadows supply the glyph outlines. A local mask varies their depth only. The h1 owns the entrance so the two layers move together and reflow in one layout pass. The ordinary heading renders independently of hydration and of the mask asset.

The native summary owns the snowcap. Its lower edge rests at the top of the floating button or the seasonal masthead rule. The open state moves three pieces past the sides and accelerates their fall. Removing accumulations from inside the menu keeps link separators clear. The Lagos clock, loopback overrides and reduced-motion policy still apply.

## 2026-12-26 · Settled hero and INDEX snow

The Lagos calendar controls persistent snow independently of animation eligibility. Preserve the five-second limit, with 23 flakes on the opening behind the text and seven inside the press, plus two January 1 bursts. Small decorative paths sit on the wordmark and rules after motion ends, including when the observer is missing. Only the seasonal decorations mount after hydration. No canvas, frame polling or additional package.

Shared INDEX uses its existing native disclosure state for a brief three-piece spill and a slow return on close. The print panel and two link rules carry small drifts. Decorative elements are outside the focus order, hidden from assistive technology and ignore pointer input. CSS opts into motion only with no-preference. The native toggle, menu dimensions, URL and focus handlers stay independent of the decoration.

## 2026-12-26 · V3 opening and winter print (local, pending owner review)

Reuse the Press CSS timings for a small ink offset on the brand and name. Keep the server-rendered text legible throughout, with the existing sheet seating below. No session flag, new animation package or loading gate. A fresh home mount plays the entrance, including a reload or a client return from a different route. Hash changes and press adjustments retain the current mount.

Use Africa/Lagos civil dates to align the annual experience with the owner's launch clock across visitor timezones. Snow runs December 24 through January 3 inclusive. January 1 adds two staggered bursts. The decorative layer is confined to the homepage press behind the SVG, clear of INDEX and editorial text. A finite five-second snowfall limits distraction and ends without a render loop. Hidden or offscreen prints pause. Missing capabilities and reduced motion leave the ordinary press. Only loopback hosts accept preview overrides.

For original rationale and implementation history consult [DESIGN.md](../DESIGN.md). This index records decisions supported by current sources or existing documented decisions.

| Decision | Evidence and implications |
|---|---|
| V3 uses Pages Router at root | src/pages/index.tsx and dynamic project/lab routes; preserve slugs and native history. |
| Editorial art direction and multiple motion styles | DESIGN.md milestones 1–7.1; retain established controls and palettes. |
| Isolated graphics and lightweight fallbacks | IdentityTriptych, identityScene, Lab components and COMPATIBILITY.md; use demand-driven resource management and fallback interactions. |
| Explicit visitor consent | Privacy, analytics and counter implementation; DESIGN.md milestone 8 and corrective milestones. Keep optional analytics disabled until consent; scope replay and reduce sensitive data. |
| Provider-neutral content boundary | src/lib/content/domain.ts, local.ts, load.ts, validate.ts, snapshot.ts; keep source fallback and stable identities. No finalized CMS provider recorded. |
| Public music provider | DESIGN.md public music activity and src/pages/api/music/recent.ts; ListenBrainz is active, legacy Last.fm disabled. |
| Compatibility baseline | COMPATIBILITY.md defines modern browser guarantees and best-effort legacy support. Physical iPhone 7 remains unverified. |
| Release isolation | AGENTS.md and RELEASE_CHECKLIST.md; main production and V3 development have separate owner-controlled release gates. Infrastructure worktree and Studio remain independent. |
| Verification asset | public/google1ab91fb4cfeffaae.html and release checklist; preserve exact public route and exclude it from sitemap. |

For significant future changes append the date/version, decision, reason, alternatives considered, consequences, evidence and approval status. Distinguish proposal from acceptance and supersession.

Permanent generation-wide compatibility policy: upstream-supported modern baseline, Safari 15.8 best-effort legacy enhancement, essential content visible pre-hydration, native alternatives when browser APIs are missing, and physical-device verification before claims. V2 source audit confirmed opacity-zero SSR and boot dependency; corrected in a detached candidate to preserve version refs and release PR.
