# Engineering learning and handoff notes

## Same-run deployment

A manual run should repeat the complete build gate at its branch SHA. Frozen pnpm installs validate both app dependencies and the pinned package manager. Use application-scoped Vitest discovery and a separate Node test command for release behavior.

## PR #5 test discovery

Local review folders under `.v3-review` contain archived dependency test suites. Use `pnpm test --dir src` to run all tracked application tests in this checkout. Run the standalone release tests separately as specified in CI. The manifest includes the V3 generation caller among centrally managed paths, so check the promotion tree against main before owner review.

A release with a deferred migration needs a server guard as well as a hidden widget. Exercise GET and POST with eligible production inputs and verify the database mock receives no calls. Use the complete working tree for review when staged and unstaged changes overlap.

A single increment can conceal a retry bug. In the original database fixture, 80 identical submissions produced the correct count but exhausted the shared network budget. Assert the replies, quota and subsequent unrelated visit too. For Playwright, an img selector resolves at runtime. Check instanceof HTMLImageElement inside the browser callback before using image-specific methods or dimensions.

Compare the source aspect ratio with the element's rendered width and height before changing object fitting. Containment exposes the frame when ratios differ. A valid gradient needs a background image or the background shorthand. Radial gradients take an origin or shape where a linear gradient can take an angle.

A client cooldown alone cannot tell whether a timed-out write committed. Persist the random token before sending and let an atomic receipt resolve retries. Scope Vitest to src in this workspace. A filename filter alone also matches historical copies. Compare computed scrollbar width with a plain native control when testing headless Firefox.

Record the first readable frame before releasing hydration scripts. A check that waits for an animation class, or restarts it for a geometry sample, misses a full-opacity frame followed by a reset. Sample computed opacity and transform through observer delivery and check the compositor recording. Test a slow approach and an instant jump separately.

Check Enter followed immediately by Tab. Deferring visibility on both edges of a native disclosure could skip a certificate link. Defer only the exit. Sample intermediate heights and the final body bounds around image decode. A stable summary with a changing image aspect ratio can still move the next row.

Compare the settled heading twice, with the mask enabled and with overflow visible. A stationary bounding box alone missed a cut descender and the leftmost pixels of a capital A. At intermediate frames, sample the fixed mask and the adjacent paragraph while checking that the inner transform actually changes.

Check inherited type rules after wrapping words. The archive used a small monospace style for all spans under its masthead. Limiting it to the direct count label keeps title words in the display face. When animating media, move the clipped still inside the frame to preserve shared-image coordinates and hit targets.

Check where a timing token is consumed before deleting a transition. The former route sheet shared its duration with the homepage imprint and controls. A one-shot observer handles scrolling within a mount. A stable page and heading key also covers remounts on Back and shared DOM nodes across case-study slugs.

Rehearse the proposed source with the base version of excluded developer settings. A green working installation can conceal lockfile and CI differences. For native disclosure keyboard checks, observe the first link and trigger focus before sending Tab.

Check the animation's actual clipping rectangle at narrow widths. A fixed viewport fall distance can leave a large sheet half empty or carry flakes through small controls. A narrow CSS track as tall as the clipped field allows transform percentages to scale with the sheet. Check clearance against the caption and button, then sample vertical positions. See [register checks](VERIFICATION.md).

Checking registration alone missed the visual weight of continuous white ink. Compare settled snow on flat tops against a bare curve and an angled stroke. At small sizes, a lower patch can collapse into its own shade. Inspect a high-density 320px and 375px capture in each engine before settling on the depth. See [verification](VERIFICATION.md).

The earlier fixed drifts could pass a visibility test while bridging empty space. Inspect the actual glyphs, including the O and the opposing edges of Y and W. Pause and seek the heading's own entrance for comparison, then resize the same document and compare the ink again. Scroll-driven effects can reject millisecond seeks. Restrict the frame check to time-based animations. See [verification](VERIFICATION.md).

Separate the season from viewport visibility. INDEX stays docked after the opening leaves the screen and reduced motion still needs static accumulation. Check the page again after the last falling animation, with the menu docked and after a preference change. The first default Playwright run reused an existing dev server and its Next overlay intercepted clicks on a simulated failed counter request. For candidate evidence, give the built app a dedicated loopback port, set both baseURL and webServer.url to it and disable server reuse. See [verification](VERIFICATION.md).

The first seasonal browser run found that an element with display none had no box for IntersectionObserver to observe. Keep the decorative layer in layout with visibility hidden and pause its child animations when inactive. Check the actual data-season value and visibility after hydration. A visibility assertion alone also misses fully clipped text, so the no-JS opening test checks the heading's computed clip-path and opacity. See [verification](VERIFICATION.md).

Learning that is useful across milestones should be recorded here with an evidence link. Implementation decisions belong in DECISIONS.md; actual check results belong in VERIFICATION.md.

- Consult installed Next.js documentation under node_modules/next/dist/docs before changing code. The Pages Router and current package versions are the contract.
- Fixed overlays can still cause geometry changes via clearance padding. The consent layout regressions and correction are documented in DESIGN.md milestones 9 and 9.1.
- Preserve the intentional poster composition using per-project fitting and independent video behavior. Real media verification requires real assets; synthetic lifecycle tests establish separate properties. See DESIGN.md and ProjectMedia tests.
- Use browser engines, reduced-motion tests, keyboard/touch checks and actual devices as separate observations. CSS and WebGL fallbacks must be exercised; modern WebKit emulation cannot establish Safari 15.
- Stable case-study slugs and normalized domain models matter when content providers change. Keep media, routing and existing display ordering stable and migrate one consumer at a time.
- A passing local or hosted build does not establish provider delivery, public alias identity or consent enforcement. Follow the release checklist and keep permissions scoped.

For new findings add the problem, observed cause, remedy or open question, and evidence. Avoid including unsupported historical claims.

A browser viewport preset does not change its engine version. Inspect compiled CSS fallbacks rather than assuming every unsupported declaration fails; on V2 Tailwind produced hex fallbacks for sampled alpha colors. Test essential SSR opacity with JavaScript disabled. Split unsupported pseudo-class selectors from essential rules, guard optional observer use, and supply native details fallback for Popover.
