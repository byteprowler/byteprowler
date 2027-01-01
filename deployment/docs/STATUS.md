# Infrastructure handoff

## Merged V3 gate on fix/v3-owner-window

This branch starts directly from PR #5 at 47d2f720f41ae94ed37a717606c48ef34e2c6955. The original checkout was clean. The owner authorized a branch push and draft PR for review. Pin the final reviewed head from GitHub and keep the branch accessible. [Owner procedure](milestones/merged-v3.md) and [verification](VERIFICATION.md#merged-v3-gate) supersede the earlier draft #2 hold.

PR #5 had no submitted approvals at inspection. Review the original application and these release changes together. Check all hosted results on this exact head. The reviewer must submit the specified approval after the draft becomes ready. Owner integration, provider readback, guard attestation, release timing and production authority require separate decisions.

## Hold · local owner dispatch only

Draft #2 still lacks the 20-path revision. Its hosted head and the live main publisher remain unsafe to rely on. The local index is empty. Production now requires a separate owner dispatch following the protected application squash and verified push CI. See [exact scope and merge checks](milestones/owner-launch.md). Verify the existing publisher is isolated and V1 is protected before any landing.

## Current handoff · owner merge required

Local infra/release-engineering at d33f7a438f429656b44a7318d7b8e72b48516e6d, index empty. Replaced the scheduled writer with a read-only owner preflight and protected promotion PR checks. Include the new owner-launch script and tests alongside both scheduled script deletions in review. 25 checks and validation passed. [Latest review, provider evidence and blockers](milestones/owner-launch.md). Verify the V1 lock and legacy publisher isolation before any infrastructure landing. Keep PR #2 draft and production paused. No hosted changes. Earlier handoffs below are historical.

## Git and scope

Active infra/release-engineering at 4fbf984c0633a151fabb70343af4d3c2c872443e, matching cached remote; four commits ahead of cached main (1eac563eb5121e7807a984c473af5f27c1737b82), zero behind. Latest live read confirmed current main and PR #2 at the recorded heads. Four commits: c217556 foundation; c6ec872 Node test isolation; 7030ad1 preview workaround; 4fbf984 reversal. The latter two cancel in the application tree. Draft PR #2 last observed at 4fbf984 with green GitHub CI and GitGuardian; current hosted state must be refreshed.

Existing unstaged files at entry: .github/workflows/deploy.yml and release-control.yml; deployment/README.md and manifest.json; scripts/release/cli.mjs, controller.mjs, controller.node-test.mjs, production-gate.mjs, production.mjs, production.node-test.mjs, vercel-check.mjs; untracked netlify.toml and scripts/release/rehearse-vercel.ps1. Continuity adds deployment/AGENTS.md, scripts/release/AGENTS.md, deployment/docs and a runbook index. No files staged at entry. Preserve the thirteen pre-existing changes. No changes to main, v3 or Studio authorized.

## Current milestone

Documentation continuity for local R5A.2 and New Year launch follow-up. Foundational CI and ledger plans exist; production write operations have no authorization in this session. The new workflow defaults to paused; legacy main workflow predates the gate. Do not confuse local edits with deployed GitHub workflow definitions.

## Latest read-only pre-merge review

**BLOCKED for landing.** GitHub confirmed live main at 1eac563eb5121e7807a984c473af5f27c1737b82 and PR #2 open/draft at 4fbf984c0633a151fabb70343af4d3c2c872443e. Its [CI run](https://github.com/byteprowler/byteprowler/actions/runs/49159787029/job/151225728872) and GitGuardian checks are successful. The PR does not contain netlify.toml; the safeguard and rehearsal are still local. The latest query returned 25 legacy deployment workflow records and 24 main push CI records, all completed. The latest deployment workflow was skipped. Local diff check passed; existing unstaged and untracked files remain, with no staged changes.

Netlify public metadata confirmed published V1 deploy 6a99ff41fcc1510008f4d737 at c63d205c13f2bae097a42503cdf1511b3388e6f1, state ready, original branch patch001. The complete public listing returned 22 deploys and zero nonterminal production deploys. Public build settings did not expose the production branch, root/base, config path, or build command. Netlify CLI and an authenticated provider connector were unavailable. Root handling and absence of overrides are unverified. The local netlify.toml has production ignore exit 0 and fallback command exit 1; it cannot protect the hosted PR until included. Do not test by deploying production.

Vercel baseline PASS on authenticated CLI retry after the owner selected the correct account. Vercel CLI 51.4.0 whoami returned byteprowler; inspect of byteprowler.vercel.app returned dpl_DQzYEPSudWJmvmRytmUsaPhK8vp6, target production and READY. A production deployment listing for project byteprowler filtered by exact githubCommitSha=1eac563eb5121e7807a984c473af5f27c1737b82 returned the same deployment ID. This verifies the documented pair through authenticated alias readback and provider Git metadata. The earlier public API HTTP 403 and stalled CLI inspection are superseded by the successful retry. The subsequent provisional Preview rehearsal passed after the CLI/runtime update (details below). The local rehearsal now uses the verified existing project with explicit Preview-only settings and build arguments.

Latest GitHub read verified repository secret names BP_PRODUCTION_AUTHORITY, BP_PRODUCTION_BASELINE_SHA and BP_PRODUCTION_BASELINE_DEPLOYMENT, plus VERCEL_TOKEN, VERCEL_ORG_ID and VERCEL_PROJECT_ID. Repository variable names list was empty. Secret values cannot be read; owner previously confirmed paused, and no values/settings were changed. Current main is still 1eac563eb5121e7807a984c473af5f27c1737b82. PR #2 open, draft, head 4fbf984c0633a151fabb70343af4d3c2c872443e, CI and GitGuardian green on that hosted commit. Local changes not represented there.

### Preview rehearsal preparation

**PASS for provisional local Preview rehearsal.** Owner authorized committed V3 SHA 6a2385c73ef915369653f8e49d9d025e17682d4e as a provisional rehearsal candidate. Detached checkout C:/Users/joshu/.codex/worktrees/vercel-preview-rehearsal/bytepr0wler was verified clean and linked to existing byteprowler project prj_fZjnSUQemzADvjna7oG44zEJR6wn. CLI 51.4.0 previously rejected project Node 26.x. Official Vercel Node 26 announcement specifies CLI 65.8.0 or later for Node 26 Functions: https://vercel.com/changelog/node-js-26-lts-is-now-generally-available-on-vercel. Temporary pnpm tool cache provided CLI 65.8.0, Node 26.15.1 and pnpm 12.30.1. The new CLI supports --environment=preview; script and guard test were updated accordingly, and standalone server resolves the actual Node executable rather than a package shim. All four isolated safety guard checks passed.

Preview-only pull succeeded and exact project link rechecked. Local Vercel build returned status ok, target preview; TypeScript completed in 39.1s, Next.js 16.4.6 compiled in 33.9s, 25/25 static pages generated. Vercel locally created output and serverless functions. Four HTTP 200 loopback checks passed: /, /projects, /privacy, /google1ab91fb4cfeffaae.html (verification content also matched). Script exit 0; standalone server stopped. No actual deployment, alias, promotion, push, merge, PR mutation, scheduling or provider configuration change occurred. No secret values printed. Hosted packaging/production parity and final SHA approval remain unverified; PR #2 landing remains blocked on the independent Netlify and GitHub configuration gates below.
### Required manual confirmations and next action

1. Netlify: byteprowler project → Project configuration → Developer settings → Continuous deployment → Branches and deploy contexts. Verify Production branch and confirm Deploy Previews and Branch deploys are None. In Build settings verify the base/package directory is the repository root (or otherwise resolves root netlify.toml), and check effective production build command/config precedence for overrides. In Deploys confirm V1 is published and no older production build is queued/running. The guard applies only once the incoming tree contains it.
2. Vercel: production baseline verified through authenticated CLI; retain the recorded pair. Before any rehearsal, verify the existing project ID under Settings → General and match the isolated candidate link.
3. GitHub: Settings → Secrets and variables → Actions → Secrets. Confirm explicit paused authority and the verified baseline pair; the three names exist. Required remaining nonsecret configuration belongs in Variables. Review the full local diff, including continuity docs and guard, before an approved update to draft PR #2. Recheck hosted CI, main and queues before landing. Keep Cloudflare disabled.

No application, workflow, provider configuration or hosted state changed. The rehearsal script, guard tests and related documentation were updated locally and remain unstaged.

## Last known hosted evidence (historical)

Owner-confirmed Vercel public V2 checkpoint: dpl_DQzYEPSudWJmvmRytmUsaPhK8vp6 from 1eac563eb5121e7807a984c473af5f27c1737b82 on byteprowler.vercel.app. Netlify last observed published V1 deploy 6a99ff41fcc1510008f4d737 from c63d205c13f2bae097a42503cdf1511b3388e6f1; owner reported production tracking main and previews/branch deploys disabled. A failed V2 build is no safeguard. Later v1 ref can advance independently. Earlier hosted audit found baseline variables absent and queues clear. The latest review verified the three repository secret names, main unchanged and draft PR checks green. Secret values were not refreshed. Recent live queue reads (10 deploy runs, 10 main CI runs) each returned zero non-completed runs. Existing Vercel repository secret names were present; values/scopes unverified.

## Blockers and exact next task

Immediate next action: owner verifies Netlify production branch, root configuration handling, production overrides and pending queue, then confirms the three existing repository secret values at an approved configuration checkpoint. The Vercel baseline check is complete. Recheck live main, PR checks and legacy deployment/CI queues before landing. Review the complete unstaged infrastructure diff including the continuity records, then obtain approval for final draft PR update and review hosted CI on that exact commit. The Netlify guard must be included before landing, and the landing cannot rely on the old failed builds. Manual publication, direct uploads, older queued commits and config overrides can bypass it. See runbook.

The provisional isolated candidate and Preview project link are verified; local Preview build and all four loopback routes passed using CLI 65.8.0 and Node 26.15.1. Final V3 release SHA approval remains outstanding. Hosted ledger protection, exact final V3 SHA, approved candidate tree, staged artifact identity, rollback and launch authorization remain outstanding. Keep Cloudflare disabled. No date or prior approval authorizes a current release. Do not activate authority or schedule during the continuity session.
