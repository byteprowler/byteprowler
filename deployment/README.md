# ByteProwler release engineering

## Local checkpoint

The infrastructure checkout starts at `1eac563eb5121e7807a984c473af5f27c1737b82` on `infra/release-engineering`. The owner checkout stays on `v3`. Local main and cached origin/main agree. Cached origin/HEAD points to master. Confirm the live default branch and remote heads before changing GitHub or hosting settings. Keep main as the production application lineage.

The existing main CI and Vercel deployment workflows are retained at this checkpoint. The existing deployment uses a branch-and-conclusion check, a floating Vercel CLI and production environment pull. It lacks an explicit same-repository push check. Confirm whether Vercel Git Integration also deploys main. Replace the legacy production entry point only after owner approval and coordinated testing. An infrastructure-only main push could deploy through either legacy pipeline.

| Generation | Commits unique to main / generation | Observed build | Candidate |
|---|---:|---|---|
| origin/v1 | 38 / 1 | Next.js 16.1.1, React 19, npm lock, lint/build | Separate Netlify site |
| origin/v2 | 3 / 1 | Next.js 16.4.6, React 19, pnpm lock, lint/test/build | Separate Vercel project |
| v3 | 4 / 5 | Next.js 16.4.6, React 19, pnpm lock, lint/test/build | Separate Vercel preview project |
| v4 | 6 / 0 | Next.js 16.4.6, React 19, pnpm lock | Deferred |

Node 22 and pnpm 12.14.0 follow baseline CI. Verify installation against each lockfile before adopting the caller. V1 has no test script. No local tags were observed. Verify remote tags before creating an approved immutable `v3.0.0` tag. Use patch and minor tags for later releases.

## Workflow ownership

GitHub discovers push workflows from the pushed revision. Add the example caller to each approved version branch with its own branch filters and an immutable central workflow SHA. Keep the caller read-only. Pull requests remain outside provider jobs. The proposed downstream V3 plan runs from the default branch after successful same-repository push CI and checks the exact triggering SHA. It consumes no artifacts from the triggering run. Enable additional automatic candidates only after reviewing branch filters and manifest mappings.

Dispatch and schedule definitions must exist on the actual default branch. Manual dispatch additionally selects a ref, so the workflow restricts planning to the default branch. Repository dispatch is a default-branch external event, and needs a separately authorized authenticated sender. Continuous deployment and provider credentials should never be inherited from caller branches. [GitHub events](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows) · [Reusable workflows](https://docs.github.com/en/actions/how-tos/reuse-automations/reuse-workflows)

## Local procedures

```sh
node --test scripts/release/*.node-test.mjs
node scripts/release/cli.mjs validate
node scripts/release/cli.mjs deploy-plan v3 FULL_SHA manual
node scripts/release/cli.mjs release-plan APPROVAL.json LEDGER.json
node scripts/release/cli.mjs rollback-plan CHECKPOINT.json EXPECTED_MAIN_SHA hosting
```

Use the manual plan for V1 or V2 maintenance and V3 previews. Keep each project/site independent and test its produced artifact and routes before assigning traffic. Provider commands are plans. The CLI never starts a provider CLI or a deployment. Treat the manifest project-variable names as references. Verify resolved provider project IDs against production during future preflight. Production Vercel needs `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` in an approved protected execution environment. Netlify uses `NETLIFY_AUTH_TOKEN` and `NETLIFY_SITE_ID`. Cloudflare uses a scoped `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Confirm project-level isolation in R5.

## Promotion, release and recovery

1. Keep the candidate SHA reachable from its generation branch. Confirm CI provenance for the exact SHA, review the immutable tree, establish the approved production baseline, and record the last verified deployment ID.
2. Use a reviewed tree-equivalent promotion with current main and the approved candidate as parents. The planner uses a separate Git index, starting from the candidate and replacing only the manifest's named workflow files and infrastructure directories from main. It verifies both halves of the tree. It writes a local Git tree object and leaves refs and the active index alone. An ordinary merge could retain obsolete files or resolve divergence differently.
3. The intended V3 release is 1 January 2027 at 00:00 Africa/Lagos, or 31 December 2026 at 23:00 UTC. The inactive scheduler example checks a bounded approval window with an off-hour cadence. GitHub may delay or drop scheduled runs, and inactive public repositories can have schedules disabled. For a missed window, reconcile current state and obtain a fresh approval. Cancellation uses a reviewed cancelled record. No live approved record exists.
4. Before implementing live execution, require independently verified CI provenance, an owner-controlled approval record, a verified staged production artifact bound to the candidate, and a durable write-ahead release ledger. Record pending intent before each external write. A repeated or partially completed operation must reconcile observed Git and provider state. GitHub concurrency serializes production operations but is insufficient as a durable idempotency ledger. Check the current remote main again at the write boundary and reject drift via a normal non-force update.
5. Smoke-check the staged artifact and public host independently. Require revision identity, critical routes and the exact Search Console response. Add V3 case study, sitemap, robots, preview indexing, privacy and Contact checks in hosted verification. The header used by the mock verifier is an example identity contract. Wire it to provider artifact metadata or a verified release marker before production use.
6. If main changes and provider promotion fails, retain history and compare main, staged artifact and live deployment. Resume the pinned artifact only after authorization. If service is unhealthy, consider hosting rollback to the checkpoint and verify the live site. On Hobby, instant rollback covers the previous production deployment. A hosting rollback leaves Git main ahead; reconcile with a new tree-equivalent rollback commit after review. Preserve the failed deployment record. Never force-push.
7. Keep a release record with generation, source and production SHAs, tree, provider, deployment ID, timestamp, verification and rollback checkpoint. Archive each generation with its immutable release commit and media inventory, retaining assets needed for recovery. Keep Studio in its own repository. A future Studio publishing event can refresh content through a separate scope; portfolio-generation authorization stays in the public repository.

[GitHub concurrency](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency) · [Environment protections](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments) · [Vercel promotion](https://vercel.com/docs/deployments/promoting-a-deployment) · [Vercel rollback](https://vercel.com/docs/cli/rollback)

## Zero-cost provider candidates

| Provider | Fit | Budget and limits |
|---|---|---|
| Vercel | Existing production, direct Next.js support, candidate for separate previews | Hobby is for personal non-commercial use. Review account quotas and eligibility. Confirm staging/promotion behavior with the project's actual plan. |
| Netlify | Next.js adapter candidate or static site | Free credit allowance and suspension behavior depend on account plan. Confirm usage and whether add-ons or automatic recharge are active before provisioning. |
| Cloudflare Workers | Full-stack candidate after a generation-specific adapter and runtime test | Free request, CPU and bundle limits apply. Avoid enabling paid Workers resources. |
| Cloudflare Pages | Static export only | An existing standalone Next.js build does not qualify as static output. Preserve server/API features by delaying this assignment. |
| GitHub Actions | Central workflows and plans | Use standard Linux runners within included minutes and storage. Verify repo visibility, included usage, reviewer availability and spending controls. |

Prefer one existing Vercel production project, limited isolated previews, and immutable source archives as the guaranteed fallback. No new services or purchases were provisioned. Check plan allowances again before R5. [Vercel Hobby](https://vercel.com/docs/plans/hobby) · [Netlify Next.js](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/) · [Netlify credits](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/) · [Cloudflare Workers Next.js](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/) · [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) · [Pages Next.js](https://developers.cloudflare.com/pages/framework-guides/nextjs/) · [Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)

For a new generation, confirm its build commands, choose an isolated provider project, add a disabled manifest entry, test with synthetic inputs, then seek approval for its read-only caller. For a new provider, add validation, a plan and tests first. Keep the existing application, CMS independence and static verification file in the approved generation tree.


## R4.1 pre-deployment readiness

### Default branch and production ownership

Read-only remote lookup failed to connect to github.com:443. Cached origin/HEAD points to master. Cached origin/master is an ancestor of cached origin/main, with 0 and 49 unique commits respectively. Confirm from a network-enabled checkout:

```sh
git ls-remote --symref origin HEAD refs/heads/main refs/heads/master
gh repo view byteprowler/bytepr0wler --json defaultBranchRef
git rev-list --left-right --count REMOTE_MASTER_SHA...REMOTE_MAIN_SHA
git merge-base --is-ancestor REMOTE_MASTER_SHA REMOTE_MAIN_SHA
```

Run the ancestry commands where both reported objects exist. Check GitHub repository Settings → General → Default branch. Schedule, repository dispatch and workflow_run use default-branch workflow definitions. Workflow dispatch requires the definition on the default branch and permits selecting a ref. The local control definitions now require explicit main/default alignment. A protected main reference can simplify caller upgrades, but couples every generation to every central update. Prefer SHA-pinned callers and deliberately update each after verifying the replacement CI contract.

Legacy CI runs on main pushes and PRs targeting main, with frozen install, secret scanner, production dependency audit, lint, test and build. Legacy deployment tests only successful conclusion and head_branch=main. A typical feature PR will not satisfy the branch filter, but the filter alone proves neither push event nor same-repository origin. The workflow has no path exclusion, so infrastructure-only changes can be eligible. Vercel may also build from native Git tracking. Owner must inspect Vercel Project Settings → Git and Production Environment → Branch Tracking, then compare recent deployment source/commit and Actions runs. Choose one authoritative mechanism: protected main GitHub release controller promoting an identity-verified staged Vercel artifact. Disable duplicate paths only during separately approved R5 cutover. The replacement YAML is an inactive preflight template.

### Durable ledger and recovery

| GitHub mechanism | Assessment |
|---|---|
| Deployments and statuses | Useful supplementary visibility. Creates events, lacks unique release claims, and historical statuses have retention limits. Requires deployments write. |
| Releases and immutable tags | Useful checkpoints with release provenance. A unique ref can reserve an ID but cannot by itself coordinate production release and rollback or record intermediate state. Requires contents write. |
| Dedicated non-force state branch | Recommended. One append-only history and one shared main lock. A sibling commit loses the fast-forward update; bounded rereads distinguish contention from static rejection. Requires contents read/write and verified protection. |

Provision a dedicated release-state branch with only versioned release-state.json containing an empty entries array during R5. Restrict writes to trusted orchestration, prevent force pushes and deletion, exclude the branch from Git/native deployments, and verify account ruleset availability. Keep application/main execution permissions separate where practical. The checked-in JSON ledger remains a dry-run input. The REST adapter only receives an injected repository-scoped transport. It reads ledger content at an immutable tip, creates an isolated tree and single-parent commit, and updates the exact state branch with force=false. It assumes no out-of-band writers or force updates. It creates no branch and has no authenticated caller at this checkpoint.

Every release ID is single use. Unresolved work retains its lock across runner loss and provider failures. Release and rollback share the main claim scope; version scopes can proceed independently. The controller persists artifact identity and intent before Git and host writes. Health failure, timeout and lost acknowledgement leave an ambiguous or interrupted phase, with no automatic reissue. After confirming the prior runner stopped, recover using observed exact Git and provider identity plus independent live health. Before promotion, confirm no production mutation and close the failed attempt; use a new approved ID if retrying. For an unhealthy or unknown result, retain the lock and perform owner-authorized remediation under that claim. A live operator command for remediation is still required in R5. Distinguish a refused baseline update from a request whose result is unknown. Concurrency in GitHub limits overlap but the durable claim is the recovery authority. The design does not offer exactly-once actions across Git and providers.

[GitHub refs](https://docs.github.com/en/rest/git/refs) · [Deployments](https://docs.github.com/en/rest/deployments/deployments) · [Deployment statuses](https://docs.github.com/en/rest/deployments/statuses) · [Vercel Git integration](https://vercel.com/docs/git)

### Provider readiness and owner checklist

- V1 → Netlify. Next 16.1.1, npm, one Pages API route. Use the Next.js runtime adapter and test that route, images and paths. Do not treat it as a plain static export.
- V2 → separate Vercel historical project initially. Workers is an alternate after testing an adapted build against Pages API routes, contact delivery, image optimization, Node dependencies and Workers limits. Standalone output cannot be handed directly to Workers. Cloudflare's OpenNext compatibility notes distinguish supported Pages Router features from unsupported Node.js middleware. Verify the adapter/framework pairing before changing the mapping.
- V3 → separate Vercel preview project. Verify resolved project IDs differ even when variable names differ. Preserve main → existing Vercel production. V4 is deferred.
- Implemented provider work is limited to command plans, project identity isolation and injectable verification. R5 must add pinned CLI or API clients, scoped auth, staged artifact upload, artifact-to-commit binding using provider metadata, production promotion and health checks, and rollback via a verified provider deployment ID. Netlify needs an isolated site, supported runtime build and identity lookup; Workers needs an adapted build, approved target and deployment/version identity. Do not load app build code in a privileged controller job.
- Place the minimal caller example at .github/workflows/generation-caller.yml on each approved version generation (v1, v2, v3 as enrolled), change both branch filters to that generation, and use the reviewed central commit SHA in uses. Keep contents read and no inherited secrets. The automatic V3 planner resolves the active caller registration through the GitHub Actions API using its filename and the built-in read-only token. It validates the caller path and exact registered workflow ID before planning the triggering commit. The planner makes read-only plans.
- Before January release, confirm the default branch and approved production mechanism, disable duplicate deployment triggers through approved change control, verify plan/quota and provider compatibility, provision the state branch and protected execution credentials, test a conflicting claim and lost response on a nonproduction ref, and verify hosted CI. Then approve the immutable V3 candidate, capture the previous deployment and Git checkpoint, verify the staged artifact including route/asset and revision identity, rehearse rollback, and approve the bounded release window and operator availability.
- Target remains 1 January 2027 00:00 Africa/Lagos / 31 December 2026 23:00 UTC. Candidate and schedule remain unapproved. Stay on free plans and included GitHub Actions/storage allowances; verify account protections, quotas and Vercel Hobby eligibility before provisioning. No additional cost or services were introduced.

[Netlify runtime](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/) · [Cloudflare OpenNext](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/) · [Vercel promotion](https://vercel.com/docs/deployments/promoting-a-deployment) · [Vercel rollback](https://vercel.com/docs/cli/rollback)



## R5A.2 production integration and landing

This section supersedes the earlier uncertainty about the GitHub default branch and duplicate automatic deployments. The owner verified that GitHub defaults to main and that cached origin/HEAD is stale. The independent read-only remote lookup still could not connect to github.com:443. No default-branch change or local symbolic-ref refresh is required. The owner verified successful CI and Deploy to Vercel execution for 1eac563, and skipped deployment after failed CI. Vercel remains linked, tracks main for Production and unassigned branches for Preview, serves byteprowler.vercel.app and has no deploy hooks. Main, V3 and 1eac563 have git.deploymentEnabled=false. The second deployment for 1eac563 is consistent with the owner's dashboard redeploy following an environment change.

### Single automatic production job

.github/workflows/ci.yml retains the frozen pnpm install, repository credential scan, production dependency audit, lint, Vitest and build. Both main push and main PR checks also run the release tests and manifest validation. .github/workflows/deploy.yml retains its workflow identity and completed CI trigger. Its new read-only job checks the GitHub default branch, completed successful push, both repository IDs, branch, registered workflow ID resolved from ci.yml, and exact current main SHA. Controller code comes from the trusted workflow-run SHA and application checkout comes from the authorized CI SHA. The job does not consume upstream artifacts or caches. No Vercel credentials are provided to the eligibility job.

Eligibility compares the approved deployed source to the candidate across the entire ancestry range. An empty diff or paths wholly owned by release infrastructure skip deployment. Mixed changes, lockfiles, packages, Next.js config and other app files require app verification and are deployment eligible. Missing/unrelated checkpoint or unsafe Vercel config fails closed. The authority defaults to paused. Legacy mode can reach the existing deploy job. The local New Year cutover adds launch mode for an explicitly approved promotion, as described below. Controller mode suppresses this deploy job and has no hosted execution hookup. All approved production operations must share byteprowler-production-control without cancelling running production jobs.

The existing workflow uses the exact authorized code, a reviewed exact CLI version and the existing linked project credentials. It verifies current hosting deployment ID and project before building; pulls Production settings into the ephemeral workspace; builds Production output; hashes that output and attaches non-secret commit, digest and operation metadata; creates a staged Production deployment with domains skipped; verifies its identity and home response; rechecks current main and the expected production alias; promotes; then reads the alias back and checks the public home route. The digest binds trusted runner output and is not a provider attestation. Readback needs the authenticated owner-level deployment fields and actual staged-domain access. If deployment protection blocks that access, stop and review an approved health-check path. Do not disable it as a workaround. No authenticated step was exercised locally. Preview remains a separate project and an unconfigured plan. Rollback currently has verified target selection and a command plan, with no live automation.

### Out-of-band changes and bounded rollback

Production acceptance requires the expected alias deployment ID and project. Same Git SHA with a new ID is a legitimate possible environment rebuild, even if metadata was inherited. Do not infer environment equality from source SHA or artifact digest. Pause authority and stop reruns when the alias moves unexpectedly, a promotion times out, or post-promotion health fails. Record live alias deployment ID, project, source SHA, any build digest and operation metadata, the latest main SHA, and the ledger claim. Ask the owner to confirm the dashboard operation and intended environment change without logging values. Verify origin health and the actual served identity. Then explicitly approve a new checkpoint, restore the verified prior eligible deployment, or reconcile Git with a new tree-equivalent change. Never retry promotion solely because a command timed out. Legacy mode uses an owner-confirmed checkpoint per production change until the durable controller is activated. Following a successful operation, advance both checkpoint values together while paused. There is an unavoidable race between the final alias check and promotion with dashboard operations; coordinate the release window with the owner. Legacy staged-upload results are not ledger-backed, so check provider operation metadata before rerunning an ambiguous legacy operation.

### State-branch requirements

Future branch release-state starts with a single file release-state.json containing {"version":1,"entries":[]}. Use a separately authorized bootstrap operation to create an orphan root containing only that file, verify its tree, then publish and protect the ref. The adapter reads a pinned tip, builds a single-parent successor, and requests force=false. Entries carry release ID, exact commit, destination, kind, claim token, status, and applicable artifact and production commit identities. Main releases and rollbacks share a lock. Ambiguous transitions require provider/Git reconciliation under that lock before resumption.

Give trusted read-only jobs contents:read and actions:read only where needed. Separate the ledger writer and provider operations as far as the account allows. Restrict ref updates to the approved writer, forbid force pushes and deletion, protect main, and verify that the writer can fast-forward state without bypassing the non-force contract. GitHub Free supports standard protected branches and rulesets on public repositories; private Free availability and actor restriction options must be checked in Settings → Rules. Repository visibility/plan and applicable ruleset features were not independently confirmed. If the required controls are unavailable at zero cost, keep hosted scheduling and state writes off and use a single owner-controlled manual release with a reviewed pinned manifest and written deployment receipt. No new paid service is needed.

### Ordered landing plan for a future approval

1. Confirm no production workflow is in flight. Confirm the last verified public deployment ID and its source SHA in Vercel and GitHub. Confirm repository secrets BP_PRODUCTION_AUTHORITY=paused and the matching BP_PRODUCTION_BASELINE_SHA and BP_PRODUCTION_BASELINE_DEPLOYMENT through the owner. Paused is already the new workflow's default; it does not stop the old workflow on an older commit. Finish or stop queued legacy runs before landing.
2. In the existing isolated checkout, inspect the diff against current remote main. If main advanced, require a reviewed integration update before landing. Stage only the following paths after approval. Leave vercel.json and all existing application files untouched.

```sh
git status --short --branch
git fetch origin main
git log --left-right origin/main...HEAD
git add -- .github/workflows/ci.yml .github/workflows/deploy.yml .github/workflows/generation-ci.yml .github/workflows/generation-plan.yml .github/workflows/release-control.yml netlify.toml deployment/ scripts/release/
git diff --cached --check
git diff --cached --stat
git commit -m "Integrate guarded ByteProwler release engineering"
git push -u origin infra/release-engineering
gh pr create --draft --base main --head infra/release-engineering --title "Integrate guarded production release engineering" --body "Local and hosted verification required before production authority is enabled."
```

3. Review the pinned actions, account permissions, freeze-install checks and PR results. Owner merges only after reviewing the exact infrastructure diff. Expect PR and main CI to run. Expect the downstream deployment to skip on PR events and to classify an infrastructure-only main diff without entering the credentialed job. Native Git deployment remains disabled. Verify production domain still serves the existing V2 deployment ID.
4. If integration fails, leave paused and forward-fix or use an owner-approved workflow-only restoration that preserves an explicit pause gate. Do not blindly revert deploy.yml on main, since restoring the old trigger could redeploy on the revert push. No provider rollback is needed if the production alias never moved. If it moved, verify previous deployment eligibility and exact identity before an approved Vercel rollback and reconcile the ledger/Git afterward.
5. After hosted read-only verification, validate isolated provider builds and staged Production identity in a separately authorized checkpoint. Existing credential names are VERCEL_TOKEN, VERCEL_ORG_ID and VERCEL_PROJECT_ID. Set the nonsecret expected BP_PRODUCTION_VERCEL_PROJECT and reviewed BP_VERCEL_CLI_VERSION before any legacy execution. Hosted artifact metadata and the account's staged health access must be verified first. The future ledger-backed controller must become the exclusive authority only after hosted tests and owner approval. Leave legacy automation paused during that transition.

### January release gates

Integrate and verify hosted CI. Establish the protected ledger and test a competing claim plus a lost response. Prove isolated Vercel operations, Production environment build and exact commit/artifact/deployment identity, then rehearse rollback. Independently approve final V3 SHA and its local content-provider configuration. Record the verified V2 deployment and Git checkpoint, set a bounded release window, and obtain explicit authorization before enabling any schedule. Planned time is 1 January 2027 00:00 Africa/Lagos / 31 December 2026 23:00 UTC. Studio is independent and CMS availability is not a launch requirement. Historical/preview targets remain disabled and can follow after the production path has passed. No additional expenditure is introduced.

[GitHub workflow runs](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_run) · [Workflow identity API](https://docs.github.com/en/rest/actions/workflows) · [GitHub ruleset availability](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets) · [Vercel Production build](https://vercel.com/docs/cli/build) · [Vercel alias readback](https://vercel.com/docs/rest-api/aliases/get-an-alias) · [Vercel promotion](https://vercel.com/docs/cli/promote)


## New Year release cutover

The planned release trigger is a separately approved merge into main on 31 December 2026 at 23:00 UTC / 1 January 2027 at 00:00 Africa/Lagos. No cron is installed. Keep these changes on infra/release-engineering until the infrastructure landing is separately approved. GitHub discovers the downstream workflow_run and manual workflow_dispatch definitions on the default branch, so hosting automation cannot run solely from files left on the infrastructure branch. Keep the landing paused and protect the V1 Netlify site before any main update.

### Vercel release

Main, v3 and remote v2 use frozen pnpm installation and pnpm build (next build), with Next.js standalone output under .next/standalone and server API routes. The existing Vercel Production project serves byteprowler.vercel.app. Its authenticated CLI build packages .vercel/output for prebuilt upload. Keep native Git deployments disabled in vercel.json. Successful registered CI from a same-repository push to main remains the only automatic trigger in this workflow.

Before the launch, record the exact approved v3 SHA. Rehearse a two-parent tree-equivalent promotion with the current main SHA as first parent, the approved v3 SHA as second parent, and the reviewed infrastructure carried over from main. Squash or rebase merges cannot satisfy this release gate. Verify the candidate has no application differences from the approved V3 tree and no infrastructure differences from the first parent. The scheduled launch job publishes the approved main update and durable launch marker atomically, then a trusted main push runs CI. After successful CI, launch authority checks the exact current main SHA and the approved merge, stages a production-built artifact without domain assignment, verifies staged identity and V3 routes, rechecks the live V2 checkpoint, promotes, and checks V3 routes and public alias identity again. An unsuccessful or ambiguous result never authorizes a Cloudflare switch.

For the separately approved owner setup, use GitHub Settings → Secrets and variables → Actions:

- Existing secret names: VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID. Use only the existing Production project identity and scope.
- Repository variables: BP_PRODUCTION_VERCEL_PROJECT (expected existing project ID), BP_VERCEL_CLI_VERSION (reviewed exact version), BP_V3_APPROVED_SHA (final approved v3 source).
- Repository secrets BP_PRODUCTION_AUTHORITY, BP_PRODUCTION_BASELINE_SHA and BP_PRODUCTION_BASELINE_DEPLOYMENT are present by name in GitHub; values cannot be read. Keep BP_PRODUCTION_AUTHORITY=paused until the approved release window. Select launch only for the approved merge, then return to paused after verification or failure. A rerun of upstream CI or the deploy workflow cannot issue another launch write; reconcile the live alias and recorded Vercel operation first. These guards do not replace the durable hosted ledger.


### One-time scheduled V3 merge and production handoff

Release control uses UTC cron 0 23 31 12 * for December 31 at 23:00 UTC (January 1, 00:00 Africa/Lagos). Its executable job is schedule-only on main. The Node gate accepts only 2026-12-31T23:00:00Z through 2027-01-01T01:00:00Z (exclusive), exact event and cron, and explicit launch authority. Later annual cron events cannot write a release. GitHub schedules may be delayed or dropped at busy times; no guarantee of an exact second or automatic retry outside the window. Manual dispatch remains planning-only. The schedule becomes discoverable only after authorized landing on default main; do not land or arm it in this checkpoint.

The scheduler independently resolves registered CI and generation-caller workflow IDs and the latest successful same-repository push runs for the exact main and V3 heads. The existing v3 currently lacks .github/workflows/generation-caller.yml and GitHub has only CI and Deploy to Vercel registered, so enroll the minimal trusted V3 caller and run its full CI before approving a final SHA. GitHub's main branch currently requires PR reviews and a linear-history ruleset (22229095); the exact two-parent release cannot pass those restrictions until an explicitly approved release actor has a suitable narrow authorization. The active protect-main ruleset exposes an always-bypass repository role, but whether the eventual release credential belongs to that role is unverified. Do not weaken them now. Verify branch/tag policy and hosted atomic update behavior on a nonproduction ref before release. GitHub reported no classic required status checks; the scheduler explicitly requires the registered workflows regardless.

Launch prerequisites and exact configuration (GitHub Settings > Secrets and variables > Actions):

| Storage | Name | Required value or purpose |
| --- | --- | --- |
| Repository secret | BP_PRODUCTION_AUTHORITY | paused until separately approved launch; launch for the bounded window only |
| Repository secret | BP_PRODUCTION_BASELINE_SHA | current verified V2 deployed source SHA |
| Repository secret | BP_PRODUCTION_BASELINE_DEPLOYMENT | current verified V2 deployment ID |
| Repository secrets | VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID | existing authorized Vercel production access |
| Repository secret | BP_RELEASE_PUSH_TOKEN | dedicated repository-scoped fine-grained PAT (Contents read/write, expiry beyond the window) from an explicitly authorized release actor; a standard GITHUB_TOKEN does not trigger push workflows. A GitHub App alternative would require fresh installation-token generation, which is not implemented. |
| Repository secret | BP_NETLIFY_READ_TOKEN | authorized Netlify API credential for GET-only readback; provider token may have broader scope, so approve its minimum available access and expiry separately |
| Repository variable | BP_PRODUCTION_VERCEL_PROJECT | verified byteprowler project ID prj_fZjnSUQemzADvjna7oG44zEJR6wn |
| Repository variable | BP_VERCEL_CLI_VERSION | reviewed Node 26-compatible exact version; local Preview rehearsal verified 65.8.0 |
| Repository variable | BP_V3_APPROVED_SHA | final, fully tested V3 head; provisional candidate is not approval |
| Repository variable | BP_LAUNCH_MAIN_SHA | exact reviewed main head after infrastructure integration, separate from deployed V2 SHA |
| Repository variable | BP_NETLIFY_V1_GUARD_SHA | same reviewed main SHA after owner reconfirms root config, effective production build overrides, and no conflicting queue |
| Repository variable | BP_NETLIFY_SITE_ID | independently verified existing Netlify V1 project UUID |
| Repository variable | BP_NETLIFY_V1_DEPLOYMENT | currently verified published V1 deploy ID |
| Repository variable | BP_NETLIFY_V1_SHA | current verified V1 published source SHA |

The live scheduler checks the Vercel production domain, expected project, READY deployment ID and source metadata, confirms main application unchanged since deployed source, validates exact root Netlify context rules in main and planned promotion tree, and checks Netlify's live published V1 deployment identity, linked repository/main branch and complete production deploy queue via GET API. The SHA-bound owner attestation covers dashboard config path/base and effective overrides which cannot be established from the API metadata alone. Any missing metadata, credentials, changed ref, unexpected queue state or failed gate stops the merge. No API write to Netlify is present. A pending, manual or out-of-band change still requires reconciliation; the guard cannot guarantee protection against a concurrent dashboard change or direct upload.

The script constructs a two-parent merge using the existing tree-equivalent promotion planner. It requires the first parent to equal the reviewed main SHA and second parent to equal approved v3. It publishes main and lightweight tag byteprowler-v3-launch-2027 in a single atomic Git push with exact leases. Although Git's lease option is named force-with-lease, the verified parent makes the main update fast-forward and the tag lease requires absence. Never delete or move the marker. Repeated or concurrent attempts cannot publish the same release twice; failed or ambiguous responses require inspecting both refs and actual provider state before any retry. This is a one-time merge claim, not a guarantee of exactly-once provider deployment.

The existing main CI runs on the push generated by the dedicated release credential. Deploy to Vercel validates registered upstream identity, exact current main, first execution, launch tag, approved V3 parent, reviewed main parent, and tree preservation. It builds with production settings, stages the artifact without domain assignment, validates identity and four routes, rechecks the V2 alias and promotes only after those gates. It verifies the public alias and routes after promotion. Do not rerun ambiguous operations blindly. Cloudflare and other new targets remain disabled. No scheduled or actual deployment has been executed, and hosted credential/branch-rule compatibility, staging, rollback and post-release operations still require separate approval.

References: https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule ; https://docs.github.com/en/actions/concepts/security/github_token ; https://open-api.netlify.com/ ; https://vercel.com/changelog/node-js-26-lts-is-now-generally-available-on-vercel .
### Cloudflare compatibility block

There is no tracked Wrangler configuration, existing Cloudflare project identity, or Pages-compatible build output for v3 or v2. Neither .next nor .next/standalone is a static Pages artifact. A static export would lose existing API functionality. Do not upload either directory to Pages or invent a project name. A full-stack Workers build, or a verified compatible Pages artifact that preserves the required functionality, must be approved and tested separately before V3 development hosting or a V2 handoff can be enabled. The Vercel job only reports the blocked handoff after successful live V3 verification. All Cloudflare targets remain disabled.

For a future approved Cloudflare integration, confirm the actual project, provider runtime and account, install and pin the verified adapter/build tooling for that target, and test the resulting artifact and server/API routes on an isolated environment. Scope CLOUDFLARE_API_TOKEN to the required account and deployment permission and use CLOUDFLARE_ACCOUNT_ID for that account. Do not create credentials for this checkpoint. Before any future V2 upload to the shared Cloudflare live target, read back the pinned V3 deployment on the public Vercel alias and verify health, then claim the handoff durably and pin the exact remote v2 SHA. Reconcile any lost response before retrying. Local v2 was one commit behind its cached remote at review.

### Rehearsal without launch

Run node --test scripts/release/*.node-test.mjs and node scripts/release/cli.mjs validate. For a local read-only promotion rehearsal, run node scripts/release/cli.mjs launch-plan APPROVED_V3_SHA EXPECTED_MAIN_SHA using exact reviewed refs. This computes the candidate tree and parents without changing a branch or calling either provider. Once the instructions are on main, Release control → launch-plan gives the same no-provider rehearsal. Keep authority paused and use CI on the infrastructure draft to validate the code. The Cloudflare compatibility check is still a prerequisite to any hosted V3 development deployment.

[Cloudflare Pages Next.js support](https://developers.cloudflare.com/pages/framework-guides/nextjs/) · [GitHub workflow discovery](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows) · [Vercel staged production deployments](https://vercel.com/docs/cli/deploy)


### V1 protection on Netlify main

The owner confirmed that Netlify still tracks main for Production, Deploy Previews are disabled, and failed V2 builds left V1 published. The currently published deploy is 6a99ff41fcc1510008f4d737, from c63d205c13f2bae097a42503cdf1511b3388e6f1, which matches v1. A successful new main build could replace it. Before this patch, the merged main tree had no repository-side production ignore rule. Netlify normally evaluates the incoming production commit and can skip it based on change detection or build and publish it. Previous failure gives no protection.

The root netlify.toml makes an ordinary linked Git production build skip, and explicitly fails the production build command if the ignore check is bypassed and Netlify still uses the file. It applies only to the production context and only when the incoming commit contains it. The existing v1 tree has no such file. Once the safeguard is on main, V3 promotion and Git rollback preserve it from the current main tree. A Vercel hosting-only rollback leaves the Git tree unchanged. It has no secret scan settings. Verify the Netlify project resolves the repository-root config and no more specific overrides apply before landing. Build hooks bypass Netlify's ignore check. An already queued pre-change build, direct/API/CLI upload, manual publication of a different deploy, or a build from a tree without this file can bypass the protection. Do not use a production deploy to test the safeguard.

Owner-reconfirmed Vercel production checkpoint for byteprowler.vercel.app:

| GitHub repository secret | Verified value |
| --- | --- |
| BP_PRODUCTION_BASELINE_SHA | 1eac563eb5121e7807a984c473af5f27c1737b82 |
| BP_PRODUCTION_BASELINE_DEPLOYMENT | dpl_DQzYEPSudWJmvmRytmUsaPhK8vp6 |

Confirm the stored pair and explicit paused authority through the owner and recheck the alias before launch. GitHub reports the three secret names only. This review did not write values.

### Local Vercel build and route rehearsal

Use an isolated clean checkout of the approved V3 SHA with frozen dependencies installed and the reviewed Vercel CLI on PATH. For the current Node 26.x project, the locally verified toolchain is Vercel CLI 65.8.0 with Node 26.15.1; CLI 51.4.0 rejects Node 26.x. Use the verified existing byteprowler Vercel project (prj_fZjnSUQemzADvjna7oG44zEJR6wn) with a pre-existing matching local link. Preview and Production share the project ID. The script refreshes only Preview settings using vercel pull --environment=preview --non-interactive and builds locally using vercel build --environment=preview --non-interactive. Use synthetic or isolated Preview integrations. The rehearsal does not link projects, pull Production settings, call a deployment API, or upload artifacts.

From this infrastructure worktree in PowerShell 7.4 or later, run:

```powershell
pwsh -NoProfile -File scripts/release/rehearse-vercel.ps1 -CandidatePath <isolated-checkout-path> -CandidateSha <approved-full-v3-sha> -ProjectId prj_fZjnSUQemzADvjna7oG44zEJR6wn -Target preview
```

Substitute the bracketed arguments. Confirm the existing project ID in the dashboard and compare it with the local project link before running. The script rejects non-Preview targets and project/environment overrides, verifies the clean candidate root and SHA, checks the link before and after pulling Preview settings, runs the local Preview build, then checks the generated Next.js standalone server on loopback and stops it. It checks the homepage, project archive, privacy page and exact Search Console response. This exercises the local Preview build and application routes. Use only isolated or synthetic Preview integration settings and a trusted candidate build script. The pulled settings are cached locally and must never be committed. Hosted packaging, environment parity and domain assignment still require separate verification.

[Netlify ignore behavior](https://docs.netlify.com/build/configure-builds/ignore-builds/) · [Vercel local build](https://vercel.com/docs/cli/build) · [Next.js standalone output](https://nextjs.org/docs/app/api-reference/config/next-config-js/output)

## Engineering continuity

Begin with [AGENTS.md](AGENTS.md) and [current handoff](docs/STATUS.md). See [product architecture](docs/PRODUCT.md), [roadmap](docs/ROADMAP.md), [decisions](docs/DECISIONS.md), [verification](docs/VERIFICATION.md), [learning](docs/LEARNING.md) and the [milestone archive](docs/milestones/README.md). This runbook remains the authority for operational procedures. Keep all records in the approved infrastructure-owned directories and update the current status after every development session.
