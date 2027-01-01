# V2 Cloudflare Workers • hosted trial

**Current hosting branch — https://byteprowler-v2.byteprowler.workers.dev.** This guide supersedes the original isolated trial for email and views only. The hosted Worker still needs a separately authorized release of these edits. No changes to the V3 counter, SQL or hosted configuration are part of this patch.

Branch: `hosting/v2-cloudflare`, based on the live V2 source `1eac563eb5121e7807a984c473af5f27c1737b82`. This is the deployment-linked source. The older origin/v2 tip differs. The trial preparation is local and uncommitted. **HEAD alone still points to the old source.** Verify the local files before authorizing a commit or transfer. No V3 or infrastructure files belong here.

## Contact and visitor counter on the V2 Worker

Use `pnpm run build:trial` on Linux. It still sets `NEXT_PUBLIC_V2_TRIAL=1` to hold PostHog. That flag no longer controls contact or visits. The form posts JSON directly to the original Django backend. The navbar counter uses the V2 Worker independently. The optional build switches NEXT_PUBLIC_V2_CONTACT_ENABLED and NEXT_PUBLIC_V2_COUNTER_ENABLED default to enabled. Set either to 0 and rebuild to disable that feature.

In Cloudflare Workers Builds, open byteprowler-v2 → Settings → Build → Build variables and secrets. Set **NEXT_PUBLIC_CONTACT_API_URL** to the existing V2 Django HTTPS base URL, preserving any base path and omitting /api/contact/send/. For manual builds, export the same variable in the shell before pnpm run build:trial. Next.js requires it at production build time and embeds it in the browser bundle. A runtime-only binding cannot change that bundle. Keep credentials out of this public URL. The form appends /api/contact/send/ and needs no Worker mail credentials.

### Persistent build variables

In the same **Settings → Build → Build variables and secrets** section, save these public values for the production build of byteprowler-v2. Use the existing build command `pnpm run build:trial`. Next.js embeds public values into browser JavaScript during the build. Runtime changes alone cannot refresh them. For manual local builds, store these same public settings in the worktree's ignored `.env.production.local` instead of exporting them for each shell. Cloudflare dashboard build variables apply to Workers Builds, not local Wrangler builds.

| Build variable | Value |
| --- | --- |
| NEXT_PUBLIC_ANILIST_USERNAME | Existing public AniList username, without @ or the profile URL. Both favorites and activity use it. |
| NEXT_PUBLIC_SITE_URL | https://byteprowler-v2.byteprowler.workers.dev |
| NEXT_PUBLIC_CONTACT_API_URL | Existing V2 Django base URL as above. |

The hosted Worker accepted the AniList image URL but its upstream fetch returned 403 before transformation. The same current cover loaded directly. Only validated HTTPS anime and manga cover files on s4.anilist.co load directly from the browser. Local images still go through OpenNext. To check a new build, inspect the browser network panel for direct cover requests and the public username in the AniList GraphQL variables. No additional image binding or provider setting is required.

**Backend CORS.** If needed, add https://byteprowler-v2.byteprowler.workers.dev (no trailing slash) to Django's CORS_ALLOWED_ORIGINS. At /api/contact/send/ answer the OPTIONS preflight without redirects or authentication. Allow POST and Content-Type for the JSON request. Return Access-Control-Allow-Origin matching that origin on preflight, success and error responses. The form sends no cross-origin cookies. Check with OPTIONS only before any live submission. The hosted allowlist has not been verified.

Cloudflare dashboard → Workers & Pages → **byteprowler-v2** → Settings → Variables and Secrets. Check existing names without revealing their values. Preserve unrelated bindings. The Node-compatible Worker exposes runtime bindings to the server via process.env. The image header wrapper and the analytics/preview settings require no changes.

| Worker setting | Type | Purpose |
| --- | --- | --- |
| SUPABASE_URL | Server text or secret | URL of the existing V2 Supabase project. |
| SUPABASE_SERVICE_ROLE_KEY | Secret | The V2 project's privileged server credential. Never use in client code. |
| BYTEPROWLER_VIEW_KEY | Optional server text | Match the former V2 identifier exactly. If the old V2 deployment used the built-in default, keep it unset. |
| NEXT_PUBLIC_SITE_URL | Public build setting | Use the existing HTTPS V2 Worker origin at build time for canonical links and metadata. Keep its runtime value in sync. |

The view API reads `portfolio_views` and calls the existing `record_portfolio_visit` RPC. Use the same Supabase project, row key and existing function to share V2's historic total. The Worker cannot prove which live project or customized key was used. A fresh origin has independent browser storage. The six-hour first-party token and cooldown plus the RPC's repeat-visit result still govern counts. Refreshes and internal routes read without incrementing during cooldown. Missing bindings or provider failures return 503 rather than an invented count. No database migration or SQL command is required here.

### Affected checks only

Start in a clean Linux copy without provider settings, .env or .dev.vars. The local smoke script expects an unconfigured counter and last.fm/GitHub etc. It sends no valid form and no counter increment. Check provider success with mocks only. The local runtime binding tests use a separate workerd fixture for the counter. No fixture, runtime credentials or generated Worker output belongs in a commit.

```sh
export NEXT_PUBLIC_SITE_URL='https://byteprowler-v2.byteprowler.workers.dev'
export NEXT_PUBLIC_ANILIST_USERNAME='V2CoverBuildProbe'  # local mock only
export NEXT_PUBLIC_CONTACT_API_URL=https://mail.example.invalid/backend/  # offline mock build only
pnpm install --frozen-lockfile --ignore-scripts
pnpm exec vitest run src/__tests__/unit/hosting-trial.test.ts src/__tests__/components/ContactAnalytics.test.tsx src/__tests__/unit/view-api.test.ts src/__tests__/components/ViewCounter.test.tsx --maxWorkers=2
pnpm run build:trial
pnpm run check:trial
```

The form tests mock the external POST. The local /api/contact route is outside the form delivery path. Keep live provider settings out of this rehearsal.

## Original isolation record (superseded for contact and views)

- The branch includes the seven reviewed overlay files. Before edits, the ZIP (SHA-256 `416114FA3B97450EE064E7EEB881055901EE6814F89D405BAE9AFA094CB27620`) and all seven entries matched. API behavior is deliberately different for a hosted rehearsal. Use the **trial** command for every rehearsal. A regular production build is not trial-safe.
- The original hosted rehearsal disabled email delivery and database access. Its test outcomes below describe that earlier package. Use the current activation section above when configuring those two features.
- The trial disables PostHog even if the public configuration and production hostname otherwise match. There is no analytics project, key or Vercel environment to copy. Keep Cloudflare Web Analytics auto-injection off. Worker request metrics are sufficient for hosting performance checks.
- Preserve OpenNext Pages Router support for eight APIs, robot rules and a sitemap generated on demand. Static Pages export failed on the image optimizer. Uploading only the asset directory would omit the APIs. `worker-entry.mjs` forwards the adapter exports and restores four response headers for the image route. `public/_headers` restores those headers on direct assets.
- The trial homepage is regenerated alongside client assets. Its guard now checks the build ID and contact section independently of the release switches. Keep static asset routing first.

## Linux observation record

- Production Next Webpack, type checking, 17 generated pages, standalone traces, native OpenNext bundle, local workerd and Wrangler dry run passed on Linux. No changes to production dependencies or auth values. No change to hosting, billing or deployment authority. The preferred build uses `next build --webpack` because the prior Windows Turbopack attempt timed out in PostCSS.
- Vitest: 83 tests in 18 files. Existing mock counter tests cover total read, first increment, RPC duplicate, invalid path, unavailable service and retry behavior. Trial unit tests check both methods stop before database initialization, analytics stays off even with matching public configuration, and validation runs before delivery. The offline Resend transport test verified two different messages, their recipients and visitor reply-to. Existing contact coverage includes duplicate rejection and acknowledgement failure. No real database or email provider was configured.
- Packaged Worker: 53 local checks with no failures. Home, framework chunks, projects, all 12 project deep links, missing slug 404, technology page, canonical metadata, robots, 15 sitemap URLs, eight API families, local PNG, optimized image, security headers and API indexing. Trial methods included GET/POST /api/view = 503, PUT = 405, GET /api/contact = 405, invalid POST = 400 and valid POST = 503. No external API credentials were used. Feeds returned their unconfigured states. No authenticated feed, remote photo provider or actual delivered mail was verified.
- The final local dry-run entry was approximately 8.03 MB uncompressed and 1.76 MB gzip. Largest static file: 3,121,275 bytes. The previous asset tree contained 54 files, plus the trial home. The optimizer returned a local 200 response for the avatar. Provider image entitlement, transformation usage and cold start require a hosted trial.
- A separate local control used a disposable handler returning 599 for every route. The public PNG and homepage responded 200, including byte-identical Next home HTML, while /api/view and /robots.txt returned 599. This verified the static bypass at the asset layer.
- CPU estimates are deltas in the local Linux workerd process user+system ticks (100 Hz), not wall-clock latency or provider billing. The initial warm home loop was about 13 ms per request. With static home routing the whole local process still measured 14 ms, including the local asset emulator. The direct-file control explains why that figure cannot be assigned to the Next.js fetch handler. Do not count it as an edge improvement. Direct static hits are free when they bypass the Worker. Verify the hosted Worker CPU distribution and failures before judging sustained traffic.

- The final warm run measured 13 ms for /, 3 ms for /robots.txt, 3.5 ms for /api/view, 3.5 ms for /api/contact (GET rejected), 7 ms for the original avatar and 6 ms for its optimized version. The probe used 20 requests per warm path except the optimizer (five). First isolated tests used the hosted-trial code paths with external integrations unconfigured.
- A second Linux Webpack production build, OpenNext build and dry run from the final source passed with 55 asset files. Wrangler accepted the exact Worker name and public runtime origin argument in dry-run mode. ASSETS, IMAGES and the self-reference were reported. The dry-run Worker JS SHA-256 was `2adf8266e67dae015addee4827a2fc306c9b455b9b7687ca7e87e6efeca76590`. The authorized trial will need a clean rebuild with the new public origin. This is local QA evidence, not a provider version identifier.

## Historical account preparation

The Worker already exists. Use its V2 settings above. Original first-upload instructions have been retired. Analytics remains isolated, no custom domains or other provider routes need changes, and no live tests were performed here.
| Analytics | Do not supply NEXT_PUBLIC_POSTHOG_KEY or NEXT_PUBLIC_POSTHOG_HOST, and do not copy NEXT_PUBLIC_VERCEL_ENV. The Vercel hostname allowlist is still production-specific. Keep the trial gate enabled regardless of these values. |

## Published Free limits and references

Dynamic invocations share 100,000 requests/day per account, 10 ms of CPU per invocation, 128 MB per isolate, 50 subrequests per request and a one-second startup budget. The current published Worker size ceiling is 64 MiB uncompressed. Static assets are capped at 20,000 files, 25 MiB each. Direct asset hits are free. Free Images allows 5,000 unique transformations per month before new transformations can fail. Optional Workers Builds has 3,000 minutes/month and a 20-minute build timeout. The manual Linux path does not require hosted builds. Free eligibility still depends on actual invocation CPU, image usage, account consumption and supported bindings.

[Workers limits](https://developers.cloudflare.com/workers/platform/limits/) · [Static asset routing](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/) · [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) · [Images plan](https://developers.cloudflare.com/images/pricing/) · [Metrics](https://developers.cloudflare.com/workers/observability/metrics-and-analytics/) · [OpenNext on Workers](https://opennext.js.org/cloudflare/get-started) · [Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/) · [Build configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)
