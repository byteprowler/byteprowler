# Owner launch review · 2026-12-26

**HOLD** for 31 December 2026 23:00 UTC. Local infrastructure changes on infra/release-engineering at d33f7a438f429656b44a7318d7b8e72b48516e6d are unstaged, including new owner checks and tests. Draft PR #2 points to this commit and excludes the local changes. The V3 source review is separate. Production authority has not been read back.

## Exact revision for draft #2

Include only the following delta from d33f7a4, including additions (A) and removals (D). Keep V3, SQL and provider settings separate.

```text
M .github/workflows/deploy.yml
M .github/workflows/release-control.yml
M deployment/README.md
M deployment/docs/DECISIONS.md
M deployment/docs/LEARNING.md
M deployment/docs/PRODUCT.md
M deployment/docs/ROADMAP.md
M deployment/docs/STATUS.md
M deployment/docs/VERIFICATION.md
M deployment/docs/milestones/README.md
M scripts/release/cli.mjs
M scripts/release/controller.mjs
M scripts/release/controller.node-test.mjs
M scripts/release/production-gate.mjs
M scripts/release/production.mjs
M scripts/release/production.node-test.mjs
D scripts/release/scheduled-launch.mjs
D scripts/release/scheduled-launch.node-test.mjs
A deployment/docs/milestones/owner-launch.md
A scripts/release/owner-launch.mjs
A scripts/release/owner-launch.node-test.mjs
```

Release control plans and preflight are read-only. The scheduled writer and its token dependency are gone. Deploy to Vercel accepts only a first-attempt personal owner dispatch on current main. The infrastructure delta is ineligible even with launch authority. Keep authority paused. Successful CI alone cannot publish with this revision. Hosted #2 still contains the old automation.

## Evidence before landing

- GitHub main requires a PR, one approval, linear history and resolved conversations. Squash is available. PR #2 is draft and blocked. Green checks cover only its hosted revision. Confirm protection, independent review, current exact checks and no bypass at each decision. Hosted main can publish directly after successful CI and ignores the proposed pause setting. No pending release seen in the sampled runs. Recheck before either merge.
- Authenticated Vercel production alias byteprowler.vercel.app matched READY V2 dpl_DQzYEPSudWJmvmRytmUsaPhK8vp6, source 1eac563eb5121e7807a984c473af5f27c1737b82 and expected project. Native Git deployment disabled at inspection. Preserve this rollback point. Confirm current secrets with the owner. Hosted authority values are private.
- Netlify still serves 6a99ff41fcc1510008f4d737, source c63d205c13f2bae097a42503cdf1511b3388e6f1 from patch001, one commit behind the current V1 tip. Public checks returned HTTP 200 on both sites. Of 18 production records, one was ready and 17 failed. No pending publication observed. Lock, stopped builds, repository settings, config resolution and hooks remain unverified. Main and hosted PR #2 lack the local production guard. Verify protection **before** any main update.
- Repository variables were empty, Netlify read access was missing and only CI and Deploy to Vercel were registered. Verify the generation workflow and source push for the later application promotion. Keep PR #2 draft, authority paused and the existing provider configuration intact pending separate review.

## Local evidence

Offline gate checks rejected automatic events and a non-owner. Both paused and launch owner fixtures classified the draft tip as infrastructure against origin/main and emitted deploy=false. The 25 Node release checks and manifest validation passed. YAML parsing and whitespace checks passed. Local planning exercised historical refs only. The infrastructure production audit cleared the high threshold with two moderate findings. CI can change as the registry changes. Neither the protected merge nor staged upload, domain assignment or recovery was exercised. The current dry run lacks hosted rollback and durable transaction evidence.

Follow the [owner cutover](../../README.md#new-year-release-cutover). Freeze the approved source, reviewed main, PR head and checkpoints. Verify first-run provenance, production health, Netlify lock and rollback access. Record the owner decision and reconcile any ambiguous outcome before another attempt.
