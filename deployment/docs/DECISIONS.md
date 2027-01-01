# Release decisions

## Historical owner squash and fresh release consent

Tie the V3 application tree to the original squash and enforce a second, infrastructure-only squash directly above it. Require independent review of both V3 pins on the follow-up head before its owner merge. Preserve the exact generation caller blob observed in PR #5. The two-hour ceiling carries forward the original maximum duration. Fresh owner consent binds the final SHA and both UTC bounds. A past merge time cannot authorize publication.

## Owner-only publication

Replace CI completion with an owner dispatch on current main. CI is evidence for the reviewed application squash. Only explicit launch authority can pass the application gate. Workflows never set authority or write Git. Keep preflight read-only.

| Decision | Evidence / rationale |
|---|---|
| Central orchestration on main | Runbook, registered workflow identities; branch callers stay minimal and read-only. |
| Exact approved source tree and current production baseline | controller.mjs and production.mjs plan history-preserving promotion and rollback; guard owned paths. |
| Production default paused | production.mjs; explicit owner setup and exclusive authority; launch requires approved owner squash of a pinned promotion PR. |
| Durable claim via Git state branch | ledger.mjs and mocked tests; non-force updates, shared production claim, reconcile ambiguous effects, no exactly-once provider guarantee. |
| Protect V1 | Netlify root config in local working tree; ignore normal production build and fail fallback command, preserve during promotion and rollback. Hosted recognition unverified. |
| Separate test runners | Explicit *.node-test.mjs names avoid Vitest jsdom discovery; CI runs both suites. |
| Cloudflare deferred | V2/V3 standalone Next API routes need a compatible full-stack target, no verified project. |
| Continuity location | deployment/ is already infrastructure-owned; keep records here with scoped AGENTS in deployment and scripts/release to avoid root application-doc conflicts during promotion. |

For future significant decisions record date or commit, evidence, alternatives, consequences and owner approval. The runbook holds full rationale.

Preview rehearsal uses the existing verified Vercel project ID with explicit Preview environment for pull and local build; production targets are rejected. Owner confirmed there is no separate Preview project. Existing link and clean approved SHA checks remain mandatory. No hosted deployment is authorized.

Owner cutover supersedes scheduled Git publication. Main requires linear history and protected review. Compare the reviewed PR and owner squash against the same main parent, infrastructure and approved V3 application. Recheck authorization through staging and promotion. [Owner handoff](milestones/owner-launch.md).
