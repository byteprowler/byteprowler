# Roadmap

The chronological creative milestone record is [DESIGN.md](../DESIGN.md). [Milestone index](milestones/README.md) maps that preserved history to current work. The owner approved Milestones 1–10 and corrective checkpoints in the prior development conversation. This is historical owner acceptance; the current continuity audit does not independently rerun those checks.

## Active and pending

Confirm the [V3 counter launch gates](milestones/v3-homepage-visits.md) and native document scrollbar on the owner's devices before promotion. The new count starts independently of V2.

The [owner launch review](milestones/v3-owner-launch.md) is on hold pending source authorization, hosted checks, V1 protection and independent review of the protected promotion.

| Work | State |
|---|---|
| V3 editorial motion | [Portfolio-wide display type, project stills and footer registration](milestones/editorial-motion.md). Owner review of the expanded timing and device checks pending. |
| V3 disclosures | [Career chapters, credentials, privacy note, Index and development examples](milestones/disclosures.md). Local checks complete. Owner review and physical device checks pending. |
| Project continuity | Current documentation milestone; see [STATUS](STATUS.md). |
| V3 opening and seasonal motion | [Press-only snow and January 1 preview](milestones/seasonal-print.md) ready for owner review. Verify physical devices and a fresh final candidate SHA. See [status](STATUS.md). |
| V3 launch | Release candidate remains subject to hosted, owner, accessibility and device gates in [RELEASE_CHECKLIST](../RELEASE_CHECKLIST.md). Intended New Year 2027 launch was recorded by the owner; actual launch status requires fresh hosted verification. |
| Content infrastructure | I1 audit and I2 local provider foundation precede independent Studio and CMS migration. Provider choice, media migration, publishing/revalidation, historical snapshots and release administration remain separate approval checkpoints. |
| Release engineering | Separate infra/release-engineering worktree and PR #2; owner approval is mandatory for infrastructure changes. |
| V4 · Living material | [Proposed concept](PRODUCT.md#v4-vision). Owner review precedes any prototype. No delivery date or release dependency. |

Do not reopen accepted creative milestones absent a confirmed regression or owner request. Treat current defects, verification gaps and owner decisions as explicit tasks, not as completed roadmap items.

## V4 exploration

**Writing recommendation:** reserve the blog for V4. Review publication timing separately if articles are ready earlier. See [V3 and V4 tradeoffs](DECISIONS.md#when-to-introduce-writing).

**Proposed concept only.** The visitor starts with a full-viewport 3D blank canvas. One material gathers into the portfolio, changes shape as the visitor navigates and settles around content while they read. The [product proposal](PRODUCT.md#v4-vision) describes the interaction and rendering options. The [decision record](DECISIONS.md#v4-proposal) covers open choices and the writing recommendation.

These stages describe possible future work. Each requires evidence before expanding scope. V3 retains its separate owner merge target of **31 December 2026, 23:00 UTC** (1 January 2027, 00:00 Africa/Lagos). Neither V4 nor a blog is a V3 launch gate.

| Proposed stage | Question to answer | Evidence to proceed |
|---|---|---|
| 1. Material study | Can a single mass gather into a readable name, split into links and dissolve back into the same mass? | Compare a particle study and a continuous surface on desktop and a modest phone. Review still frames, motion, cost and an original visual direction with the owner. |
| 2. Navigation prototype | Can visitors find Work and Contact without learning a gesture? | Demonstrate one continuous transition, an interrupted selection and an instant static equivalent. Check keyboard, touch, focus, history and a shared URL. |
| 3. One real case study | Can the material frame actual work without interrupting reading? | Use an existing long title, real media and a missing-media case. Open directly, read, return to the same item, then repeat with WebGL disabled and with context loss mid-transition. |
| 4. Device and motion review | Which devices sustain the effect comfortably? | Record the budgets below for each tier. Reject expensive effects or use the static composition on devices that miss the limits. Review legibility and motion comfort with users before expanding. |
| 5. Full portfolio integration | Can the system serve the whole portfolio? | Exercise identity, work index, case studies, capabilities, experiments, contact, privacy and error states. Compare URLs, content, consent and task completion across modes. Require owner acceptance and a separate release review. |

## Proposed acceptance criteria

### Reading and operation

- Open a project from a cold link, return to the index and reach contact with keyboard alone, touch alone and a screen reader. Verify a skip link, logical heading order, visible focus, correct route announcements and restored scroll position. Provide a single-action alternative to every drag, hover or spatial gesture.
- Require at least 4.5:1 contrast for ordinary text and 3:1 for large text, focus indicators and essential control boundaries against the worst frame. Test 200% text resize and reflow at 320 CSS pixels in both spatial and static views. No clipped copy, obscured focus or forced horizontal reading.
- Reduced motion and a persistent plain-view choice must immediately stop morphs, parallax, camera travel and idle motion. Test preference changes during a transition. Retain the same selected project, focus and reading position.
- Apply [the permanent compatibility policy](../COMPATIBILITY.md). Exercise current Chromium, Firefox and WebKit plus native Safari on macOS and iOS. Test narrow portrait and landscape, no JavaScript, missing optional APIs, blocked assets, failed GPU initialization and context loss. Record versions, device, route, interaction and gaps. Safari 15 remains best effort. A physical iPhone 7 requires its own evidence.

### Performance budgets for exploration

These are proposed limits. Establish a static control and agree on representative phone and desktop models before the first comparison.

| Measure | Proposed limit and response |
|---|---|
| First visit | Zero renderer bytes on the critical reading path. Cap the first optional scene at 250 KiB compressed in total, including runtime, shaders and assets. Check a cold network trace. Offer plain view if the scene exceeds the cap. |
| Page experience | Target p75 LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1 separately on mobile and desktop. Compare cold loads and interactions against the static control. Label lab samples separately until representative field data exists. |
| Active rendering | Target 60 fps on desktop and 30 fps on mobile. During 30 seconds of navigation and selection, measure p95 frame intervals against 16.7 ms and 33.4 ms respectively. Lower resolution and complexity after two consecutive over-budget two-second samples. Switch to static if the lowest tier still misses. |
| Idle and recovery | Zero scene frames while hidden, offscreen or settled. After ten index → project → back cycles, require one renderer at most, no accumulating listeners or growth in live texture and buffer counts after cleanup. Repeat after five minutes of use to expose heat-related slowdown. |

### Owner review and risks

Decide whether visitors can identify the next action on first sight, which material name and visual language feel original, how much depth is comfortable and whether writing belongs in the first V4 scope. Long titles and translated labels can break a shape. Test real copy early and let text determine the surface size. If the prototype obscures actions, triggers discomfort or exceeds the phone budget, simplify it before adding routes. A static portfolio remains a complete delivery option.
