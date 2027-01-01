# ByteProwler V3 release checklist

V3 is a candidate for the planned 2027 release and represents Joshua Ogo's third year as a frontend developer. V2 remains the public portfolio until explicit approval. Treat the local standalone build, an independent hosted preview and the later production promotion as separate checkpoints.

## Release blockers and ownership

**Hold · 31 December 2026.** The counter exception awaits explicit owner approval. Follow the [owner handoff](docs/milestones/v3-owner-launch.md) and [source manifest](docs/milestones/v3-candidate.json). The target is an owner squash of a dedicated protected promotion PR on 31 December 2026 at 23:00 UTC. Keep infrastructure PR #2 draft and authority paused. Confirm V1 publish protection and isolation of the current main publisher first. A prior rehearsal covers an older revision.

1. Confirm the official HTTPS origin, whether V3 will take over the current V2 hostname, and the matching Search Console property. The local canonical fallback is the existing public origin. Configure `NEXT_PUBLIC_SITE_URL` with the approved canonical origin before compiling the release.
2. Confirm the policy's formal operator identity and privacy contact, hosting region, retention periods, actual processors and jurisdiction-specific wording. Review the public policy against the approved production configuration. The technical consent checks provide no regulatory determination.
3. Run the manual accessibility and physical-device release gates below. Resolve task-blocking issues and complete a hosted preview smoke check before assigning the public domain.
4. Verify live contact delivery and each enabled live service in an authorized environment. Keep optional PostHog off through release unless the scoped live verification passes. The current code also restricts analytics to the existing production hostname, which must be revisited if the confirmed hostname differs.
5. Re-run dependency advisories, provider compatibility checks and the final audit near the 2027 release date. Save the exact V2 deployment identifier and confirm rollback access before promotion.

## Owner confirmations and optional assets

Confirm the official profile, timeline wording, employment descriptions, project statuses, live URLs and credentials shown in the portfolio against your current records. Verify the front-end résumé PDF remains current, decide whether to supply additional Resume Protocol variants and confirm whether listed case-study links and assets may remain public. Existing editorial claims and numbers are content supplied by the repository and were not independently substantiated. Genuine project recordings and additional resume variants are optional when the current fallbacks are acceptable.

## Runtime contracts and hosted validation

| Area | Configuration names and verification |
| --- | --- |
| SEO and preview | `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_VERCEL_ENV`. Confirm canonical and paired sitemap entries, preview noindex, production indexing and valid TLS. |
| PostHog | `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST`. Confirm project and ingestion origin, project recording configuration, and the boundary test below. |
| Visit counter | Record the [owner exception](docs/milestones/v3-owner-launch.md#owner-exception-pending) on the reviewed SHA. Verify no badge or request even with consent and null GET/POST. Defer migration, hosted rehearsal and credentials to the [separate rollout](docs/milestones/v3-homepage-visits.md). |
| Contact | `NEXT_PUBLIC_CONTACT_API_URL`, `CONTACT_TO_EMAIL`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `RESEND_TO_EMAIL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_TO`. Verify a synthetic delivery to an approved inbox, duplicate handling, unavailable delivery feedback and retention. The browser route has client validation and a submission guard. The local API validates input and returns separate method and unavailable responses. |
| Signals | `GITHUB_USERNAME`, `NEXT_PUBLIC_DISCORD_USER_ID`, `NEXT_PUBLIC_ANILIST_USERNAME`. Exercise success, rate limits or timeouts, unavailable states and cache behaviour. GitHub profile and repo have five-second server limits and safe fallback responses. Check other integrations on demand through the personal shelf. |
| Resume and links | Open the public résumé PDF and credential documents, test the role-based fallback, and verify external project links against the intended destinations. Actual external projects and private provider settings require separate verification. |

Keep configuration values in the hosting provider. Use server-side storage for server credentials. The browser receives the existing public configuration contracts only.

## Hosted preview, production promotion and rollback

1. Open an independent protected preview from the approved V3 commit after authorization. Keep V2 on its current origin, preview analytics disabled, and verify `X-Robots-Tag` and the page-level noindex directive on the preview itself. A noindex directive and preview access protection serve different purposes. [Vercel response headers](https://vercel.com/docs/headers/response-headers)
2. Verify the provider can run the Pages Router build, static assets, API routes, revalidation and the generated 404. Use the project workflow's Node version for this hosted check. For a standalone deployment copy `public` and `.next/static` beside the generated server as documented by Next.js. Confirm the build with actual target environment names and provider constraints. The V3 copy of the deploy workflow only accepts successful CI resulting from a push to `main` in this repository. Use an independently authorized preview procedure for V3. [Next.js standalone output](https://nextjs.org/docs/app/api-reference/config/next-config-js/output)
3. Verify the security headers on the hosted domain, review CSP in report-only mode against the actual media, analytics and API origins, and confirm HSTS at the HTTPS edge. Resolve any confirmed unsafe requests before enforcing a policy. Verify static maps, development endpoints and public configuration exposure using the deployed artifact.
4. Obtain explicit release approval, retain the exact known-good V2 deployment, and separately authorize V3 production promotion. Check indexing directives, canonical domain, cached assets, Search Console file, Contact, analytics and absence of visit requests immediately after promotion. [Vercel promotion](https://vercel.com/docs/deployments/promoting-a-deployment)
5. If critical issues appear, use the provider rollback control to reassign the production domain to the confirmed V2 deployment. Then check production routes, indexing and delivery. Preserve the V3 artifact and logs for diagnosis. [Vercel Instant Rollback](https://vercel.com/docs/instant-rollback)
6. For future archiving, retain exact immutable release commits and a dependency lockfile per generation. With separate approval, keep read-only captures on isolated archive origins and decline indexing for duplicates when appropriate. No archive UI or V4 work is part of this release.

## Google Search Console

After the approved deployment, open Search Console for the exact HTTPS URL-prefix property and choose HTML file verification. Confirm that the root URL `/google1ab91fb4cfeffaae.html` returns HTTP 200 with the exact supplied text from a signed-out browser, without a redirect. Select Verify and retain the file afterward. Submit the production sitemap separately. A Domain property uses a DNS verification method. Ownership has not been verified by this local review. [Google Search Console verification instructions](https://support.google.com/webmasters/answer/9008080?hl=en)

## Authorized PostHog live check

Use a dedicated test project or another explicitly approved destination and a fresh browser. Inspect DevTools requests and storage before consent, after rejection and revisit, after analytics-only acceptance, and after the separate replay grant. Confirm only canonical allowlisted page and deliberate action events arrive. Check that the analytics-only grant never starts replay. With replay granted, test a clean homepage session, then leave for Contact, add synthetic text and query markers, and verify neither their contents nor those routes appear in replay. Withdraw from another tab and confirm subsequent telemetry stops and browser visit storage clears. Previously received data can remain with PostHog. A configuration request already dispatched before withdrawal may finish. Confirm the hosted snapshot ingress against the pinned SDK envelope documented in DESIGN.md. Return the test project's retention and hosting settings for the policy review.

## Device and assistive technology gates

Compatibility regression commands, the declared browser baseline, and the physical-device checklist live in `COMPATIBILITY.md`. Physical iPhone 7 (iOS 15.x) compatibility is **UNVERIFIED** until that device is tested. Playwright WebKit is not evidence for Safari 15 or Safari 16.4. The scheduled deployment configuration and `infra/release-engineering` stay isolated from compatibility work until the owner reviews them. Do not change the scheduled deployment date from this checklist.

- On actual narrow iPhone and Android devices and a desktop, cover portrait, landscape, notches and browser toolbar changes. Check the Press tap and drag alternatives, Index, archive filters, Atlas dropdown position, Lab touch controls, Contact validation, layout isolation and reduced motion. Check a real Safari instance separately from Playwright WebKit.
- In NVDA with Firefox or Chromium and VoiceOver with Safari, follow headings and landmarks, open and escape INDEX, read the privacy notice and preference descriptions, verify focus return from dialogs, and test active options in the Atlas dropdown and combobox. Complete Contact with invalid then synthetic valid input, check status announcements and try Resume Protocol. Check 200% zoom, accessible contrast and visible focus under each chapter palette. Use WCAG 2.2 AA as the target. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- Re-run Lighthouse on the protected production-like preview with repeatable throttling. Gather field Core Web Vitals only after sufficient real traffic and under the approved privacy setup.

## Project recordings

Use one directory `public/projects/recordings/<slug>/` per supplied project. Provide `preview.webm` and/or `preview.mp4`, optional `poster.webp` and optional language-labelled captions such as `captions-en.vtt`. Only register assets received from the owner. Add the available sources, poster with descriptive alt text, language and labels, and optional loop setting to the matching `previewVideo` entry in `src/lib/content/projects.ts`. Static images remain the fallback.

Optional recordings are still outstanding for these public slugs: `prowlerpos`, `email-template`, `byteprowler-portfolio`, `giveroll`, `quickgas-admin-portal`, `A-slime-s-guide-to-Elysium`, `mentorled-landing`, `mentorled-admin`, `mentorled-multi-step-form`, `mentorled-product-showcase`, `de-clothing`, `jlpowertools`, and `prowlx`. Test each supplied asset with hover, keyboard, touch, reduced motion, visibility pause, one-player enforcement and playback failure. The component tests simulate the media lifecycle. IGNIS also has a genuine local browser verification, detailed below.

## Completed local checks

- The Next.js production build completed and the standalone server served the candidate using synthetic configuration.
- ESLint, TypeScript, and 95 automated tests passed, including one new preview-indexing regression.
- Edge audited all 21 canonical routes plus the custom 404 and the disabled showcase. The local link and asset review also checked 25 internal destinations and nine referenced image or document assets. The external project and social URL inventory is an input to the hosted link check.
- The Search Console response was an exact 53-byte HTTP 200 document with no redirect or consent dependency and was absent from the sitemap. The API routes returned noindex headers. Local Contact showed HTTP 405 for GET and HTTP 400 for missing fields, while the unconfigured counter returned HTTP 503.
- The browser journey suite covered archive and case-study history, scroll and focus restoration, the shared project image transition, Atlas selections, Lab controls, Resume Protocol, and stubbed Contact receipt and error states. Tablet and mobile checks used browser emulation.
- All 11 intercepted privacy scenarios passed on standalone. All 96 privacy layout combinations passed on the candidate build. No credentials or real analytics were used for these tests.
- The registry returned zero production dependency advisories at audit time. Packages remain unchanged. Recheck at release.

## Non-blocking follow-up

Add genuine project recordings as supplied, then exercise actual browser playback for each recording. Continue collecting field performance evidence after the authorized release.

## Environment-dependent verification and browser risk

The release review includes a clean full Playwright WebKit standalone run and a clean focused archive navigation, alongside earlier runs that intermittently logged stylesheet or counter access-control errors. Treat Safari and hosted WebKit as a release gate. Verify early route changes, Back and Forward and applied widget styles with the console open, then investigate any recurring errors before promotion. A physical Safari device, manual assistive technology, a real hosted deployment, live PostHog/Supabase/contact and field performance remain unverified.

## Post-candidate corrections

IGNIS uses the supplied `public/projects/ignis/preview.webm`. Retain that recording as supplied. Its separate `poster.webp` is a frame extracted from the recording, cropped below the browser chrome, and assigned as the existing project cover. This makes it available to the featured, archive and case-study players without requiring an optional video-specific poster. Local Edge decoded the VP9 video and Opus audio track, reported 2272 × 1440 video at 40.539 seconds, and advanced playback. Verify real-device codec coverage and the hosted response again when preparing the public release.

The Identity shelf requests only page one of the configured AniList profile's anime favourites, four per page, until a visitor selects a source. Review the actual profile on the authorized hosted preview. Local AniList browser tests intercepted the published GraphQL contract with fixture data and checked order, links, activity separation and cache reuse.

Local browser coverage now includes desktop hover and keyboard playback, archive selection, looping, off-screen pausing, and explicit tap on an emulated phone in reduced-motion mode. Emulated Data Saver suppresses hover playback. One-player enforcement was verified with two instances of the actual IGNIS file on a local-only fixture route.

### Music provider check

- Listening uses the public ListenBrainz account configured in `siteSettings.music`. No token, paid subscription or CMS setup is required. Last.fm is disabled and has no automatic fallback.
- Verify `/api/music/recent` through Identity → Off the Clock → Listening. Confirm the profile link, up to five completed listens and an optional Now playing row when ListenBrainz reports active playback. Switch categories and verify the default AniList favourites remain available.
- A local unauthenticated API check returned HTTP 200 for both ListenBrainz endpoints. Recent history was populated. Retest live now-playing on an authorized preview while the owner's player sends a playing-now notification.
- The service uses a short per-process cache and upstream request coalescing, honours rate-limit reset headers and conservatively deduplicates exact-timestamp records with shared recording IDs. Check provider behaviour from the intended production host, where separate runtime instances may have separate caches.
