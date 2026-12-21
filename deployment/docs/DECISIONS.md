# Release decisions

| Decision | Evidence / rationale |
|---|---|
| Central orchestration on main | Runbook, registered workflow identities; branch callers stay minimal and read-only. |
| Exact approved source tree and current production baseline | controller.mjs and production.mjs plan history-preserving promotion and rollback; guard owned paths. |
| Production default paused | production.mjs; explicit owner setup and exclusive authority; launch requires approved two-parent V3 merge. |
| Durable claim via Git state branch | ledger.mjs and mocked tests; non-force updates, shared production claim, reconcile ambiguous effects, no exactly-once provider guarantee. |
| Protect V1 | Netlify root config in local working tree; ignore normal production build and fail fallback command, preserve during promotion and rollback. Hosted recognition unverified. |
| Separate test runners | Explicit *.node-test.mjs names avoid Vitest jsdom discovery; CI runs both suites. |
| Cloudflare deferred | V2/V3 standalone Next API routes need a compatible full-stack target, no verified project. |
| Continuity location | deployment/ is already infrastructure-owned; keep records here with scoped AGENTS in deployment and scripts/release to avoid root application-doc conflicts during promotion. |

For future significant decisions record date or commit, evidence, alternatives, consequences and owner approval. The runbook holds full rationale.

Preview rehearsal uses the existing verified Vercel project ID with explicit Preview environment for pull and local build; production targets are rejected. Owner confirmed there is no separate Preview project. Existing link and clean approved SHA checks remain mandatory. No hosted deployment is authorized.

Scheduled release: use fixed 2026 UTC window plus atomic exact-lease main/tag claim and existing trusted CI deployment. GitHub auto-trigger requires an authorized dedicated writer. Hosted main currently enforces linear history/PR rules, requiring owner approval of narrow release authorization before attempting exact two-parent promotion. Netlify GET checks and owner SHA-bound dashboard confirmation are mandatory. Three production configuration values are repository secrets by verified name; no values read.
