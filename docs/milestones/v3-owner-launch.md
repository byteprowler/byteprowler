# V3 release handoff · 31 December 2026

**Hold production.** Target owner action is 31 December 2026 at 23:00 UTC, midnight on 1 January 2027 in Lagos. Public availability follows CI, staging and promotion. A guaranteed midnight switchover requires a separately rehearsed plan.

## Source review

The [local candidate manifest](v3-candidate.json) starts at 46983a6388b446597f8747c1b8688c26519dc20c. Use the listed working blobs, including the poster image type guard, instead of the partial index. Keep the manifest outside its own inventory. The base already tracks the earlier V3 SQL. Omit that migration from the release tree in an isolated checkout. Preserve the revised SQL and untracked fixture in the development checkout for a separate rollout. No migration or counter settings accompany the portfolio.

## Owner exception pending

Record this only with explicit owner approval on the reviewed source. “I approve deferring hosted Supabase verification for the homepage counter on V3 SHA ___, owner ___, UTC ___. Counting stays disabled. I accept an uncounted period with no backfill. Verify the hosted counter separately before enabling it.” This exception covers only the counter. Launch approval remains separate.

The homepage omits the widget even after opt-in. GET and POST /api/view return HTTP 200 with a null count before database access. Check these behaviors on the final source. See the [independent rollout](v3-homepage-visits.md).

Compare a future source revision with the manifest by taking its recursive Git file list, sorting by path bytes, then hashing each UTF-8 record as mode, one space, Git object ID, tab, path and LF into one SHA-256 stream. Compare the digest and all changed entries. Reissue the record and rerun verification on drift. The GitHub source identifier must be the actual reviewed commit SHA.

- Reviewed the entrance, schedule, register layer, tests and tracked changes together with the new files. The 460 ms masthead and 360 ms identity settle have visible initial text. Only the press contains the 15 flakes and two New Year bursts. See [local review](seasonal-print.md).
- Lockfile-only transitive resolutions address the production audit. The read-only generation caller pins the reusable workflow at d33f7a438f429656b44a7318d7b8e72b48516e6d. Review and enroll it with the trusted infrastructure. It belongs to the source branch. The promotion preserves main's workflow inventory.
- The local release worktree is separate. See its deployment/README.md, New Year release cutover, and deployment/docs/milestones/owner-launch.md. The hosted draft lacks these changes.

## Required owner evidence

1. Confirm V2 rollback rights and isolate the legacy main publisher. Current main 1eac563eb5121e7807a984c473af5f27c1737b82 can publish on successful main CI without the proposed pause gate. Confirm explicit paused authority. Vercel readback identified READY V2 dpl_DQzYEPSudWJmvmRytmUsaPhK8vp6 at that source.
2. Confirm Netlify locks, build settings, effective root configuration, queue and hooks before any landing. V1 6a99ff41fcc1510008f4d737 is still published from c63d205c13f2bae097a42503cdf1511b3388e6f1, one commit behind origin/v1. Verify again after each step. Main and the hosted draft lack the proposed root guard.
3. After separate approval, review infrastructure draft #2 with the local changes and fresh hosted checks. Require protected review, paused infrastructure-only landing, provider readback and a new main pin. Verify required account inputs, Netlify read access and exact registered push CI for main and V3. Approve the final V3 commit only after clean frozen CI, isolated Preview rehearsal, real devices, accessibility, live services and recovery checks in the [release checklist](../../RELEASE_CHECKLIST.md).
4. Prepare a separate one-commit application promotion PR based on reviewed main, carrying its infrastructure and the exact approved V3 application. Pin both sources, PR number and head. Require independent approval on that exact head, resolved threads and successful CI. Run owner-preflight while paused. The owner must separately authorize launch and personally squash through branch protection in the window. Keep all heads frozen. Missing evidence, drift or a missed window stops the operation.
5. Keep authority paused through the merge and successful registered main push CI. Under the local revision only the owner can then explicitly dispatch Deploy to Vercel on current main with separately authorized launch authority. It validates owner, single parent, application and infrastructure trees, window, Netlify, V2 baseline and CI provenance. It builds Production once, stages with domain assignment skipped, checks source, digest, operation, project and READY identity, then checks /, /projects, /privacy and /google1ab91fb4cfeffaae.html including body. It repeats the gates before promoting the same deployment and verifies the public alias ID and routes. Pause after any outcome. Reconcile provider state before retry or separately authorized rollback. Verify V1 again.
