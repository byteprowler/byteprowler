# Product and architecture

ByteProwler is Joshua Ogo's personal developer portfolio. V3 is the Creative Developer Edition intended for the owner's third year as a frontend developer. Each generation represents its own design and career context. The public portfolio and future independent content administration product have separate responsibilities.

## Requirements

- The V3 homepage lives at / with the Three-Plate Press, interactive exhibition, Identity, capabilities, Creative Lab and Contact.
- Preserve real project content, stable case-study slugs, functional links and media, professional information and credentials. Use verified records and clearly handle missing media or integrations.
- Maintain native scrolling, keyboard and touch operation, reduced motion, navigation/history/focus restoration and meaningful static fallbacks.
- Preserve consent enforcement, the Google verification asset and existing integration contracts.
- Follow [DESIGN.md](../DESIGN.md) for the editorial Paper, Ink and Clay art direction and [COMPATIBILITY.md](../COMPATIBILITY.md) for the declared browser baseline. Graphics should have purposeful interaction and bounded resource use.
- No production release or infrastructure change without separate owner approval. V4 and CMS migration are separate initiatives. The owner has specified a zero-additional-recurring-cost infrastructure budget.

## Architecture map

| Area | Sources |
|---|---|
| Next.js Pages Router | src/pages, _app.tsx, _document.tsx; index, portfolio, tech-arsenal, projects/[slug], lab/[slug], privacy, 404; design-system development showcase; sitemap and robots routes |
| Shared navigation and layout | src/components/layout, PortfolioIndex, RouteFocus, RouteMotion, Privacy, Colophon |
| Opening and projects | src/components/sections/RegistrationPress.tsx, src/components/exhibition, src/styles |
| Identity and Lab | IdentityTriptych.tsx, src/components/identity, src/components/lab; isolated spatial rendering, SVG/CSS and experiment-specific motion |
| Reusable controls | src/components/v3; Controls, Selection, Disclosure and Overlays |
| Content | src/lib/content; domain, local provider, validation, load, snapshots; existing typed content modules; partial provider adoption |
| Integrations | src/pages/api; contact, GitHub, Discord, music, legacy Last.fm and view count; AniList and PostHog clients in src/lib |
| Data and media | public, emails, supabase/migrations; public assets and two tracked visitor-counter migrations |
| Toolchain | Next.js 16.4.6, React 19.2.3, TypeScript, pnpm, Tailwind 4, Motion/Framer Motion, Three.js 0.184.0, React Query, Vitest; working tree adds Playwright 1.66.1 |
| Deployment | next.config.mjs standalone output, vercel.json, .github/workflows; release engineering is separately owned |

Consult [environment contracts](../ENVIRONMENT-SETUP.md), [analytics](../POSTHOG-SETUP.md), [security audit](../SECURITY-AUDIT.md), [SEO audit](../SEO-AUDIT.md) and [release checklist](../RELEASE_CHECKLIST.md) for detailed contracts. Never copy credentials into documentation.
