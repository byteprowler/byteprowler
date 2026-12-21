# Engineering learning and handoff notes

Learning that is useful across milestones should be recorded here with an evidence link. Implementation decisions belong in DECISIONS.md; actual check results belong in VERIFICATION.md.

- Consult installed Next.js documentation under node_modules/next/dist/docs before changing code. The Pages Router and current package versions are the contract.
- Fixed overlays can still cause geometry changes via clearance padding. The consent layout regressions and correction are documented in DESIGN.md milestones 9 and 9.1.
- Preserve the intentional poster composition using per-project fitting and independent video behavior. Real media verification requires real assets; synthetic lifecycle tests establish separate properties. See DESIGN.md and ProjectMedia tests.
- Use browser engines, reduced-motion tests, keyboard/touch checks and actual devices as separate observations. CSS and WebGL fallbacks must be exercised; modern WebKit emulation cannot establish Safari 15.
- Stable case-study slugs and normalized domain models matter when content providers change. Keep media, routing and existing display ordering stable and migrate one consumer at a time.
- A passing local or hosted build does not establish provider delivery, public alias identity or consent enforcement. Follow the release checklist and keep permissions scoped.

For new findings add the problem, observed cause, remedy or open question, and evidence. Avoid including unsupported historical claims.

A browser viewport preset does not change its engine version. Inspect compiled CSS fallbacks rather than assuming every unsupported declaration fails; on V2 Tailwind produced hex fallbacks for sampled alpha colors. Test essential SSR opacity with JavaScript disabled. Split unsupported pseudo-class selectors from essential rules, guard optional observer use, and supply native details fallback for Popover.
