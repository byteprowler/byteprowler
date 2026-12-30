# Product and architecture

ByteProwler is Joshua Ogo's personal developer portfolio. V3 is the Creative Developer Edition intended for the owner's third year as a frontend developer. Each generation represents its own design and career context. The public portfolio and future independent content administration product have separate responsibilities.

## Requirements

- The V3 homepage lives at / with the Three-Plate Press, interactive exhibition, Identity, capabilities, Creative Lab and Contact.
- Preserve real project content, stable case-study slugs, functional links and media, professional information and credentials. Use verified records and clearly handle missing media or integrations.
- Maintain native scrolling, keyboard and touch operation, reduced motion, navigation/history/focus restoration and meaningful static fallbacks.
- Preserve consent enforcement, the Google verification asset and existing integration contracts.
- Follow [DESIGN.md](../DESIGN.md) for the editorial Paper, Ink and Clay art direction and [COMPATIBILITY.md](../COMPATIBILITY.md) for the declared browser baseline. Graphics should have purposeful interaction and bounded resource use.
- No production release or infrastructure change without separate owner approval. V4 and CMS migration are separate initiatives. The owner has specified a zero-additional-recurring-cost infrastructure budget.

## V4 vision

**Proposed concept for owner review.** Imagine a blank, full-viewport 3D canvas. A dark mass gathers into the letters of the owner's name. Some of it draws out into navigation. Choose Work and the same material separates into project displays. Select a project and its surface unfolds into a reading area. On Back, the edges dissolve and gather around the project the visitor just left.

The material **is the website**. Its weight, tension and ability to change form connect typography, navigation, media and controls across one continuous space. Zero Matter and Gravitonium from *Agents of S.H.I.E.L.D.* inspire the behaviour. **Zero Matter, Gravitonium and Anytium** are working names pending owner approval.

### Design principles

- Give each transformation a purpose. Gathering shows available choices, separation shows selection and settling gives the visitor a stable place to read. Keep a recognizable way home and a direct route to contact.
- Let the canvas look empty at first glance while the name, links and primary actions are already readable. Hold glyphs, touch targets and focus rings still during interaction. Stop the surrounding movement when the visitor starts reading.
- Respect the visitor's pace. A second selection can interrupt the first. A deep link opens directly into the requested content. Native scrolling, zoom, text selection, Back and Forward work throughout.

### Proposed architecture

1. **Publish usable HTML at every URL.** Keep stable project slugs and provider-neutral records. Render headings, links, media descriptions, controls and contact alternatives on the server. Give the static composition the same content and reading order. Let long pages grow past the viewport.
2. **Derive the scene from navigation.** The URL and current selection determine the destination. Map DOM text bounds and control positions to material shapes. A single optional renderer can persist across client transitions. On resize, font load or rotation, recompute the shapes from the current layout. Cancel stale transitions and preserve the active target.
3. **Form the interface with two coordinated layers.** Prototype a particle field and a deformable surface against the same silhouettes. Let the material form letter strokes, link shapes and project frames. Keep the readable foreground in real selectable HTML with one set of native controls. The canvas stays outside the accessibility tree and cannot intercept input. Focus, touch and pointer actions all update the same selection.
4. **Choose the lightest workable view.** Start with static HTML and CSS. Load the optional WebGL2 renderer after essential content is usable and only when motion and data preferences allow. Cap pixel density, reduce geometry and shader work on slow frames, and draw only while visible and changing. Missing APIs, failed imports, shader errors or lost context return immediately to the static layout. Dispose of GPU resources on exit. Allow an explicit retry without resetting the route.

The [exploration plan and budgets](ROADMAP.md#v4-exploration) govern any future prototype. Renderer choice, naming, writing and CMS adoption each need their own review. Retain the zero-additional-recurring-cost constraint.

## Architecture map

| Area | Sources |
|---|---|
| Next.js Pages Router | src/pages, _app.tsx, _document.tsx; index, portfolio, tech-arsenal, projects/[slug], lab/[slug], privacy, 404; design-system development showcase; sitemap and robots routes |
| Shared navigation and layout | src/components/layout, PortfolioIndex, RouteFocus, Privacy, Colophon |
| Editorial motion | _app.tsx owns src/lib/useEditorialReveals.ts. EditorialWords and src/styles/editorial-motion.css coordinate display type, story labels, project stills and footer ink. [Review paths](milestones/editorial-motion.md). |
| Opening and projects | src/components/sections/RegistrationPress.tsx, src/components/exhibition, src/styles |
| Identity and Lab | IdentityTriptych.tsx, src/components/identity, src/components/lab; isolated spatial rendering, SVG/CSS and experiment-specific motion |
| Reusable controls | src/components/v3; Controls, Selection, Disclosure and Overlays |
| Content | src/lib/content; domain, local provider, validation, load, snapshots; existing typed content modules; partial provider adoption |
| Integrations | src/pages/api; contact, GitHub, Discord, music, legacy Last.fm and view count; AniList and PostHog clients in src/lib |
| Data and media | public, emails, supabase/migrations; public assets, two historical count migrations and the [V3 homepage total](milestones/v3-homepage-visits.md) |
| Toolchain | Next.js 16.4.6, React 19.2.3, TypeScript, pnpm, Tailwind 4, Motion/Framer Motion, Three.js 0.184.0, React Query, Vitest; working tree adds Playwright 1.66.1 |
| Deployment | next.config.mjs standalone output, vercel.json, .github/workflows; release engineering is separately owned |

Consult [environment contracts](../ENVIRONMENT-SETUP.md), [analytics](../POSTHOG-SETUP.md), [security audit](../SECURITY-AUDIT.md), [SEO audit](../SEO-AUDIT.md) and [release checklist](../RELEASE_CHECKLIST.md) for detailed contracts. Never copy credentials into documentation.
