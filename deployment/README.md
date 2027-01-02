# V3 production runbook

GitHub Actions owns V3 production. The single [CI workflow](../.github/workflows/ci.yml) tests pull requests targeting main, pushes to main and manual runs. The provider is the existing Vercel project serving **byteprowler.vercel.app**. Treat every merge to main as a production change, including the merge that installs this pipeline.

## Before enabling automatic delivery

- Keep protected main, review rules and the required **Lint, Test, and Build** check. Retain the existing GitHub **Production** environment. Restrict its deployment branches to main and review any environment approval policy with the owner. A required environment reviewer will hold the job until approval.
- Confirm the live production alias points to the intended project, record its known-good deployment ID, and confirm rollback access. Check that the organization and project IDs match the existing project. Keep native Vercel Git publishing disabled in the project. The committed vercel.json also disables Git deployments. Check for duplicate publishers and queued work before the first authorized merge. Preserve the project’s domain, Node compatibility, build settings and Production environment values.
- Verify the published Netlify V1 site remains pinned to its existing source and the root production guard remains effective. V2 is a Cloudflare **Worker** built from `hosting/v2-cloudflare`. Keep that branch and project independent. If Cloudflare's Git integration monitors arbitrary non-production branches, the provider owner must limit its builds to that branch or turn off non-production builds. An external integration can react to Git events even when GitHub Actions has no Cloudflare job.
- After the migration, check remaining references in other branches before retiring any legacy settings. Keep existing credentials in place until the owner verifies main CI, the protected environment and a known-good V3 deployment. GitHub Actions schedules, historical approval strings, old provider attestations and SHAs have no role in this workflow.
- Confirm that the staged production URL can be checked from the runner. Redirects, login screens, missing verification content and non-200 responses block promotion. Keep protection in place and investigate access failures. No hosting changes are part of this local migration.

[Vercel staging](https://vercel.com/docs/cli/deploy#skip-domain) · [Promotion](https://vercel.com/docs/cli/promote) · [Instant Rollback](https://vercel.com/docs/instant-rollback)

## GitHub credentials

| Actions secret | Required value |
| --- | --- |
| `VERCEL_TOKEN` | Existing authorized Vercel token scoped to the production account with project read, deployment, alias read and promotion access |
| `VERCEL_ORG_ID` | Owner or team ID of the existing V3 project |
| `VERCEL_PROJECT_ID` | Exact Vercel V3 project ID that owns byteprowler.vercel.app |

**Required Actions variables** — none. GitHub supplies the read-only job token. The three secrets are referenced only by the deployment step. Keep them in the existing authorized scope. Prefer protected Production environment secrets when migrating credentials. Never store them in public Next.js variables, tracked env files, CI logs or uploaded artifacts.

## Application settings

CI builds with defaults and test fixtures. The production job pulls the existing Vercel **Production** settings into the ephemeral runner, runs a separate production build with the reviewed Vercel CLI 65.8.0 and uploads only the prebuilt output. Vercel supplies server configuration to functions at runtime. Keep existing application settings on Vercel. No application secrets need to be copied into GitHub.

| Scope | Names and behavior |
| --- | --- |
| Public build configuration | `NEXT_PUBLIC_SITE_URL` sets the HTTPS canonical origin. It defaults to `https://byteprowler.vercel.app`. `NEXT_PUBLIC_ANILIST_USERNAME` and `NEXT_PUBLIC_DISCORD_USER_ID` supply public profile IDs. `NEXT_PUBLIC_CONTACT_API_URL` selects the external contact API. Its absence selects the local mail handler. |
| Optional public analytics | `NEXT_PUBLIC_POSTHOG_KEY` is the browser project key. `NEXT_PUBLIC_POSTHOG_HOST` selects ingestion. Keep the existing consent controls. Never use a personal or server key here. |
| Server runtime | `GITHUB_USERNAME` for public activity. `LISTENBRAINZ_USERNAME` overrides the bundled profile. Last.fm fallback uses `LASTFM_USERNAME` with `LASTFM_API_KEY` when ListenBrainz is unconfigured. |
| Local contact API | For Resend use `RESEND_API_KEY`, `RESEND_FROM_EMAIL` and `CONTACT_TO_EMAIL` or `RESEND_TO_EMAIL`. Alternatively use `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, optional `SMTP_PORT` (default 587) and `SMTP_TO` or `CONTACT_TO_EMAIL`. Verify the sender and recipient independently. |
| Deferred counter | The application switch stays off. `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` and `V3_VISIT_SECRET` are reserved for the separately reviewed counter. They are unnecessary for V3 releases. |
| Platform | Next.js and Vercel supply `NODE_ENV`, `VERCEL`, `VERCEL_ENV`, `VERCEL_TARGET_ENV` and `NEXT_PUBLIC_VERCEL_ENV` where available. Only intentionally public fields may use the browser prefix. |

Public variables are compiled into client code. A change to these values requires a new production build. The existing [environment guide](../ENVIRONMENT-SETUP.md) covers local configuration.

## Normal flow

The Node job runs on Ubuntu. The Vercel build runs on a clean checkout with frozen dependencies and the existing Vercel Production settings. The Production job fails closed if the branch is unprotected or the alias points at another project. Follow branch protection even during recovery.

1. Open a PR to main. The checks job uses Node 26 and pnpm@12.14.0 from package.json, installs the frozen pnpm lock, scans tracked files, audits production dependencies, lints, checks types, runs the release and application tests, and builds Next.js. The job receives no production secrets.
2. After review and a protected merge, the main push runs all checks again. Only successful main CI can enter the serialized Production job. It checks out the exact workflow SHA, confirms the live protected main tip, and verifies the V3 project and existing alias. It rebuilds with Vercel Production configuration. Each production upload uses a source SHA, output digest and unique run attempt.
3. Vercel stages the production build without assigning domains. The job verifies the ready deployment's project, target, operation and metadata, then smoke-tests `/`, `/projects`, `/privacy`, `/google1ab91fb4cfeffaae.html` including the exact verification file. A stale main ref or an intervening alias change blocks promotion. The workflow promotes that same deployment ID and verifies the live alias and routes. Other projects receive no provider calls.
4. An interrupted promotion can finish at the provider. If the result is unclear, inspect the live alias and deployment ID before retrying. Serialization prevents overlapping production jobs. The last branch read and Vercel promotion are separate provider operations.

## Redeploy and recover

- **Current main** — choose Actions → CI → Run workflow → main. This runs the full checks again. A feature branch can only run checks. Rerunning an older SHA cannot promote it after main advances.
- **Failure before promotion** — inspect the failing step and provider dashboard. A staged deployment can exist while the previous alias is live. Resolve the failure through normal review, then use the latest main workflow.
- **Failure after promotion** — pause new production changes. Confirm the public alias, deployment ID, project and health. If authorized, use Instant Rollback on the existing V3 Vercel project to restore its last verified deployment. Check the live ID and routes. Open a revert or repair PR against main before resuming normal delivery. Keep V1 and V2 outside this operation.

## Local checks

```sh
pnpm install --frozen-lockfile
node scripts/check-secrets.mjs
pnpm audit --prod --audit-level high
pnpm lint
pnpm typecheck
pnpm test:release
pnpm test
pnpm build
```

The release tests use fake provider and GitHub responses. They perform no pull, deployment or promotion. Never run a production deployment to validate workflow syntax.
