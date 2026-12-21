# Architectural decisions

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
