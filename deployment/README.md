# ByteProwler release engineering

## Local checkpoint

Local infrastructure HEAD d33f7a438f429656b44a7318d7b8e72b48516e6d. Live main 1eac563eb5121e7807a984c473af5f27c1737b82. [Current evidence and owner blockers](docs/milestones/owner-launch.md) · [Owner cutover](#new-year-release-cutover). Earlier planning sections are historical.

The hosted main workflow is still the old Vercel publisher. The following local owner-merge procedure supersedes earlier landing notes. Only reviewed changes installed on default main can replace the hosted workflow. Do not infer production authority from this file.

| Generation | Commits unique to main / generation | Observed build | Candidate |
|---|---:|---|---|
| origin/v1 | 38 / 1 | Next.js 16.1.1, React 19, npm lock, lint/build | Separate Netlify site |
| origin/v2 | 3 / 1 | Next.js 16.4.6, React 19, pnpm lock, lint/test/build | Separate Vercel project |
| v3 | 7 / 4 | Next.js 16.4.6, React 19, pnpm lock, lint/test/build | Separate Vercel preview project |
| v4 | 6 / 0 | Next.js 16.4.6, React 19, pnpm lock | Deferred |

Local CI definitions select Node 26 and pnpm 12.14.0. Recheck the pinned source caller before enrollment.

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
2. Plan the single-parent candidate on protected main, retaining infrastructure from the reviewed main baseline. The V3 source is a separate pin. The planner builds a local tree in a disposable index and leaves the active branch and index alone. See the New Year cutover below.
3. The owner action target is 31 December 2026 23:00 UTC / 1 January 2027 00:00 Africa/Lagos. Offline scheduler examples are historical. There is no automatic Git publication.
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

The live default branch is main. Historical discovery commands for a fresh review follow.

```sh
git ls-remote --symref origin HEAD refs/heads/main refs/heads/master
gh repo view byteprowler/byteprowler --json defaultBranchRef
git rev-list --left-right --count REMOTE_MASTER_SHA...REMOTE_MAIN_SHA
git merge-base --is-ancestor REMOTE_MASTER_SHA REMOTE_MAIN_SHA
```

Run the ancestry commands where both reported objects exist. Check GitHub repository Settings → General → Default branch. Schedule, repository dispatch and workflow_run use default-branch workflow definitions. Workflow dispatch requires the definition on the default branch and permits selecting a ref. The local control definitions now require explicit main/default alignment. A protected main reference can simplify caller upgrades, but couples every generation to every central update. Prefer SHA-pinned callers and deliberately update each after verifying the replacement CI contract.

Legacy CI runs on main pushes and PRs targeting main, with frozen install, secret scanner, production dependency audit, lint, test and build. Legacy deployment tests only successful conclusion and head_branch=main. A typical feature PR will not satisfy the branch filter, but the filter alone proves neither push event nor same-repository origin. The workflow has no path exclusion, so infrastructure-only changes can be eligible. Vercel may also build from native Git tracking. Owner must inspect Vercel Project Settings → Git and Production Environment → Branch Tracking, then compare recent deployment source/commit and Actions runs. Choose one authoritative mechanism: protected main GitHub release controller promoting an identity-verified staged Vercel artifact. Disable duplicate paths only during separately approved R5 cutover.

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

.github/workflows/ci.yml retains the frozen pnpm install, repository credential scan, production dependency audit, lint, Vitest and build. Both main push and main PR checks also run the release tests and manifest validation. Deploy to Vercel accepts only a first-attempt owner dispatch on current main. The eligibility job has no Vercel write credentials. Registered CI remains mandatory evidence for application publication.

Classify the entire delta since the approved production baseline. Only an application change with explicit launch authority and the separately checked owner PR may start the V3 provider job. A missing mode defaults to paused. The legacy and controller examples are inactive.

The protected launch job follows the owner cutover below. Its first authorization, provider preparation and final assignment checks share the same production concurrency group.

### Out-of-band changes and bounded rollback

Production acceptance requires the expected alias deployment ID and project. Same Git SHA with a new ID is a legitimate possible environment rebuild, even if metadata was inherited. Do not infer environment equality from source SHA or artifact digest. Pause authority and stop reruns when the alias moves unexpectedly, a promotion times out, or post-promotion health fails. Record live alias deployment ID, project, source SHA, any build digest and operation metadata, the latest main SHA, and the ledger claim. Ask the owner to confirm the dashboard operation and intended environment change without logging values. Verify origin health and the actual served identity. Then explicitly approve a new checkpoint, restore the verified prior eligible deployment, or reconcile Git with a new tree-equivalent change. Never retry promotion solely because a command timed out. Following a successful operation, advance both checkpoint values together while paused. There is an unavoidable race between the final alias check and promotion with dashboard operations; coordinate the release window with the owner.

### State-branch requirements

Future branch release-state starts with a single file release-state.json containing {"version":1,"entries":[]}. Use a separately authorized bootstrap operation to create an orphan root containing only that file, verify its tree, then publish and protect the ref. The adapter reads a pinned tip, builds a single-parent successor, and requests force=false. Entries carry release ID, exact commit, destination, kind, claim token, status, and applicable artifact and production commit identities. Main releases and rollbacks share a lock. Ambiguous transitions require provider/Git reconciliation under that lock before resumption.

Give trusted read-only jobs contents:read and actions:read only where needed. Separate the ledger writer and provider operations as far as the account allows. Restrict ref updates to the approved writer, forbid force pushes and deletion, protect main, and verify that the writer can fast-forward state without bypassing the non-force contract. GitHub Free supports standard protected branches and rulesets on public repositories; private Free availability and actor restriction options must be checked in Settings → Rules. Repository visibility/plan and applicable ruleset features were not independently confirmed. If the required controls are unavailable at zero cost, keep hosted scheduling and state writes off and use a single owner-controlled manual release with a reviewed pinned manifest and written deployment receipt. No new paid service is needed.

### Infrastructure landing

PR #2 already exists and stays draft. Treat the old hosted deploy workflow as live until independent readback proves otherwise. See the current New Year cutover below for the paused landing, reviewed main checkpoint and provider safeguards.

### January release gates

Follow the New Year owner gates below. Rehearse final Preview and rollback, review the durable ledger requirement and record explicit authority. Historical sites and Studio remain separate.

[GitHub workflow runs](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_run) · [Workflow identity API](https://docs.github.com/en/rest/actions/workflows) · [GitHub ruleset availability](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets) · [Vercel Production build](https://vercel.com/docs/cli/build) · [Vercel alias readback](https://vercel.com/docs/rest-api/aliases/get-an-alias) · [Vercel promotion](https://vercel.com/docs/cli/promote)



## New Year release cutover

### Owner-initiated V3 cutover · local proposal, paused

This section supersedes every scheduled publication or legacy production example in this archive. Hosted PR #2 is still draft. These local changes do not govern main until separately reviewed and landed. The owner initiates the **protected squash merge of a separate promotion PR** at 2026-12-31 23:00 UTC (2027-01-01 00:00 Africa/Lagos). This is the merge target. Build, queue, CI and provider latency delay the public cutover. The merge and pre-promotion gates close at 2027-01-01 01:00 UTC exclusive. A hosted deadline at midnight requires a different, explicitly approved and rehearsed plan. No scheduler, release writer, privilege exception, bypass, automatic PR merge, launch tag, new credential or repository write scope is needed to merge. GitHub records the human decision.

**Before either main update**

1. Inspect both dashboards. Retain the known-good production V2 deployment and Git baseline, verify rollback rights, reconcile Git and the public alias, and rule out all parallel dashboard, hook, native Git and old workflow publishers. The current main deploy file does not honor the proposed pause secret. Do not rerun an old CI, approve an outstanding job or land any PR until it is safe. Keep authority explicitly paused, including throughout infrastructure integration. If that cannot be verified, stop.
2. Protect the existing Netlify publication *before* the infrastructure PR. Verify site identity, production branch, repository, base, root config path and overrides. Independently verify the publish lock or stopped builds, guard handling, hooks/manual access, a clear production queue and V1 health. Keep previews and branch builds disabled. Failed production builds do not pin a site. A simple Git rollback must retain netlify.toml. Never probe protection by deploying.
3. Keep infrastructure separate. Owner reviews all local changes including new files, then separately authorizes an update of draft PR #2. Verify the new head, CI, security results, independent approval, resolved threads, provider pause and rollback before any owner-approved infrastructure landing. That PR alone must preserve the main application. Its successful main CI should classify infrastructure only and skip the provider job. Read back V2 and V1. Record the resulting main commit as M. The deployed V2 checkpoint D may differ from M only by infrastructure.
4. Independently authorize the local V3 manifest and source caller. The unstaged candidate has no source commit yet. Verify the pinned reusable workflow and caller before enrollment. Require registered generation-caller.yml push success at exact approved V3 head S, registered ci.yml push success at M, the final frozen Preview rehearsal, hosted service and device checks, live rollback rehearsal, exact production project and CLI, quota and the owner launch decision. A branch name, green check on a different SHA or a provisional build cannot satisfy this gate.

**Owner preparation while paused**

- Record full SHA values, not abbreviations, in the approved record. S is the reviewed V3 head. M is the current protected main after the infrastructure checkpoint. In a separately approved clean preparation branch based on M, use the single-parent tree returned by the local launch-plan dry run. Central files in deployment/manifest.json come from M; all other paths, including deletions, modes and binaries, come from S. Do not merge the divergent V3 history directly. The planner constructs a temporary tree only, never updates a ref and does not produce a merge. The source caller is generation-owned and is excluded from promotion when absent on main.
- Prepare a single-commit promotion PR with that tree, sole parent M, same repository, and head H. Retain the head for verification. The PR must be open, ready, clean, manually reviewed and approved at H by an eligible independent human. Reviews of earlier revisions do not count. Confirm CI and all checks on the exact revision separately. No bypass, auto-merge, admin override, history rewrite, queue rewriting, rebase or two-parent merge. Baseline drift invalidates the plan. Rebuild and reapprove if any pin changes.
- Only after a separate account review, verify the following settings by name and owner-approved evidence. No values should go into logs or PRs. No value is created or set by this runbook.

| Storage | Name | Required value or purpose |
| --- | --- | --- |
| Repository secret | BP_PRODUCTION_AUTHORITY | paused until separately approved launch; launch for the bounded window only |
| Repository secret | BP_PRODUCTION_BASELINE_SHA | current verified V2 deployed source SHA |
| Repository secret | BP_PRODUCTION_BASELINE_DEPLOYMENT | current verified V2 deployment ID |
| Repository secrets | VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID | existing authorized Vercel production access |
| Repository secret | BP_NETLIFY_READ_TOKEN | authorized Netlify API credential for GET-only readback; provider token may have broader scope, so approve its minimum available access and expiry separately |
| Repository variable | BP_PRODUCTION_VERCEL_PROJECT | verified byteprowler project ID prj_fZjnSUQemzADvjna7oG44zEJR6wn |
| Repository variable | BP_VERCEL_CLI_VERSION | reviewed Node 26-compatible exact version; local Preview rehearsal verified 65.8.0 |
| Repository variable | BP_V3_APPROVED_SHA | final, fully tested V3 head; provisional candidate is not approval |
| Repository variable | BP_LAUNCH_MAIN_SHA | exact reviewed main head after infrastructure integration, separate from deployed V2 SHA |
| Repository variable | BP_LAUNCH_PR | exact promotion PR number, never PR #2 |
| Repository variable | BP_LAUNCH_PR_HEAD_SHA | exact reviewed single-commit head H of that PR |
| Repository variable | BP_NETLIFY_V1_GUARD_SHA | same reviewed main SHA after owner reconfirms root config, effective production build overrides, and no conflicting queue |
| Repository variable | BP_NETLIFY_SITE_ID | independently verified existing Netlify V1 project UUID |
| Repository variable | BP_NETLIFY_V1_DEPLOYMENT | currently verified published V1 deploy ID |
| Repository variable | BP_NETLIFY_V1_SHA | current verified V1 published source SHA |

**Read-only review and owner action**

- BP_LAUNCH_PR and BP_LAUNCH_PR_HEAD_SHA identify only the reviewed promotion PR and its exact head H. Pin M in BP_LAUNCH_MAIN_SHA, S in BP_V3_APPROVED_SHA and re-attest Netlify root handling for M in BP_NETLIFY_V1_GUARD_SHA. Keep site ID, publish ID and source tied to the deployed V1 bytes. Confirm lock or builds stopped through a supported readback. Hidden or missing metadata blocks. The Netlify credential is used only for GET, never for publishing. Missing read access is a stop, not permission to create a credential.
- Release control on main → owner-preflight is a read-only rehearsal with explicit paused authority. It checks the open PR and review state, protected rules, exact branch heads, first parent, tree split, registered main and v3 CI, root guard, full Netlify Production queue and published identity, Vercel version and V2 checkpoint. Rerun fresh just before the decision. It has no write path. A green plan alone does not approve a release. Confirm branch-review protection, required approvals, resolved threads, signed-in owner, frozen main, clean queue and the V1 lock in the UI too. GitHub's protection alone does not prevent a premature merge, so keep the PR in draft until this independent window review.
- Only after all gates and **separate explicit approval** may the owner proceed with the protected merge while paused. Reserve temporary launch authority for the subsequent owner dispatch after green CI. At or after the target the repository owner personally selects **Squash and merge** for that promotion PR through normal GitHub review. If blocked, miss the slot and reconcile. There is no scheduled Git operation. The squash result C must have exactly one parent M and the identical tree of H. Both H and C must match S outside the infrastructure list and M inside it. A release PR made from raw V3 would overwrite orchestration. After merging, keep main, V3 and the promotion head frozen until readback is complete.
- Main push CI must complete successfully. After verifying the registered main push, the owner must separately dispatch Deploy to Vercel on main. A merge or successful CI cannot start publication. The checked-out orchestration SHA, upstream SHA, current main and merged PR result must be C. Only attempt 1 for CI and deploy is accepted. An application change requires explicit launch authority, a personal owner merge, exact independent review, the verified rules and pins, and a merge time in the approved window. Authority paused, missing evidence, legacy mode, a later main commit or expiry blocks V3. The launch gate is repeated before production build, upload and promotion. Do not confuse disabled controller manifest targets with the separate deploy workflow's authority gate.

**Vercel identity and failure handling**

1. Verify Git deployment is disabled, the explicit Vercel project matches and the Production alias still points to the READY V2 deployment with the approved source. Pull Production settings locally on the authorized runner, build with the reviewed pinned CLI and compute the normalized SHA-256 digest of .vercel/output.
2. Recheck the launch and baseline, then stage the prebuilt production output with domain assignment skipped. Bind main commit C, artifact digest and run operation in metadata. Verify READY, target, project, exact artifact identity and deployment origin. Require HTTP 200 without redirects on /, /projects, /privacy and the exact verification path in the manifest. Compare the verification file body exactly as implemented. A protected preview returning a login redirect fails. Rehearse access first.
3. Recheck owner, timing, live main, Netlify and the V2 checkpoint. Only then can the hosted job promote that same staged URL. Re-read its identity and the public production alias deployment ID and project and repeat those four checks. Independently check cached assets, project detail, canonical origin, sitemap, robots, CSP, APIs, contact and V1 again. This is a future workflow contract. Hosted staging, promotion, rollback and identity verification on V3 are pending.
4. Pause immediately after success, cancellation or failure. A queued job may have captured earlier secret settings. Concurrency, current-head checks and first attempts reduce replay risk but do not provide a durable exactly-once ledger. Reconcile the exact PR, commit, run, operation, staged and public IDs before any new attempt. On failed staging leave the V2 alias in place. On live failure separately authorize restoration of the recorded READY V2 deployment, then verify alias, V2 health and Netlify. Reconcile Git with a fresh reviewed linear PR. Pause on ambiguity. No blind retries, automatic host rollback or Cloudflare handoff.

References: https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule ; https://docs.github.com/en/actions/concepts/security/github_token ; https://open-api.netlify.com/ ; https://vercel.com/changelog/node-js-26-lts-is-now-generally-available-on-vercel .
### Cloudflare compatibility block

There is no tracked Wrangler configuration, existing Cloudflare project identity, or Pages-compatible build output for v3 or v2. Neither .next nor .next/standalone is a static Pages artifact. A static export would lose existing API functionality. Do not upload either directory to Pages or invent a project name. A full-stack Workers build, or a verified compatible Pages artifact that preserves the required functionality, must be approved and tested separately before V3 development hosting or a V2 handoff can be enabled. The Vercel job only reports the blocked handoff after successful live V3 verification. All Cloudflare targets remain disabled.

For a future approved Cloudflare integration, confirm the actual project, provider runtime and account, install and pin the verified adapter/build tooling for that target, and test the resulting artifact and server/API routes on an isolated environment. Scope CLOUDFLARE_API_TOKEN to the required account and deployment permission and use CLOUDFLARE_ACCOUNT_ID for that account. Do not create credentials for this checkpoint. Before any future V2 upload to the shared Cloudflare live target, read back the pinned V3 deployment on the public Vercel alias and verify health, then claim the handoff durably and pin the exact remote v2 SHA. Reconcile any lost response before retrying. Local v2 was one commit behind its cached remote at review.

### Rehearsal without launch

Run node --test scripts/release/*.node-test.mjs and node scripts/release/cli.mjs validate. For a local read-only promotion rehearsal, run node scripts/release/cli.mjs launch-plan APPROVED_V3_SHA EXPECTED_MAIN_SHA using exact reviewed refs. This computes the candidate tree and parents without changing a branch or calling either provider. Once the instructions are on main, Release control → launch-plan gives the same no-provider rehearsal. Keep authority paused and use CI on the infrastructure draft to validate the code. The Cloudflare compatibility check is still a prerequisite to any hosted V3 development deployment.

[Cloudflare Pages Next.js support](https://developers.cloudflare.com/pages/framework-guides/nextjs/) · [GitHub workflow discovery](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows) · [Vercel staged production deployments](https://vercel.com/docs/cli/deploy)


### V1 protection on Netlify main

Earlier owner evidence reported main tracking and disabled previews. Reconfirm both in the dashboard. The current V1 publication 6a99ff41fcc1510008f4d737 comes from c63d205c13f2bae097a42503cdf1511b3388e6f1, one commit behind origin/v1. The current main tree lacks the guard.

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
