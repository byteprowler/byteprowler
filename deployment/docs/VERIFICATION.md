# Infrastructure verification

## Merged V3 gate

Local Windows checks on the main-based fix/v3-owner-window checkout passed the Node 26 release suite, manifest dry run, PowerShell guard fixtures, tracked secret scan, YAML parsing and whitespace review. Tests use temporary Git histories and simulated GitHub Actions, PR, review, CI and Netlify responses. They cover both paused merged-PR preflight and explicit owner verification, expiry during readback, approval and SHA drift, false authority, post-merge application changes and lost V1 lock.

Read-only inspection confirmed PR #5 was owner-merged with the approved V3 tree, single main parent and a single extra central path, the pinned generation caller. Push CI succeeded for the application head, reviewed main and #5 squash. No review was recorded on #5. Follow-up approval, squash, successful CI, production checkpoints, credentials, provider health, window and dispatch remain unverified. No live preflight or hosting operation ran.

## Local dispatch revision · draft #2 base d33f7a4

25 release tests, manifest validation and parsing of five workflow definitions passed locally. Offline production-gate fixtures rejected push, schedule, workflow completion and another user's dispatch. Owner dispatch for the infrastructure delta from origin/main to the draft HEAD returned deploy=false under both paused and launch modes. Local workflow edits were inspected separately. Hosted checks, provider configuration, live approvals and publication were outside this exercise.

Record exact commit, dirty state, command, result, environment and limitations. Do not include secret values.

Historical evidence from prior reviews: 19 release-engineering Node tests passed after the local safeguard, including preservation in promotion and rollback fixtures, manifest and diff checks, both Netlify shell exit codes, synthetic local route verification and matching production project rejection. GitHub CI and GitGuardian passed on 4fbf984, before the current unstaged changes. Real Preview build, hosted guard recognition and provider write behavior remain unverified.

Reproduce local checks in this worktree:

- node --test scripts/release/*.node-test.mjs
- node scripts/release/cli.mjs validate
- git diff --check (include new files in scope review)
- node scripts/release/cli.mjs launch-plan APPROVED_V3_SHA EXPECTED_MAIN_SHA computes a local tree object without changing refs or contacting providers.
- Netlify guard commands should return 0 (ignore) and 1 (fallback production build).
- scripts/release/rehearse-vercel.ps1 supports local Preview build and loopback route checks after separate authorization. Synthetic fixtures are distinct from actual Vercel output.

This documentation session only reviews source/history and checks documentation scope/links; no application, provider, or release tests performed.

Preview-only rehearsal update: pwsh -NoProfile -File scripts/release/rehearse-vercel.tests.ps1 passed four isolated checks (shared project accepted, non-Preview targets rejected, link checks, fixed command allowlist). No rehearsal or hosted call executed. Node release tests 19/19 passed, manifest validation and diff check passed.

Provisional rehearsal 6a2385c73ef915369653f8e49d9d025e17682d4e: clean detached checkout, frozen install, exact existing Vercel link and Preview pull PASS. Pinned CLI 51.4.0 requires --target preview; corrected guard tests 4/4 PASS. Build failed before compilation because CLI rejects project Node 26.x. Four route checks not reached. No deployment or hosted changes.

Local provisional Preview rehearsal PASS at 6a2385c73ef915369653f8e49d9d025e17682d4e: Vercel CLI 65.8.0, Node 26.15.1, pnpm 12.30.1, Next.js 16.4.6. Explicit Preview pull/build; status ok target preview, TypeScript 39.1s, compilation 33.9s, static pages 25/25. Four loopback routes HTTP 200 and verification content exact; process exit 0. Guard checks 4/4 pass. No deployment or production changes.

Scheduled-release local implementation: 24/24 Node release tests passed, including five new scheduled launch gate/CI/Netlify/atomic push/workflow-context cases. Atomic operations executed on disposable bare Git repositories only; no remote writes. Manifest validation, JavaScript syntax and YAML parse (ci, generation-ci, deploy, release-control) and diff checks passed. Live GitHub confirmed draft PR #2 at 4fbf984 with CI and GitGuardian success; main 1eac563; three production repository secret names present (values unknown); 0 non-completed in each recent deploy/main CI listing; main protected by PR/linear-history rules and an always-bypass repository role. Future release credential eligibility remains unverified.

## Protected owner launch · local only

[Evidence and blockers](milestones/owner-launch.md). The hosted draft predates this verification.
