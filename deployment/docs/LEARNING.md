# Infrastructure learning

## Merged PR evidence

GitHub squash results have a different commit identity from a reviewed PR head. Check both the one-parent lineage and tree equality. Use the owner dispatch creation time and a fresh clock after external reads to avoid authorizing stale queued work.

An owner merge alone leaves a second automatic path when a production workflow listens to CI completion. Check both workflow triggers and executable eligibility with an infrastructure-only diff, even under launch authority.

- GitHub trigger discovery depends on the real default branch and pushed workflow definitions. Cached origin/HEAD can be stale. Use registered workflow IDs and pinned SHAs.
- A provider build can be triggered outside GitHub Actions. Netlify preview disablement does not disable production tracking; failed builds provide no protection.
- Source commit, build artifact, deployment ID, and domain assignment are distinct identities. Manual same-SHA rebuilds require reconciliation.
- Non-force ledger updates provide conflict-safe claims, not exactly-once cross-provider operations. Treat timeouts and lost acknowledgements as ambiguous.
- Full-stack standalone Next.js output is not a static Pages artifact.
- Keep Node test files outside default Vitest discovery and preserve both runners.
- Preserve application tree and infrastructure path ownership separately when promoting generations. Recheck the allowlist as new infrastructure files are introduced.

The [runbook](../README.md) holds implementation details. Record observed findings, evidence and limitations as work progresses.

- A squash changes commit identity. Pin the approved source and PR head independently and compare complete trees plus the sole parent. A published archive and an empty build queue alone cannot prove future publish protection.
