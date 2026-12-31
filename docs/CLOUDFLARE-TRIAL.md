# V2 Cloudflare Workers • hosted trial

**LOCAL HOLD.** The separate trial Worker is **byteprowler-v2**. No hosted trial, connection, changed credential, SQL operation, branch push or production move has been authorized. Keep Netlify V1 on `v1`, leave Vercel serving the existing V2 and keep the V3/main handoff separate.

Branch: `hosting/v2-cloudflare`, based on the live V2 source `1eac563eb5121e7807a984c473af5f27c1737b82`. This is the deployment-linked source. The older origin/v2 tip differs. The trial preparation is local and uncommitted. **HEAD alone still points to the old source.** Verify the local files before authorizing a commit or transfer. No V3 or infrastructure files belong here.

## What is isolated

- The branch includes the seven reviewed overlay files. Before edits, the ZIP (SHA-256 `416114FA3B97450EE064E7EEB881055901EE6814F89D405BAE9AFA094CB27620`) and all seven entries matched. API behavior is deliberately different for a hosted rehearsal. Use the **trial** command for every rehearsal. A regular production build is not trial-safe.
- `NEXT_PUBLIC_V2_TRIAL=1` is **compiled into the application by the trial build script**. The counter is absent from the navbar. GET and POST /api/view return 503 with no-store before obtaining the Supabase client. A 503 is an explicit unavailable state. The production view key or any shared database must never be present. Normal V2 uses browser-local cooldown and a server RPC. This is separate from V3’s deferred visits feature.
- The trial disables PostHog even if the public configuration and production hostname otherwise match. There is no analytics project, key or Vercel environment to copy. Keep Cloudflare Web Analytics auto-injection off. Worker request metrics are sufficient for hosting performance checks.
- Email submission is disabled in the UI, the external contact base is ignored, and the API validates input but refuses valid delivery with HTTP 503. The normal code preserves Resend HTTP and Nodemailer. The tests substitute a transport or mock HTTP and use reserved invalid domains. The trial intentionally blocks notifications and acknowledgements. No delivery to owners or visitors.
- Preserve OpenNext Pages Router support for eight APIs, robot rules and a sitemap generated on demand. Static Pages export failed on the image optimizer. Uploading only the asset directory would omit the APIs. `worker-entry.mjs` forwards the adapter exports and restores four response headers for the image route. `public/_headers` restores those headers on direct assets.
- The trial asset step checks that the homepage is the same Next build, contains the trial contact label and has no stale destination. It copies the immutable homepage to the static asset root. Keep client bundles and HTML together, refresh on every build, and never copy a prior production index.html. Keep asset-first routing. No global Worker-first flag, catch-all SPA rewrite, R2 or KV cache is needed.

## Local reproduction

Run on Linux with the working files from this branch, including untracked source files. Linux verification used Debian 13.5 x86-64 under WSL2, Node v24.24.0, pnpm 12.30.1, next 16.4.6, @opennextjs/cloudflare 1.21.0 and wrangler 4.177.0. Windows-only adapter workarounds are absent. Use a clean Linux filesystem. Keep .env files, .dev.vars, account tokens and production environment values outside it. The dry run packages locally only. For this sample, `v2.example.invalid` deliberately has no public destination.

```sh
export NEXT_PUBLIC_SITE_URL=https://v2.example.invalid
export WRANGLER_SEND_METRICS=false NEXT_TELEMETRY_DISABLED=1
pnpm install --frozen-lockfile --ignore-scripts
pnpm exec vitest run --maxWorkers=2
pnpm lint
pnpm exec tsc --noEmit --incremental false
pnpm run build:trial
pnpm run check:trial
pnpm run smoke:trial
```

The smoke script starts Wrangler on loopback port 8798 with inspector port 9487, makes local HTTP requests and stops its own process. It expects blank provider settings, a trial-compiled bundle, all static assets and the same canonical origin used at build time. It deliberately refuses to take a remote test URL. The original frozen lock was used including Linux native optional packages. Install scripts were disabled. If changing pnpm versions, repeat the frozen installation before relying on a build.

## Linux observation record

- Production Next Webpack, type checking, 17 generated pages, standalone traces, native OpenNext bundle, local workerd and Wrangler dry run passed on Linux. No changes to production dependencies or auth values. No change to hosting, billing or deployment authority. The preferred build uses `next build --webpack` because the prior Windows Turbopack attempt timed out in PostCSS.
- Vitest: 83 tests in 18 files. Existing mock counter tests cover total read, first increment, RPC duplicate, invalid path, unavailable service and retry behavior. Trial unit tests check both methods stop before database initialization, analytics stays off even with matching public configuration, and validation runs before delivery. The offline Resend transport test verified two different messages, their recipients and visitor reply-to. Existing contact coverage includes duplicate rejection and acknowledgement failure. No real database or email provider was configured.
- Packaged Worker: 53 local checks with no failures. Home, framework chunks, projects, all 12 project deep links, missing slug 404, technology page, canonical metadata, robots, 15 sitemap URLs, eight API families, local PNG, optimized image, security headers and API indexing. Trial methods included GET/POST /api/view = 503, PUT = 405, GET /api/contact = 405, invalid POST = 400 and valid POST = 503. No external API credentials were used. Feeds returned their unconfigured states. No authenticated feed, remote photo provider or actual delivered mail was verified.
- The final local dry-run entry was approximately 8.03 MB uncompressed and 1.76 MB gzip. Largest static file: 3,121,275 bytes. The previous asset tree contained 54 files, plus the trial home. The optimizer returned a local 200 response for the avatar. Provider image entitlement, transformation usage and cold start require a hosted trial.
- A separate local control used a disposable handler returning 599 for every route. The public PNG and homepage responded 200, including byte-identical Next home HTML, while /api/view and /robots.txt returned 599. This verified the static bypass at the asset layer.
- CPU estimates are deltas in the local Linux workerd process user+system ticks (100 Hz), not wall-clock latency or provider billing. The initial warm home loop was about 13 ms per request. With static home routing the whole local process still measured 14 ms, including the local asset emulator. The direct-file control explains why that figure cannot be assigned to the Next.js fetch handler. Do not count it as an edge improvement. Direct static hits are free when they bypass the Worker. Verify the hosted Worker CPU distribution and failures before judging sustained traffic.

- The final warm run measured 13 ms for /, 3 ms for /robots.txt, 3.5 ms for /api/view, 3.5 ms for /api/contact (GET rejected), 7 ms for the original avatar and 6 ms for its optimized version. The probe used 20 requests per warm path except the optimizer (five). First isolated tests used the hosted-trial code paths with external integrations unconfigured.
- A second Linux Webpack production build, OpenNext build and dry run from the final source passed with 55 asset files. Wrangler accepted the exact Worker name and public runtime origin argument in dry-run mode. ASSETS, IMAGES and the self-reference were reported. The dry-run Worker JS SHA-256 was `2adf8266e67dae015addee4827a2fc306c9b455b9b7687ca7e87e6efeca76590`. The authorized trial will need a clean rebuild with the new public origin. This is local QA evidence, not a provider version identifier.

## Cloudflare Free — what remains after a separate trial approval

**Nothing in this section has been executed against a provider.** The preferred trial path is a one-off CLI upload of the reviewed Linux build to a new Worker. This can be done from the local branch without any push. Do not create a Pages project. Do not connect the existing repository’s default branch, import Vercel settings, select a template that deploys immediately or connect automatic Git builds.

### Dashboard preflight

1. Open **Cloudflare dashboard → Workers & Pages → Overview** in the intended account. Confirm the Workers plan is **Free**. Read the account’s existing workers.dev subdomain and remaining daily request budget. Check Workers & Pages for the exact name `byteprowler-v2`. Stop if a Worker with that name already exists or if the expected name is unavailable. The later CLI command creates the new Worker. Do not overwrite an existing service. If a workers.dev account subdomain has never been set up, the owner must choose and enable it before this later trial. No Vercel alias or custom route is required.
2. Check **Images → Transformations** or the account’s Images usage panel for the Free allowance and confirm the Worker can bind Images without a paid upgrade. Do not accept a billing prompt. The isolated trial requires no stored Cloudflare Images library. An unconfigured Images service that fails in the account is a hold for image parity.
3. Use `https://byteprowler-v2.<your-account-subdomain>.workers.dev` as the exact HTTPS origin. Replace the placeholder locally with the real subdomain. Use no trailing slash or extra path. Never reuse the original canonical URL. Confirm the owner accepts a **public** workers.dev site. This config disables version previews, not internet access. If a private audience is necessary, agree a separate Access-protected route before the first upload. Access is not preconfigured. Do not enable automatic analytics, custom domains, production route patterns or Preview builds.
4. **Worker → Settings → Variables and Secrets:** the isolated trial needs zero secrets. Do not add integrations. Build with NEXT_PUBLIC_SITE_URL set to the new origin and pass the same public value as a runtime text variable with the later CLI command. Build-time values are baked into the client; changing a dashboard variable later requires a rebuild for site metadata. Leave NEXT_PUBLIC_CONTACT_API_URL unset. The local evidence used a placeholder and does not certify your real origin.
5. **Worker → Settings → Runtime and Bindings:** the local candidate configuration, when approved, is the source of truth. Compatibility date 2026-10-01, flags nodejs_compat and global_fetch_strictly_public; entry worker-entry.mjs; ASSETS from .open-next/assets, IMAGES, and WORKER_SELF_REFERENCE pointing back to byteprowler-v2. Do not add production databases, a cache store, a shared service binding or a route on an existing hostname. No Pages output directory is involved.

### Exact manual command, reserved for later authorization

Use an authorized Linux shell on the reviewed trial worktree, with the intended Cloudflare account already authenticated locally. Keep the credentials out of this repo and build shell. The last command publishes a real Worker. Stop before it until hosted-trial approval. No Git push is necessary for this option.

```sh
# Replace YOUR-SUBDOMAIN with the account's actual workers.dev label.
export NEXT_PUBLIC_SITE_URL='https://byteprowler-v2.YOUR-SUBDOMAIN.workers.dev'
pnpm install --frozen-lockfile --ignore-scripts
pnpm run build:trial
pnpm run check:trial
pnpm run smoke:trial
# AUTHORIZATION BOUNDARY — the next command uploads and serves the trial.
pnpm exec wrangler deploy --config wrangler.jsonc --name byteprowler-v2 --var "NEXT_PUBLIC_SITE_URL:$NEXT_PUBLIC_SITE_URL"
```

In the dashboard after the authorized upload, select **Workers & Pages → byteprowler-v2**. Confirm **Settings → Domains & Routes** contains only the intended workers.dev hostname. Confirm preview URLs are off. Check the three bindings and trial origin. Verify the served page, CSS/JS, project deep links, crawl files and image variants. Check that no view API request or PostHog request originates from the browser, the counter stays absent and the form states that delivery is disabled. Avoid submitting real contact information. Do not run the local write simulator against any other host.

Check **Metrics → CPU time** for warm and cold visits, SSR crawl routes, request failures and CPU-limit errors (including 1102). Inspect p50, p95, p99 when available and account-wide requests and Images use. If Free cannot serve the portfolio reliably, stop the trial and investigate before accepting any plan change. To withdraw, disable only this Worker’s workers.dev route. A disposable trial needs no change to Netlify, Vercel, production branch settings or SQL.

For a separately approved Git integration later, use **Settings → Builds**, repository root, Linux Node 24, pnpm 12.30.1, production branch `hosting/v2-cloudflare` only, trial origin in build settings, build command `pnpm run build:trial`, and the pinned Wrangler command above with the exact HTTPS origin. Turn off previews and non-production builds. Do not connect this by default; connecting a repository can trigger immediate publication. Do not run ordinary next build for a trial.

## Secret inventory — names only for a later independent integration rehearsal

| System | What a later isolated test would require |
| --- | --- |
| Email | Server secret RESEND_API_KEY. RESEND_FROM_EMAIL and CONTACT_TO_EMAIL or RESEND_TO_EMAIL are server configuration. Prefer the existing HTTPS route over SMTP. SMTP fallback uses SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_TO. Keep usernames, passwords and addresses private. Verify SMTP compatibility independently. No trial production secrets. |
| Counter | Server SUPABASE_URL and secret SUPABASE_SERVICE_ROLE_KEY for a completely separate, disposable V2 project. Use a separate BYTEPROWLER_VIEW_KEY. A different view key in the production project is insufficient isolation. The V2 backend uses portfolio_views and record_portfolio_visit. Six hours of browser cooldown and origin-local storage can cause a returning user to be counted again on a new hostname. Neither hosted writes nor a SQL migration are needed for this trial. |
| Public feeds | GITHUB_USERNAME, LASTFM_USERNAME and secret LASTFM_API_KEY, LISTENBRAINZ_USERNAME, NEXT_PUBLIC_ANILIST_USERNAME and NEXT_PUBLIC_DISCORD_USER_ID are optional. Their unconfigured responses were checked. The trial requires none. |
| Analytics | Do not supply NEXT_PUBLIC_POSTHOG_KEY or NEXT_PUBLIC_POSTHOG_HOST, and do not copy NEXT_PUBLIC_VERCEL_ENV. The Vercel hostname allowlist is still production-specific. Keep the trial gate enabled regardless of these values. |
| Public origin | NEXT_PUBLIC_SITE_URL is a public HTTPS URL, not a secret. Use the trial build script. NEXT_PUBLIC_CONTACT_API_URL stays blank to avoid bypassing the same-origin contact policy. Never supply a real API token using NEXT_PUBLIC_ variables. |

Even if secrets appear in a dashboard later, a trial-compiled bundle still blocks mail and visitor access. A future live integration requires explicit separate approval, isolated service providers and a different reviewed configuration. Neither the Cloudflare account nor free tier has been proven by a local Worker test.

## Published Free limits and references

Dynamic invocations share 100,000 requests/day per account, 10 ms of CPU per invocation, 128 MB per isolate, 50 subrequests per request and a one-second startup budget. The current published Worker size ceiling is 64 MiB uncompressed. Static assets are capped at 20,000 files, 25 MiB each. Direct asset hits are free. Free Images allows 5,000 unique transformations per month before new transformations can fail. Optional Workers Builds has 3,000 minutes/month and a 20-minute build timeout. The manual Linux path does not require hosted builds. Free eligibility still depends on actual invocation CPU, image usage, account consumption and supported bindings.

[Workers limits](https://developers.cloudflare.com/workers/platform/limits/) · [Static asset routing](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/) · [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) · [Images plan](https://developers.cloudflare.com/images/pricing/) · [Metrics](https://developers.cloudflare.com/workers/observability/metrics-and-analytics/) · [OpenNext on Workers](https://opennext.js.org/cloudflare/get-started) · [Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/) · [Build configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)
