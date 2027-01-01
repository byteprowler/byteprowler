# V3 disclosure motion

## Visual review

Press Enter or Space on the focused summary or tap its row. Watch the vertical stroke rotate into the horizontal one in 280 ms. The panel grows to its own height in 300 ms as the contents fade over 260 ms. Reverse the motion partway through, then try moving between rows and resizing the viewport. A fully open row should show all text, links and media.

| Where to look | Before | What to check now |
|---|---|---|
| **/portfolio#roadmap** → Career chapters | Seven instant entries with a switching +/− glyph | The period and title stay put. The text folds underneath. Opening another chapter closes the previous one, even across phases on browsers supporting details name groups. The third phase has no public entries. |
| **/portfolio#certifications** → Credentials | Three instant entries with the same glyph swap | Descriptions, document links and images fold together. Images reserve their slot while loading. A chapter and a credential can stay open independently. Try pressing Tab immediately after opening a credential. |
| **/privacy** → Privacy settings → **Necessary storage** | Instant native storage explanation inside the dialog | Expand the note above the analytics switches. The same dialog opens from the shared footer and the notice's Customize preferences action. Opening the note leaves privacy choices alone. |
| **/design-system** → Overlays and reading → **Show construction notes** | Instant shared accordion | Same inline treatment as the storage note. This page is available in local development only and returns 404 in production. |
| **/design-system** → same section → **Sample actions** | The native popover used an opening wipe and instant exit. The inline fallback opened and closed instantly. | The top-layer popover reveals and fades in 300 ms, with exit motion where the browser can keep the overlay visible. Check Escape and focus return. Without the Popover API the server fallback uses the same folding panel and plus/minus. |
| **Index** at the top of V3 pages or in the floating slot | Already animated a 460 ms reveal, 220 ms exit and 280 ms indicator. | The two-way wipe takes 300 ms and the menu fades for 280 ms. The original plus and minus stay. Check outside dismissal, Escape, focus restoration, short landscape screens and touch navigation. The overlay keeps its available-height calculation and internal scroll. |

### All ten About rows, in display order

**Foundations**

- 2024 Frontend Foundation
- 2025 React and Next.js Growth
- August 2025 Frontend Apprenticeship
- January 2026 - July 2026 Frontend Developer Intern

**Practice**

- Active Freelance / Independent Builds
- 2026 Byteprowler v2 Revamp
- June 2026 - Present Fullstack Expansion

**Credentials**

- Univelcity  ·  2024 Frontend Web Developer
- MentorLed  ·  2025 Junior Frontend Engineer
- Univelcity  ·  2024 Backend Web Developer

The same Index is mounted on Home, About, the tool atlas, privacy, project archive, project stories, Lab, experiment rooms and the custom 404. The same footer provides the preferences shortcut.

## Behaviour and fallback

Native details and summary own focus, keyboard activation, expanded state and the two named groups. The rotating strokes have no spoken text. The summary remains available throughout entry and exit. A CSS grid row moves from zero to the full height of its contents. A zero minimum on the inner panel keeps padding inside the animated region. Content visibility is deferred only while closing. Keyboard focus entering an open panel exposes its complete focus ring.

Reverse directions without waiting for the previous transition. CSS reverses from the current state without a timer or stored pixel limit. With reduced motion, panels and indicators settle immediately. Engines without the required details content selector and discrete transitions retain the platform toggle. With scripting disabled, the portfolio rows and Index remain native. The privacy dialog still requires its existing script.

## Other controls audited

The route and component search covered native elements, wrappers, expanded state, conditional panels, FAQs and read-more patterns. V3 has no separate FAQ. The atlas and development specimens' selects and comboboxes already reveal listboxes with a short clip, fade and chevron. They keep their own aria-expanded, filtering and arrow-key logic. Tabs, shelf choices, the tool inspector and project preview switch a selection. Modals and drawers own focus and dismissal. The older Navbar's animated mobile dropdown is outside the V3 route tree.

[Checks and limitations](../VERIFICATION.md#v3-disclosure-motion) · [Editorial motion](editorial-motion.md)
