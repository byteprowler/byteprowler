# Owner release of merged V3

PR #5 is closed and merged. This runbook supersedes the New Year schedule, open promotion PR instructions and automatic publishing examples. It records a local change awaiting independent review and separate owner authorization. Main CI and PR merges do not publish.

## Evidence and approval

PR #5 had no recorded reviews at inspection. The owner must obtain an independent review of the V3 changes and the release patch before the second squash. A merge, comment or CI result cannot supply that approval.

1. Keep production authority paused. Preserve the original v3 ref and its registered push CI. Compare the V3 head with the PR #5 result. Their Git trees must match, including the pinned, read-only generation caller. The gate checks protected main, linear history, squash permission and thread resolution. Verify the provider locks, rollback access, public alias, V1 identity, build overrides, clean queues, V2 checkpoint, production isolation, rehearsed Vercel CLI and release health routes independently.
2. For future authorized integration, use one same-repository release PR based directly on the #5 squash. Its changes are limited to scripts/release/, the two manual workflows, deployment/README.md and deployment/docs/. Retain both branch heads for full-history checkout. A second person must inspect the application diff from the pre-V3 main through #5, the original V3 head, and the release PR at its final SHA. Check hosted CI, security and all other check results, including the earlier V2 Cloudflare failure. Resolve all review requests. A trusted human member or collaborator independent of both PR authors and the owner must use **Approve** on the exact release PR head before merge. The entire review body must be the line below. A new head requires a fresh review.

```text
Approve V3 d7f68dc63766d42b73ffce43f26fdb9df522ab9a 47d2f720f41ae94ed37a717606c48ef34e2c6955
```

3. Only after separate authorization may the personal owner squash that reviewed release PR through protected main. Keep its head accessible for the ancestry and tree comparison. PR #5 and the gate PR must each be closed, merged by the owner, same repository, single parent, exact base, head and squash, with the reviewed tree. The release result must be the immediate child of #5 and match live main, both checkouts and the workflow SHA. A later main change needs a fresh review of the release design. The gate verifies successful registered push CI at the original main parent, original V3 head, V3 squash and release squash. Both squash runs require attempt one.

## Repository configuration

Use full lowercase Git SHAs. The original three revisions below come from local Git at inspection. Compare them independently with GitHub before use. All variable names and secret names below correspond to the workflow bindings. Keep credentials and provider values out of the repository.

| GitHub Actions variable | Value |
| --- | --- |
| BP_LAUNCH_PR | 5 |
| BP_LAUNCH_MAIN_SHA | 732f2014a56a5037221baf81599f5db9eaf11315 |
| BP_V3_APPROVED_SHA | d7f68dc63766d42b73ffce43f26fdb9df522ab9a |
| BP_LAUNCH_PR_HEAD_SHA | d7f68dc63766d42b73ffce43f26fdb9df522ab9a |
| BP_LAUNCH_MERGE_SHA | 47d2f720f41ae94ed37a717606c48ef34e2c6955 |
| BP_RELEASE_PR | Follow-up gate PR number in decimal |
| BP_RELEASE_PR_HEAD_SHA | Independently approved final head of the gate PR |
| BP_RELEASE_SHA | Owner squash result of the gate PR, exactly current protected main |
| BP_RELEASE_WINDOW_START | Owner-approved UTC start, YYYY-MM-DDTHH:mm:ssZ, inclusive |
| BP_RELEASE_WINDOW_END | UTC end, same format, exclusive, strictly later and at most two hours after start |
| BP_NETLIFY_V1_GUARD_SHA | Same as BP_RELEASE_SHA after re-attestation of the effective Netlify guard on that exact tree |
| BP_NETLIFY_SITE_ID | Existing V1 site UUID |
| BP_NETLIFY_V1_DEPLOYMENT | Verified published V1 deploy ID |
| BP_NETLIFY_V1_SHA | Full source SHA of that published V1 deploy |
| BP_PRODUCTION_VERCEL_PROJECT | Verified production project ID matching VERCEL_PROJECT_ID |
| BP_VERCEL_CLI_VERSION | Independently reviewed exact Node 26-compatible CLI version, minimum 65.8.0 |

| GitHub Actions secret | Purpose |
| --- | --- |
| BP_PRODUCTION_AUTHORITY | Explicitly paused for preflight. Only launch admits the separate owner publication dispatch. |
| BP_PRODUCTION_BASELINE_SHA | Source SHA of the verified live V2 deployment. Only infrastructure may differ from this SHA through the main parent of #5. |
| BP_PRODUCTION_BASELINE_DEPLOYMENT | Exact live V2 deployment ID for the public alias and rollback checkpoint |
| BP_NETLIFY_READ_TOKEN | Approved minimum-scope Netlify credential for GET-only verification |
| VERCEL_TOKEN | Authorized production Vercel access |
| VERCEL_ORG_ID | Verified production account or team ID |
| VERCEL_PROJECT_ID | Exact production project ID |

GitHub supplies github.token as GH_TOKEN. The workflows request read access to actions, contents and pull requests. The two workflows share a concurrency group. Keep production isolated from other publishers, including queue retries and Git-triggered builds. Confirm the public V1 site is locked or builds are stopped, its source and repository match, the root guard is effective, and the production queue is clear. Preserve the Vercel alias and READY deployment checkpoint.

## Owner procedure after review

1. Freeze main, v3 and the release head. Confirm the window and allow enough time for the build and readbacks. Both the dispatch creation time and the time of each check must fall in the window. The historical merge dates may precede it. Missing, malformed, inverted, future, expired or oversized windows block authorization.
2. During the window, with BP_PRODUCTION_AUTHORITY explicitly set to paused, the personal owner runs **Release control** on main with operation **owner-preflight**. This reads GitHub, Netlify and the Vercel baseline. Stop if any identity, review, CI, branch protection, guard, live project or checkpoint differs.
3. Only with separate owner approval and a green paused preflight for the exact settings, the owner may temporarily select launch authority and manually dispatch **Deploy to Vercel** on main. The required approval input is the following three actual values separated by single spaces, without labels or brackets.

```text
<BP_RELEASE_SHA> <BP_RELEASE_WINDOW_START> <BP_RELEASE_WINDOW_END>
```

4. Only first-attempt owner runs are eligible. The gate checks production provenance before authorization and repeats the readbacks before build, staging and promotion. After each checkpoint the workflow checks time again. A staged deployment has domain assignment skipped. Promotion requires exact project, SHA, artifact digest, operation, URL and health checks. Expiry blocks any remaining operation. A provider operation already in flight can finish after expiry.
5. Return authority to paused immediately after success, failure or cancellation. If the window expires or an operation is ambiguous, reconcile the live alias, staged identity, V2 rollback checkpoint and V1 publication before a new decision. Never retry a promotion blindly. Advance both baseline pins together only after verified production readback and separate approval. Cloudflare and Netlify publication remain outside this workflow.
