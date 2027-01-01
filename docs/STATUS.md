# Current development handoff

## PR #5 local integration

On v3, the local merge of origin/main (732f201, PR #2) into 2cba2aa supersedes earlier draft-infrastructure notes. Both the index and working tree started clean. The seven conflicts are resolved and [local checks](VERIFICATION.md#pr-5-local-integration) passed with the recorded test discovery exclusions and Firefox retries. The merge is local pending owner authorization to push v3. Check the branch tips again before a normal push, then verify GitHub mergeability and fresh V3 and PR checks.

Production remains on hold. V3 needs its generation caller for branch CI. The release verifier requires a separate main-based promotion head with all manifest infrastructure from reviewed main, which excludes that caller. Review the exact promotion tree, independent approval, owner preflight, provider gates and valid launch window separately. Hosted state is unverified.

## Owner hold · 31 December 2026

v3 at 46983a6388b446597f8747c1b8688c26519dc20c. Five existing staged files retain additional working edits. The local corrections include poster test narrowing, disabled homepage counting, privacy copy, tests and handoff. Revised migration and untracked SQL fixture stay separate. The [candidate inventory](milestones/v3-candidate.json) describes an uncommitted tree. Local production build and 37 focused tests passed. The previous hosted failure still needs fresh CI on the corrected commit. Keep draft #2 and production on hold. Next review the separate infrastructure-only delta, legacy publisher isolation and V1 lock. [Owner exception pending](milestones/v3-owner-launch.md).

## V3 homepage visit audit and poster CI

Local v3 at 46983a6388b446597f8747c1b8688c26519dc20c. Five existing staged paths and their unstaged edits were preserved. The current worktree includes the retry and hourly limit fix, service-only invoker with private worker, production environment validation, SQL and API regressions, and a browser-side image type check with a descriptive failure. The reviewed copy includes unstaged changes and the untracked SQL test. HEAD alone does not include the full fix.

Local counter validation passed against the earlier migrations and seeded history. [Owner inventory, staging and reversal](milestones/v3-homepage-visits.md) · [Results](VERIFICATION.md#v3-homepage-visit-audit-and-poster-ci). Hold production. The owner must compare hosted metadata and grants, verify the RPC through PostgREST on a clone and approve a new complete candidate and hosted checks before rollout. Keep PR #2 in draft and the existing schedule paused.

## V3 · Project posters

Local v3 at ec2fffd. The index was empty at entry and 62 paths were staged externally during review. Keep the current working tree and index intact. The poster code and the earlier work are in that snapshot. The corrected Playwright image type guard and this handoff are newer. Review the complete working copy before preparing a candidate.

The archive, homepage and case studies share poster geometry and full artwork. See [poster verification](VERIFICATION.md#v3-project-posters). Next, review the comparisons and check the supplied WebM on native Safari and the physical iPhone 7. The earlier release inventory is stale. Production remains paused pending owner approval and fresh candidate verification.

## V3 · Document scrollbar and homepage visits

Local v3 at ec2fffd53343f685eec0a3e07417b01a73912053. Index empty. Earlier owner, editorial, seasonal, disclosure, V4 and release changes remain alongside the unstaged styles, API, counter, permission cleanup, privacy copy, tests, additive SQL and handoff docs. Root scrolling uses native cobalt and cream controls. The V3 homepage now counts opted-in browser days in Lagos from a separate zero total. Local and Preview builds stay offline for counting. See [audit, preview and owner instructions](milestones/v3-homepage-visits.md) and [production-build evidence](VERIFICATION.md#v3-document-scrolling-and-homepage-counter).

Next, the owner needs to confirm the counting definition, production hostname and data retention, authorize the isolated SQL review and later production setup, and review native Safari, physical iPhone 7 and desktop scrollbars. The previous release inventory predates this work. A new authorized SHA and hosted verification are required. Keep production paused and PR #2 in draft.

## V3 · First paint and editorial type

Local v3 at ec2fffd53343f685eec0a3e07417b01a73912053. Index empty. Reveal hook, word grouping, compatibility coverage and continuity notes are unstaged with the earlier V3, release and V4 changes. Visible server headings stay settled through hydration. New client headings can enter before paint. Scroll jumps and restored headings skip late starts. See the [review guide](milestones/editorial-motion.md) and [frame checks](VERIFICATION.md#v3-first-paint-and-editorial-type).

Next, review first visits versus internal links on native Safari and the physical iPhone 7. Owner review, a fresh authorized candidate and hosted verification remain pending. PR #2 stays in draft and production stays paused.

## V3 · Disclosure motion

Local v3 at ec2fffd53343f685eec0a3e07417b01a73912053. The index was empty at entry. The local controls, portfolio, shared navigation and test changes remain unstaged alongside the earlier release, seasonal, editorial and V4 work. See the [motion guide and row inventory](milestones/disclosures.md) and [verification](VERIFICATION.md#v3-disclosure-motion).

The native accordion now handles both About groups, the storage note, the development notes and the action fallback. The Index and sample popover keep overlay semantics. The production build passed. Check mobile density and keyboard focus on native Safari and the physical iPhone 7 next. Owner review, a separately authorized candidate, hosted evidence and the existing release gates are still pending. Keep production paused and PR #2 in draft.

## V3 · Text reveal containment

Working tree on v3 at ec2fffd53343f685eec0a3e07417b01a73912053. Index empty. Retained earlier V3, owner and V4 changes. The [motion guide](milestones/editorial-motion.md#line-containment) describes the new stationary line masks, baseline clearance and shorter travel. [Local evidence](VERIFICATION.md#v3-line-containment) covers paused production frames on About and a case study. This work postdates the original release inventory.

Next is owner review at natural scrolling speed, native Safari and real device checks including the iPhone 7, then a fresh candidate only with separate owner authorization. Keep production paused and PR #2 in draft. Release infrastructure remains independent.

## V3 · Portfolio-wide editorial motion

Local v3 at ec2fffd53343f685eec0a3e07417b01a73912053, empty index. The opening and registration press retain their timing. One path-scoped observer now covers editorial type, selected stills and the footer. [Scroll guide](milestones/editorial-motion.md) · [Production evidence](VERIFICATION.md#v3-portfolio-motion). Build, lint, 66 Playwright cases and a 22-route narrow check per engine passed. Existing local V3 and V4 edits remain unstaged. The earlier manifest predates both motion passes.

Next is owner review of the larger stagger at normal scroll speed and device review of wrapping, direct links, playback and interaction. Native Safari, assistive technology, physical phones and hosted checks remain pending. Production authority stays paused. Keep PR #2 draft and follow the [separate release handoff](milestones/v3-owner-launch.md) for a future authorized candidate.

## V3 · Editorial motion

v3 at ec2fffd53343f685eec0a3e07417b01a73912053, empty index. Existing V3, developer and V4 edits remain unstaged. Removed the route sheet and added one-time heading motion to Home, Identity and project stories. [Review guide](milestones/editorial-motion.md) · [Production checks](VERIFICATION.md#v3-editorial-motion). Build, lint and 60 Playwright checks passed. The earlier V3 candidate manifest predates these source and documentation changes.

Next is owner review of pacing and wrapping on desktop and phone, native Safari and assistive technology checks, then a separately authorized fresh candidate and [release review](milestones/v3-owner-launch.md). Keep production paused and PR #2 draft. Infrastructure stays separate.

## V4 · Proposed concept · Documentation only · 2026-12-26

Branch v3 at ec2fffd53343f685eec0a3e07417b01a73912053. The index is empty. The 12 modified and eight untracked files at entry remain in the working tree. This session updates five documentation files, including previously edited continuity records. [Vision](PRODUCT.md#v4-vision) · [Exploration stages and budgets](ROADMAP.md#v4-exploration) · [Writing tradeoffs](DECISIONS.md#when-to-introduce-writing) · [Documentation checks](VERIFICATION.md#v4-documentation-review).

Next for V4 is owner review of the concept, working names, reference devices, prototype scope and whether to reserve writing for V4. Implementation requires a separate decision. No V4 milestone gates V3.

**V3 handoff.** Keep the December 31, 2026, 23:00 UTC target, production hold and draft PR #2. The [existing manifest](milestones/v3-candidate.json) describes the earlier snapshot. This session changes four listed documents and adds a working edit to docs/PRODUCT.md, previously taken from the base. To reproduce V3, use the recorded blobs for DECISIONS, ROADMAP, STATUS and VERIFICATION and the base PRODUCT.md. Review any deliberate inclusion of later edits and regenerate the manifest before approving a changed candidate. See the [release handoff](milestones/v3-owner-launch.md) for the independent next steps.

## V3 · Owner launch review · 2026-12-26

v3 HEAD ec2fffd53343f685eec0a3e07417b01a73912053, index empty. [Unstaged candidate manifest](milestones/v3-candidate.json) includes the seasonal work, caller, audit lockfile and release records. The local next.config.mjs edit and the manifest itself are outside the candidate. No final source SHA. [Release handoff](milestones/v3-owner-launch.md) · [Verification](VERIFICATION.md).

The isolated build and 51 browser checks passed. Production remains on hold. The owner must verify Netlify protection and legacy main deployment isolation before considering the local infrastructure changes. Keep #2 draft. Final source approval, exact hosted checks, provider rehearsal, physical devices and a separate owner squash are pending. Earlier entries are chronological history.

## V3 · Snow inside the Three-Plate Register

Branch v3 at ec2fffd, index empty. The previous local entrance, date helper, tests, press and documentation work and the owner's next.config.mjs edit remain unstaged. The homepage and shared INDEX now match HEAD again. Removed the superseded untracked snow mask. SeasonalPrint, seasonal styles, the helper, calendar test and local review report are still untracked. Include these in any future candidate review.

Only the artwork carries a brief fall. The calendar and visibility logic run inside the print. All controls, headings, navigation and rules stay clear. Preserved the entrance, fireworks, Lagos window and local overrides. Build, targeted lint, eight schedule tests and 51 browser checks passed. [Preview](milestones/seasonal-print.md) · [Evidence and limitations](VERIFICATION.md).

Next is owner review on physical devices, particularly the iPhone 7, with native Safari keyboard and accessibility evidence. A fresh final candidate SHA and full release checks still require separate review. PR #2 stays draft and production authority paused. No staging, commit, push, merge, deployment, worktree or hosting change.

## V3 · Sparse powder review

Local v3 at ec2fffd with an empty staging area. Pre-existing edits, including next.config.mjs, retained. This refinement updates the homepage, shared INDEX, seasonal component, CSS, local SVG mask, compatibility checks and continuity notes. The previously listed untracked files remain unstaged. The temporary test configuration was removed. No release or remote actions.

Four uneven deposits now touch flat letter tops. Both rules stay clear. INDEX sheds two smaller grains from separate patches. Build, targeted lint, eight calendar cases and all 51 local production browser cases passed. [Visual checks and limits](VERIFICATION.md) · [Preview](milestones/seasonal-print.md). Owner review on actual devices and native Safari remains next. Keep draft PR #2 and production authority paused pending separate approval and a freshly verified candidate SHA.

## 2026-12-26 · Wordmark contour and INDEX follow-up

Local v3 at ec2fffd, empty index, prior unstaged and untracked work preserved including next.config.mjs. The homepage, SeasonalPrint, PortfolioIndex, V3 and seasonal styles, browser checks and continuity records include the follow-up. The new public/svg/snow-line.svg belongs with the previously untracked seasonal files. The verification-only configuration was removed. Separate worktrees and release infrastructure remain untouched.

Replaced fixed letter piles with glyph-aligned snow, seated the INDEX cap on its trigger and removed the inner menu deposits. Build, targeted lint and 51/51 production cases passed. [Preview checklist](milestones/seasonal-print.md) · [Resize, entrance and browser evidence](VERIFICATION.md). Next step is owner review on native Safari and actual devices, including the iPhone 7. The WebKit link-tabbing limitation and owner gates below remain. Keep PR #2 draft and production authority paused pending independent approval and verification of a fresh final candidate.

## 2026-12-26 · V3 snow on the hero and floating INDEX

Branch v3 at ec2fffd, matching cached origin/v3. Empty staging area. The owner's next.config.mjs edit and all earlier local V3 entrance, calendar, test and documentation changes are preserved. This follow-up also touches the homepage and shared PortfolioIndex. The working tree includes the seasonal component, styles, helper, unit test and milestone report as untracked files. Include them in candidate review. The V2 compatibility and release engineering worktrees are separate and untouched.

The opening now carries snow on cream paper and over the press. Drifts remain on the title, rules and shared INDEX after the five-second fall. Native open and close drive shedding and resettling. Reduced motion gets static shapes. Production build, TypeScript, lint, CSS inventory, eight schedule tests and 51/51 browser checks passed. WebKit skips anchors on Tab in both variants here. [Preview and owner review](milestones/seasonal-print.md) · [Local checks and device limits](VERIFICATION.md).

Next task is owner visual review on actual devices, including the iPhone 7, and native Safari keyboard and screen reader testing. A fresh approved candidate SHA and full release verification are required. Keep PR #2 draft and production authority paused. The prior launch target and all owner gates below still apply.

## 2026-12-26 · V3 opening and seasonal print

This entry supersedes the older Git snapshot below. Branch v3 at ec2fffd53343f685eec0a3e07417b01a73912053 matches cached origin/v3. Index empty. Preserved the pre-existing unstaged allowedDevOrigins line in next.config.mjs. Additional uncommitted work covers RegistrationPress, SeasonalPrint, season helper and styles, v3 CSS, unit and compatibility tests, this handoff, decisions, learning, verification, roadmap and milestone index/report. The compatibility and continuity files described below already exist in HEAD. The separate V2 worktree now reports fix/cross-browser.

The server-rendered opening has a readable ink entrance and the Press carries a short optional Lagos seasonal print. [Audit and local preview](milestones/seasonal-print.md). Rebuilt production, lint, TypeScript, CSS inventory, 138 isolated source tests and all 48 local browser cases passed. See [verification](VERIFICATION.md) for context and limits.

Next task is owner review of the local preview and actual device evidence, especially iPhone 7 with exact iOS patch, browser and Web Inspector logs. Keep the separate V2 review independent. Select a new final V3 candidate SHA and repeat candidate, hosted, accessibility, integration and rollback checks per RELEASE_CHECKLIST.md. Legal and provider sign-offs remain open. The intended launch is December 31, 2026 at 23:00 UTC (January 1, 2027 at 00:00 Lagos). PR #2 remains draft by instruction. Production authority is paused. No remote state was queried or changed. Release engineering, hosting and scheduling remain separately owned.

## Historical compatibility session

## Repository snapshot

- Active branch: v3; HEAD and cached origin/v3: 9b1ee413aefc44e2cb13545c9ea496cbe084cf59. Local cached main is 1eac563eb5121e7807a984c473af5f27c1737b82. Live refs and deployments were not queried in this session.
- Index empty at continuation entry. The previously staged project and validator changes were committed in 9b1ee41 by the owner or outside this compatibility session. The existing unstaged project formatting edit remains preserved.
- Existing unstaged changes at entry: .gitignore, AGENTS.md, RELEASE_CHECKLIST.md, package.json, pnpm-lock.yaml, exhibition/catalogue.ts and ui/ProjectCard.tsx (under src/components), src/lib/content/projects.ts, controls/exhibition/identity/lab/privacy/selection/v3 CSS modules under src/styles, and vitest.config.mjs.
- Existing untracked: COMPATIBILITY.md, e2e/compatibility.spec.ts, playwright.config.ts. Continuity docs and README/AGENTS additions are further unstaged documentation work. Check git status and git diff --cached before editing.
- Separate infrastructure worktree exists at C:/Users/joshu/.codex/worktrees/release-engineering/bytepr0wler. Do not change it without owner approval.

## Current milestone

Compatibility and progressive-enhancement review for V2 and V3 has completed local verification; physical-device verification and V2 integration remain owner-dependent. The accepted V3 experience remains the foundation; release engineering remains separate.

## Completed work and remaining issues

- Historical creative milestones and corrections are indexed in [milestones](milestones/README.md). I2 local provider exists with additional CMS adoption deferred.
- Current compatibility policy and release checklist require physical iPhone 7/Safari 15 verification, actual devices and assistive technology testing. Playwright WebKit does not establish old Safari compatibility.
- The compatibility review corrected the previously missing Playwright command targets and added an actual compiled CSS inventory script.
- Historical release evidence in DESIGN.md and RELEASE_CHECKLIST.md does not cover current staged and unstaged files. See [VERIFICATION](VERIFICATION.md).
- Owner decisions: release authorization and hosted baseline, privacy policy operator/retention/processors, live integrations, optional projects recordings and resume variants, CMS/provider selection. See the release checklist for details.
- Last conversation evidence identified a separate draft PR #2 and paused launch setup. The last independently observed remote main in the release discussion was 1eac563eb5121e7807a984c473af5f27c1737b82; the owner-confirmed Vercel baseline was deployment dpl_DQzYEPSudWJmvmRytmUsaPhK8vp6 from that SHA. The intended release window was 31 December 2026 at 23:00 UTC / 1 January 2027 at 00:00 Africa/Lagos. Current live deployment IDs, PR state, settings, schedule and release outcome are not independently verified here. Never infer deployment authorization from this document.

## Exact next development task

Modern browser matrix complete. Obtain the exact iOS patch/browser and Web Inspector evidence and test a physical iPhone 7. Review the detached V2 candidate before any version-branch integration. Keep release engineering separate.

Continuity audit verification: repository history, tracked paths, working-tree status, documentation headings, package scripts and test inventory reviewed. All local Markdown links in the continuity index and the tracked documentation diff check passed. Final status confirmed the same HEAD and staged paths. No application tests, builds, live integration checks or releases were performed in this documentation session.

## Compatibility investigation and targeted engineering changes

Owner confirms the iPhone 7 reports iOS 15.8; exact patch/browser app and on-device console are still missing. Framework evidence: Next.js 16.4.6 targets Safari 16.4+, Tailwind CSS 4.3.x targets Safari 16.4+, Chromium 111+, Firefox 128+. Safari 15.8 is outside these declared minimums. See COMPATIBILITY.md for permanent generation-wide policy. Physical-device cause remains unconfirmed.

V2 audit was conducted against recorded deployed source main 1eac563eb5121e7807a984c473af5f27c1737b82 (archived v2 eb05dd59b965184612c3200e368da154b988ff23 has the same inspected layout, config, CSS, boot and hero implementation). Detached isolated candidate: C:/Users/joshu/.codex/worktrees/v2-compatibility/bytepr0wler. No branch refs changed. Baseline production build passed and compiled CSS contained 266 color-mix declarations and 62 registered properties, including generated hex fallbacks and @supports guards for sampled palette utilities. Therefore unsupported features alone cannot establish the observed physical failure. V2 Hero, GlitchBrandTitle, Roadmap and Certifications rendered essential content with initial opacity zero; the boot overlay/inert path and typed tagline also depend on successful hydration. Chromium 161.0.8219.4 at 375x667 confirmed baseline no-JS heading opacity 0 and five hidden hero nodes, versus opacity 1 after hydration. No modern Chromium page errors or overflow observed.

V2 detached candidate fixes essential initial visibility while preserving transform/glitch motion, renders an initial full tagline and skips blocking boot/typing when color-mix support is unavailable, or typing with reduced motion. Corrected and baseline builds passed under temporary Node 26.15.1; corrected production HTML regression 1/1 passed. Chromium at 375x667 passed no-JS, simulated missing color-mix, and modern hydrated checks: HTTP 200, heading opacity 1, zero hidden hero nodes, zero page errors and zero horizontal overflow. Simulated legacy skipped boot. Firefox 162.0.1 loopback navigation was interrupted; WebKit 27.2 loopback timed out, including retry without interception. Both rendered the corrected actual compiled static HTML/CSS in isolated markup fixtures with opacity 1 and no positive overflow. A later full Playwright runner retry on port 4191 succeeded in Firefox and WebKit for static, simulated legacy and modern hydrated modes (6/6, superseding the port 4190 navigation failures). Combined with Chromium 3/3, corrected V2 passed all nine modern-engine browser checks at 375x667. These are not iOS 15.8 physical-device tests. V2 fix is unstaged in the detached checkout; neither main nor v2 was edited.

V3 worktree started at 6a2385c73ef915369653f8e49d9d025e17682d4e with staged projects.ts and validate.ts retained; the owner or another session subsequently committed those changes in 9b1ee413aefc44e2cb13545c9ea496cbe084cf59. Current index empty. Existing CSS fallback work preserved. New targeted fixes: Gravity exits safely to static artwork when optional observers unavailable and does not intercept scrolling in fallback; Popover uses an accessible native disclosure on engines without native Popover API (including declared Safari 16.4 baseline); separated unsupported pseudo-class selectors from essential modal/reduced-motion styling. Compatibility e2e route for Identity fixed, added missing observer/no-JavaScript coverage, and resolved test command paths. Added compiled CSS feature inventory. Verification snapshot C:/Users/joshu/.codex/worktrees/v3-compatibility-snapshot/bytepr0wler contains current files without secret-bearing configuration; temporary Node 26.15.1 used. TypeScript passed after copying the omitted tracked email templates. Unit suite 129/130, including new fallback test, with one pre-existing content expectation failure from staged the-maybe-files addition; preserve owner content and reconcile its expected list separately. The isolated production build and ESLint passed, and compiled CSS inventory reported color-mix 267, registered properties 65, relational selectors 19, dynamic viewport units 11 and overflow clip 5. Inventory counts are not a support claim.

Permanent project requirement: read COMPATIBILITY.md and AGENTS.md before changing any generation. Preserve server-rendered essentials, native navigation, feature fallback, reduced motion, touch/keyboard and cleanup; independently test target browser versions, verify on physical iPhone when available. No scheduled release files or hosting settings touched; original release PR #2 remains untouched. Exact next task following local evidence: obtain iOS patch/browser and Web Inspector logs, reproduce on physical iPhone, review detached V2 candidate before any integration, complete the modern/browser-device matrix and release review.

### Continuation evidence

The owner or another session committed the existing project addition; current HEAD and cached origin/v3 are 9b1ee413aefc44e2cb13545c9ea496cbe084cf59, index empty. The previous content expectation failure was corrected by adding the now-committed the-maybe-files slug to the existing explicit ordered baseline (no content implementation change). Focused recheck: 23/23 tests across content foundation and controls passed. The same isolated V3 production artifact includes this project and current working source; the commit advanced without changing the snapshot's effective project source. Chromium complete prior matrix 13/13 passed at eight viewport sizes plus navigation/history, WebGL fallback, reduced motion, missing observer fallback and no-JS INDEX. Firefox and WebKit both passed the V3 no-JS smoke at 375x667; current Playwright engines are Chromium 161.0.8219.4, Firefox 162.0.1, WebKit 27.2. Final post-build TypeScript passed. The expanded matrix passed 42/42: 14 checks per engine (Chromium 161.0.8219.4, Firefox 162.0.1, WebKit 27.2), covering nine viewport sizes including both iPhone 7 reference orientations, seven public routes per size, history/404, WebGL and missing observer fallback, reduced motion, and no-JavaScript native INDEX. No uncaught errors or positive overflow in checked routes. Final full unit suite 130/130 (23 files), including the committed content baseline and new popover fallback. Local build, TypeScript, ESLint and compiled CSS inventory passed. A temporary V2 runner harness was excluded from snapshot Vitest discovery; original Vitest config remained as initially found.

Final V2 retry: temporary V2 runner resides in the local isolated V3 verification snapshot (v2-browser.config.ts, v2-browser-retry.config.ts and v2-browser-check/v2.spec.ts). Initial Chromium 3/3; port 4190 Firefox/WebKit loopback transport failures, with the superseded run stopped. Retry port 4191 Firefox/WebKit 6/6, using the same corrected V2 production build. All nine modern-browser checks pass (HTTP 200, visible hero, no positive overflow/page errors, boot absent after initialization, missing-color-mix simulation). Test-only routing blocks HTTPS/API and remote image requests; no live services or physical phone verified. V2 detached source patch and SSR regression remain reviewable; public main/v2 unchanged.

End state: v3 9b1ee413aefc44e2cb13545c9ea496cbe084cf59, no staged paths, existing unstaged files plus targeted compatibility changes and docs. Infrastructure HEAD still 4fbf984c0633a151fabb70343af4d3c2c872443e; infrastructure worktree and PR #2 untouched. No commits, push, branch merge, deployment, dashboard changes or scheduling were performed by this compatibility work. Exact next task is physical iPhone 7 iOS 15.8 portrait/landscape review and Web Inspector capture; approve detached V2 changes separately before any integration. If iOS remains broken, determine whether a legacy CSS/JS delivery path or framework change is justified using that evidence.
