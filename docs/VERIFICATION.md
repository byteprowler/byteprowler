# Verification record

## V3 document scrolling and homepage counter

Unstaged v3 at ec2fffd53343f685eec0a3e07417b01a73912053. [Policy, audit, local preview, exclusion and owner launch checks](milestones/v3-homepage-visits.md). The screenshot number 309 was a test fixture for layout and legacy preservation. No hosted count, credentials, environment or database was changed.

- Production build passed twice with 26 pages, including the final caption size. Targeted ESLint passed. Vitest scoped to src passed all 156 tests across 24 files. Earlier unscoped runs found historical review copies and were stopped. Checks cover consent, storage cleanup, React Strict Mode, failed writes with the same token, exclusion cookie, malformed requests, hostile origins, server-only gates, bot and prefetch signals, unavailable storage service, keyed hashing and the exact launch boundary. No counter secret name, service key name or write RPC reference appeared in the compiled static client chunks.
- Applied just the proposed migration inside a temporary loopback PostgreSQL 17.5 database with simulated Supabase roles. The seeded legacy total stayed at 309, the new singleton began at zero. A pool of 16 connections submitted 32 parallel copies of one browser receipt with different sources and produced exactly one increment. Forty distinct browsers on one source took the total to 41. Of 48 more parallel submissions there, 20 were accepted and the rest were capped at 61 total. Further attempts returned NULL. Anonymous execution failed with 42501. Service-role reading and duplicate submission worked. The cluster was stopped. Hosted Supabase grants, PostgREST and Vercel headers need owner verification.
- 12 focused checks passed on a standalone loopback production build with Preview environment and database credentials disabled, four per engine. Chromium 161.0.8219.4 and WebKit 27.2 exposed a cobalt 8px thumb, cream track and hidden buttons. Chromium forced colors restored native styles. Firefox 162.0.1 applied both standard colors and declared thin. Its headless harness computed none even on a plain thin control. The rerun compared against this control and checked actual scrolling. Native Firefox width, platform overlays and OS arrow rendering require manual inspection.
- Checked document styling, horizontal fit and Page Down on home, projects, a case study, Lab, tools, portfolio and privacy at 1280×640. At 568×290, the notice kept automatic overflow. Index scrolled internally to the last link, Escape restored focus. Touch-emulated navigation reached work at 375×667. Reviewed the count under the archive link with a mocked read at 390×844 and 1440×900. Production GET and POST in local Preview mode returned a null count. With isolated browser responses, a lost write reply, reload, archive link, Back and reload yielded two attempts, one distinct token and a total of one in all three engines. The preview data never reached Supabase.
- Native Safari, a physical iPhone 7, the live migration, real Vercel headers and owner browser exclusions still require direct confirmation.

## V3 first paint and editorial type

Local production build on v3 at ec2fffd53343f685eec0a3e07417b01a73912053 plus unstaged work. Build passed with 26 pages. TypeScript, targeted ESLint and git diff --check passed. The focused compatibility run passed 36 tests including reduced motion, server HTML, failed observation, heading geometry, artwork, seasonal visibility and history.

- Recorded About at 390×844 with Next scripts held after server text appeared. Before the change, Chromium painted content at 912 ms, registered the title at 1,612 ms and then applied the backwards-filled animation. The first word dropped from opacity 1 to 0.24 and moved down 9.6px. Reviewed compositor frames before, during and after the reset. After the fix the recording kept the title still. All 88 Chromium, 52 Firefox and 74 WebKit animation-frame samples had opacity 1 and no transform. The permanent test also samples a reload and jumps straight to the tools heading. Geometry tests deliberately restart motion and cannot establish first-paint behaviour alone.
- A separate local frame sweep passed at 390×844 and 1440×900 on Chromium 161.0.8219.4, Firefox 162.0.1 and WebKit 27.2. Each run sampled 101 visible word positions on 23 direct routes including home, About, tools, archive, all 15 cases, Lab and all three experiments. Instant scroll jumps, two internal experiment visits and two Back steps produced no sampled opacity reversals. Fresh experiment names moved on entry. The approach test exercises the offscreen trigger and actual stagger. The case label test uses landscape so the first label starts below the fold.
- These are local Playwright results. Native Safari, iOS 15 and a physical iPhone 7 remain unverified. The release inventory predates this change.

## V3 disclosure motion

Local v3 working tree based on ec2fffd53343f685eec0a3e07417b01a73912053, with the pre-existing unstaged changes and the new disclosure spec. Production build and TypeScript completed with 26 static pages. The controls, portfolio and spec passed targeted ESLint. Vitest reported 127 passed across 18 files. git diff --check passed.

Loopback production checks ran on Chromium 161.0.8219.4, Firefox 162.0.1 and WebKit 27.2. See the [disclosure motion guide](milestones/disclosures.md) for every row and the visual review sequence. This covers the affected surfaces locally. Hosted services and actual consent submissions were outside the review.

- **18/18 production checks.** Six instrumented runs, each visiting all seven chapters, three credentials and the storage disclosure at 390×844 and 1440×900 across three engines. These checked intermediate rendered heights and opacity, constant trigger height, content fit at rest, a burst of five spaced presses, the final open and closed states, then Index fade and Escape. The remaining twelve exercised the independent named groups, rapid state changes, Space and Enter, focus return, disabled scripting and reduced motion. The initial fixed-frame sampling could miss the first painted frame. The rerun sampled across the whole transition and checked the settled geometry.
- **18/18 additional production checks.** Touch toggles in both About groups, rotation from 375×667 to 667×375 and privacy storage at phone width, Index keyboard and touch navigation, and responsive smoke checks at 320×568, 1440×900 and 1920×1080. These were selected checks from the compatibility suite.
- **12/12 local development checks.** At 375×667 and 1440×900 in all three engines, the notes opened and closed with keys. The native action popover opened with Enter, dismissed with Escape and restored focus. Removing showPopover before hydration exercised the fallback summary, Tab to its action and Space to close it. Production intentionally returns 404 for /design-system. A first run targeted the production server and the checks were repeated on a dedicated development server.
- An early Firefox run could miss the PDF immediately after opening. Deferring content visibility only during closing fixed this case. Chromium and Firefox checked actual Tab to the PDF. Default Playwright WebKit skips plain links on Tab, including on a static page, so the WebKit test checks direct focus and its visible panel. Mobile viewport and touch simulation provide layout and input evidence. Native Safari, browser baseline versions, physical iPhone 7 and manual screen reader review are still pending.

## V3 line containment

Local v3 at ec2fffd53343f685eec0a3e07417b01a73912053, unstaged production build. TypeScript, 26 generated pages, ESLint and the targeted final spec lint passed. Served the standalone output with local static files on loopback. External and service calls in the regression suite used local fixtures. No provider action.

- The permanent compatibility spec samples the About name, the /projects/quickgas-admin-portal title and its overview label at 390×844 and 1440×900. It restarts and pauses the actual CSS effects at 0%, 25%, 50% and 100%. Under motion, the word transforms changed while the heading, individual masks and adjacent paragraph or summary retained the same rectangles. Line clipping stayed within the heading and adjacent rows stayed separate.
- Supplementary production captures paused the active words halfway at both sizes. Initial review caught flattened descenders, then a capital A at the left mask edge. On the corrected build the settled screenshot crops were byte-identical with the line masks enabled and temporarily opened at those sampled headings, 18 comparisons. The sampled midpoints were also visually inspected. Screenshot equality covered the settled state.
- At 320 px a separate check found some Lab and project names wrapping inside one word box. Lowered only the narrow minimum sizes and keep split words static at extreme zoom. A font can report scroll height beyond the painted ink. Use word box heights and rendered pixel comparisons to assess clipping.

The supplementary resize sweep covered 22 display routes per engine, starting each at 320 px then resizing to 1440 px. All 15 project slugs and the three Lab rooms were included. Checked rendered word height against row height, horizontal fit and document width. The first combined run passed 77 of 78 cases. The Firefox sweep hit the 180-second test timeout. A solo rerun on the same production output with a longer limit passed in 1.8 minutes.

Final production matrix on Chromium 161.0.8219.4, Firefox 162.0.1 and WebKit 27.2. All 69 maintained Playwright checks passed including reduced motion, no-script Home, nine responsive layouts, seasonal artwork, navigation and the new geometry regression. Extra About and project runs with scripting disabled confirmed readable names and visible copy at both widths. Additional screenshot and inventory probes were temporary review tools. Native Safari, physical iPhone 7, high-zoom assistive technology and hosted checks remain open.

## V3 portfolio motion

Working tree on v3 at ec2fffd53343f685eec0a3e07417b01a73912053. Production build including TypeScript and 26 generated pages passed. Repository lint and the final compatibility-spec lint passed. Served the standalone production output with its static and public assets on 127.0.0.1:4186. Local API fixtures and external request blocking isolated the compatibility checks.

**66/66 Playwright cases passed** in two complementary runs (39 layout, navigation and seasonal cases plus 27 motion and fallback cases) across Chromium 161.0.8219.4, Firefox 162.0.1 and WebKit 27.2. The original nine viewport checks per engine spanned 320×568 to 1920×1080 including 375×667 and 667×375.

- Verified stagger timing on Home and the archive, one-time entry, focus and Back. The mobile plate check compared the frame bounds before and after the image settled. Case study labels moved independently of paragraphs. The Lab changed rooms without replaying footer registration. Live reduced motion, missing observers, JavaScript-disabled homepage, seasonal print, touch and keyboard cases passed.
- A separate local Playwright inventory visited /portfolio#about, the tool atlas, /lab, /projects, all 15 case studies and all three Lab rooms at 320×568 per engine. Each of the 22 display titles entered, its words fit and the document stayed within one pixel of viewport width. This was a temporary geometry check with optimized image requests blocked. It measured text fit independently of image loading.

[Manual pacing guide](milestones/editorial-motion.md). These checks cover desktop browser engines and simulated viewports. Native Safari, a physical iPhone 7, manual screen-reader review and hosted verification remain open.

## V3 editorial motion

Local working tree at ec2fffd53343f685eec0a3e07417b01a73912053. Production build (26 static pages, TypeScript included) and ESLint passed. Playwright used a fresh loopback production server on port 4186, two workers, external requests blocked and local service fixtures. The server used next start with a standalone-output warning. This run exercised the compiled local site. Hosted packaging remains open.

**60/60 passed** across Chromium 161.0.8219.4, Firefox 162.0.1 and WebKit 27.2. Two complementary runs covered 39 layout, navigation and seasonal checks plus 21 editorial and fallback checks. The nine viewport sizes per engine spanned 320×568 to 1920×1080, including 375×667 and 667×375. Routes included /, /projects, a case study, /portfolio, /lab, the tool atlas, privacy and a missing route.

At 390×844 the suite observed both work lines, staggered project words, scroll re-entry, immediate archive focus and restored focus on Back. Identity responded to live reduced-motion changes. Case-study copy remained legible without IntersectionObserver. The no-JavaScript home exposed the headings and native index. Seasonal checks exercised the Lagos New Year preview, snow containment, touch, keyboard access and visibility changes. These are browser automation results. Native Safari, assistive technology and physical iPhone 7 remain unverified. [Review steps](milestones/editorial-motion.md).

## V4 documentation review

2026-12-26 · v3 at ec2fffd53343f685eec0a3e07417b01a73912053, unstaged working tree. Reviewed the proposal against [compatibility requirements](../COMPATIBILITY.md), checked relative Markdown links and headings in the five edited documents and ran a scoped Git whitespace check. Compared the working tree with the entry inventory and checked the empty index. The prior V3 manifest remains a historical snapshot.

This milestone defines future tests. No prototype, performance measurements, application build, browser runs or hosted checks were performed for V4. Earlier V3 results apply to their recorded revisions.

## 2026-12-26 · Unstaged release review

On v3 at ec2fffd53343f685eec0a3e07417b01a73912053 an isolated copy used HEAD next.config.mjs, the proposed lock, local source, tests and pinned generation caller. The original production audit failed high for DOMPurify (GHSA-hrxw-jjj6-2g2j) and flagged semver (GHSA-rfgr-cjwv-66j6). Refreshed resolutions to 3.5.2 and 6.3.2 / 7.8.6 respectively. The production audit returned zero findings. Frozen install with scripts disabled, lint, TypeScript and production build passed (26 pages). Local Node 24.11.1 and pnpm 12.14.0 produced tooling engine warnings. Recheck on hosted Node 26.

Vitest passed 136 tests across 23 files plus both AnimeFeed cases on an isolated retry after worker startup timed out. On the first compatibility run Firefox advanced from INDEX too quickly. The test now checks disclosure visibility and trigger focus before Tab. Targeted ESLint passed. Production standalone on loopback 4179, sequential worker and extended timeouts passed 51/51 on Chromium 161.0.8219.4, Firefox 162.0.1 and WebKit 27.2. Includes home entrance, seasonal clipping and calendar, reduced motion, no-script visibility, keyboard, touch and mobile layouts. Local service fixtures only. WebKit uses the documented focus accommodation.

Documentation was finalized after the build. Recheck the eventual exact SHA on hosted CI. Physical iPhone 7, native Safari, manual assistive technology, hosted Preview, live integrations, protected owner merge, promotion and rollback remain open. [Provider and owner handoff](milestones/v3-owner-launch.md).

## 2026-12-26 · Three-Plate Register only

Working tree on v3 at ec2fffd with prior edits and the [register-only revision](milestones/seasonal-print.md). Local production build including TypeScript passed with 26 generated pages. ESLint on the changed application and browser code passed. Eight of eight Lagos boundary tests passed. The date helper was preserved.

Production Playwright passed **51/51** in 2.9 minutes. Chromium 161.0.8219.4, Firefox 162.0.1 and WebKit 27.2 each passed 17 cases. Dedicated loopback 4184, no server reuse, two workers, 90-second test timeout. Existing standalone start warning observed. Temporary test config removed. Requests to outside services blocked and API calls stubbed. Repeated the nine viewport, seven route, history, fallback, no-script, keyboard and touch checks below. Assertions cover a single clipped decorative field, label and button clearance at 375px and 1355px, Align and Reset, sheet reversal, floating INDEX and archive navigation, Lagos New Year and its two bursts, visibility changes, reduced motion and the plain override.

Visually inspected Chromium production snow captures at 1355×860, 375×760 and 320×760. The field stays behind the curves with the heading, labels, controls, rules and open menu clear. Sampled the same flake at 500, 1250, 2250, 3250 and 4200 ms in the fireworks preview. Its downward offsets in CSS pixels were 12, 36, 69, 102, 134 within the 160px mobile field and 24, 75, 144, 212, 277 within the 332px desktop field. Confirmed both fireworks elements and inspected the first burst at 800ms. No buildup or control decoration. Actual Safari, physical iPhone 7, minimum releases and assistive technology checks remain outstanding. Playwright WebKit link-tabbing caveat below still applies.

## 2026-12-26 · Sparse powder and INDEX shedding

Local production preview of ec2fffd on v3 with the existing unstaged work and [powder changes](milestones/seasonal-print.md). Next build including TypeScript and 26 static pages, targeted ESLint, and all eight Lagos calendar checks passed. Playwright ran against the rebuilt site on isolated loopback port 4184 with server reuse disabled, two workers and a 90s case limit. Existing standalone startup warning observed. **51/51 passed** in 3.4 minutes, 17 per engine on Chromium 161.0.8219.4, Firefox 162.0.1 and WebKit 27.2. Repeated the compatibility coverage below, including reduced motion, fireworks, plain mode, native disclosure, keyboard and touch. Updated expectations cover bare rules and two pointer-transparent shedding elements. WebKit link focus limitation below still applies.

Compared desktop and mobile captures against the continuous treatment. Observed the smaller two patches almost disappear at phone size. Adjusted their depth and inspected 320 and 375 CSS pixels at 3× density under reduced motion in all three engines. The flat tops show separate, unequal accumulations with bare diagonal strokes, curves and letter gaps. Inspected the floating INDEX mid-fall and the clear link separators in Chromium.

On the final build, replayed and paused the existing heading animation in all three engines at 40 and 235 ms at 1355px. Resized the same document to 375px at 270 ms and compared the settled view at 5500 ms at both widths. At each sample heading and powder origins and widths agreed within one CSS pixel. Also visually checked letter contact in the captured frames. Playwright simulations leave physical iPhone 7, native Safari and minimum engine releases unverified. Local evidence only, with external services intercepted.

## 2026-12-26 · Contour and entrance correction

Local v3 at ec2fffd with the existing unstaged changes and [surface refinement](milestones/seasonal-print.md). Production build with TypeScript passed (26 static pages), as did targeted ESLint and all **51/51** production Playwright checks in 2.7 minutes. Chromium 161.0.8219.4, Firefox 162.0.1 and WebKit 27.2 passed 17 each. Used the same isolated preview settings below on 127.0.0.1:4184. The temporary config was removed. Next emitted its existing standalone start warning. No remote integrations exercised.

- Compared the supplied screenshot with local homepage snow previews. Captured 1355, 375, 320 and 767 CSS pixels in each engine with reduced motion. The first pass showed long snowy ends on the curves. Trimmed the band and reviewed the final 1355×768 and 375×740 layouts, including a round trip between widths. Inspected the curved O, angled Y and W, straight stems, letter gaps, header and open menu. Snow stayed on the ink at both widths. No isolated link or panel deposits remained.
- Replayed the production CSS imprint in Chromium. Paused at 40 and 235 ms on desktop and resized to 375px at 270 ms. The title was translating at those samples. Decorative bounds differed from heading origin and width by zero CSS pixels at all three frames and after settling at 5500 ms. Inspected the floating INDEX mid-spill. Its snow scales from the bottom and leaves the hit area clear.
- Browser assertions now check the snow text source, same heading bounds and size after resize, cap alignment to the native summary in both positions, empty menu borders, Enter, Escape, focus, touch, reduced motion, fireworks, off and no-script fallbacks. The Lagos helper was preserved. WebKit focus caveat below still applies. Physical devices, native Safari, old engines, hosted release and assistive technology await owner checks.

## 2026-12-26 · Hero and floating INDEX accumulation

Final production matrix passed 51/51 in 2.9 minutes (17 each in Chromium 161.0.8219.4, Firefox 162.0.1 and WebKit 27.2). The nine viewport and seven route checks below ran again. Seasonal cases covered 375×667 snow by touch, New Year under a fixed clock, changing motion preferences, synthetic visibility, retained wordmark and rule after falling finishes, docking, disclosure, falling fragments, link dividers, Escape and local off override. Native no-script INDEX, archive history and static enhancement fallbacks passed. The menu tests cover the running animation and static state separately. Device and hosted checks remain open.

Local v3 ec2fffd with the preceding V3 edits, existing dev-origin configuration and the [hero and menu additions](milestones/seasonal-print.md). Build, TypeScript, ESLint and compiled CSS audit passed. All eight date boundary tests passed with `pnpm exec vitest run --dir src --pool=threads --maxWorkers=1 season.test.ts`. The 138-test result below belongs to the earlier opening.

The default runner found an existing development session on 3000. Discarded that run when the development counter overlay intercepted the page. Used a temporary configuration pointing both server and client to a fresh 127.0.0.1:4184 production build with reuse disabled, two workers and a 90-second per-case limit. Next warned about the repository's next start command for standalone output. Local Playwright tests stub APIs and block external requests.

The initial focused production run passed eight of nine. In this WebKit build, Tab and Alt+Tab both focused a button after opening the floating disclosure, with identical behaviour for season=off and season=snow. Chromium and Firefox verify Tab to the first link. WebKit verifies Enter, explicitly focusing that link, then Escape and native trigger focus restoration. Direct link tabbing on physical Safari remains an open check.

Inspected Chromium captures at desktop and narrow portrait during snowfall and after settling. Adjusted the wordmark deposits to meet the letter tops and checked menu borders, cap fragments and clear link labels. At 667×375 with IntersectionObserver removed, static snow, hidden particle field, floating INDEX, Enter, Escape and focus restoration passed. At 1366×800 reviewed the revised hero and docked panel. Actual iPhone 7 and minimum-version support remain unverified.

## 2026-12-26 · V3 entrance and seasonal print

Local Windows working tree v3 ec2fffd53343f685eec0a3e07417b01a73912053 with existing next.config.mjs dev-origin edit and [seasonal changes](milestones/seasonal-print.md). Node 24.11.1, Next 16.4.6. Production build (26 static pages), TypeScript noEmit, ESLint, CSS inventory and diff whitespace check passed. The inventory counts compiled features only. Next warned about starting standalone output through next start. Evidence covers the local production build via the repository Playwright webServer on 127.0.0.1:3000, with external requests blocked and API responses stubbed.

Vitest passed **138/138 across all 24 files** with `pnpm exec vitest run --dir src --pool=threads --maxWorkers=2 --reporter=dot`, including eight annual Lagos boundary cases. Unscoped discovery was stopped after prolonged startup. Two fork workers timed out under load and an experimental shared environment produced six failures. The final run used normal per-file isolation.

First browser run passed 40/48. Six seasonal checks exposed the display-none observer issue, and two Firefox multi-route cases exceeded 30 seconds under concurrent test load. Rebuilt with the visibility fix. Final `pnpm exec playwright test --workers=2 --timeout=90000 --reporter=dot` passed **48/48** (16 each), Chromium 161.0.8219.4, Firefox 162.0.1 and WebKit 27.2.

- Responsive checks covered /, /projects, /projects/quickgas-admin-portal, /lab, /tech-arsenal, /portfolio and /privacy at 320×568, 375×667, 667×375, 390×844, 430×932, 768×1024, 1024×768, 1440×900 and 1920×1080. Also checked archive/history/404, WebGL fallback, observer fallback and reduced motion.
- At 375×667 checked no-JS heading opacity and clipping, native INDEX, simulated New Year midnight (2026-12-31 23:00 UTC), burst presence, synthetic visibility changes, live motion preference and keyboard disclosure. Local snow preview tested with touch Turn sheet and INDEX to Archive. Simulated visibility tests cover the event handler. No physical device or field GPU timing measured.
- Minimum releases, real Safari and iOS, physical iPhone 7 (reported iOS 15.8, exact patch pending), assistive technology and hosted services remain unverified. These results apply to dirty local source only. Repeat against the final SHA.

## Evidence rules

Current working-tree evidence takes precedence over historical results. Record the exact commit and dirty state, command, browser/runtime and environment, result and limitations. Distinguish synthetic or intercepted services from real integrations and browser emulation from physical devices. Never include secrets, visitor payloads or credential-bearing logs.

## Historical evidence

[DESIGN.md](../DESIGN.md) contains detailed milestone-specific results. [RELEASE_CHECKLIST.md](../RELEASE_CHECKLIST.md) records the candidate build, lint and TypeScript, 95 automated tests, 11 intercepted privacy scenarios and 96 privacy layout combinations for that checkpoint, along with later corrections and limitations. These are documented historical results rather than a fresh assertion about HEAD or the current worktree. The genuine IGNIS video and public ListenBrainz checks are recorded in DESIGN.md; new media requires its own verification.

## Current commands

- Install using the project's frozen pnpm lockfile, following the existing CI Node version.
- pnpm test (Vitest); pnpm lint; pnpm exec tsc --noEmit; pnpm build.
- node scripts/check-public-assets.mjs; node scripts/check-public-assets-fixtures.mjs; node scripts/check-secrets.mjs. Review script prerequisites and avoid inspecting actual secret-bearing files.
- scripts/check-index-height.mjs and scripts/check-privacy-layout.mjs provide dedicated browser regression checks; inspect their arguments and dependencies before running.
- In the current uncommitted compatibility setup: pnpm test:e2e:install; pnpm build; pnpm test:e2e (see COMPATIBILITY.md and playwright.config.ts). It targets Chromium, Firefox and WebKit with compatibility.spec.ts. Existing targeted e2e commands and audit:css have missing referenced files; see STATUS.md.
- Hosted production, real integration, accessibility and rollback checks follow RELEASE_CHECKLIST.md and the separate infrastructure runbook.

## Continuity audit

Read-only source, Git and documentation inventory completed. Verification of documentation includes path and cross-link checks and the final working-tree scope inspection. No application code was changed and no app test results were generated in this milestone. The current staged/unstaged application changes still require verification. No physical-device, screen-reader, live provider, release or legal-compliance claim is made.

Compatibility V2 baseline and corrected Node 26.15.1 production builds passed; corrected SSR test 1/1. Chromium 161.0.8219.4 375x667 no-JS baseline opacity 0, corrected opacity 1; legacy color-mix simulation and modern mode HTTP 200, no page errors/positive overflow. Firefox 162.0.1 and WebKit 27.2 loopback navigation failed; static compiled markup/CSS fixture heading opacity 1 and no positive overflow in both. V3 isolated TypeScript passed after snapshot completion; 129/130 tests passed, one existing staged content-list mismatch for the-maybe-files. Full physical iPhone iOS 15.8 remains unverified.

V3 production build passed (26 static pages), ESLint passed, final TypeScript passed, compiled CSS audit ran. Prior Chromium matrix 13/13; Firefox and WebKit no-JS smoke both passed. After owner commit 9b1ee41, corrected explicit project-order regression baseline; affected suites 23/23 passed. Full recheck with added 667x375 landscape ongoing.

Final V3 isolated check after project baseline reconciliation: 130/130 unit tests (23 files) and 42/42 Playwright checks (14 per engine), nine viewport references including 375x667 and 667x375, seven public routes per size, history/404, WebGL2 disabled, missing observer, reduced motion and no-JS INDEX. TypeScript, ESLint, production build and CSS feature inventory passed. Engines Chromium 161.0.8219.4, Firefox 162.0.1, WebKit 27.2; no physical iPhone or minimum browser version coverage. Only the temporary V2 harness was additionally excluded in the snapshot Vitest config.

V2 final modern-browser production retry: Chromium 3/3, Firefox and WebKit 6/6 on port 4191 following port 4190 navigation failures. Nine modes in total (static, simulated missing color-mix, modern hydrated) at 375x667. All returned HTTP 200, visible heading opacity 1, no positive overflow or uncaught errors, and boot dialog absent after initialization. Temporary runner in isolated snapshot, corrected V2 detached SSR regression also passes. Physical iPhone 7 iOS 15.8 and actual browser/patch remain unverified.
