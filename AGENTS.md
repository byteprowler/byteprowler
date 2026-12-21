<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Permanent engineering requirements (all portfolio generations)

Cross-browser compatibility, progressive enhancement, and defensive frontend engineering are permanent requirements for V2 maintenance, V3 and all future generations. Follow `COMPATIBILITY.md` before changing layout, motion, WebGL, or CSS that uses features outside the declared baseline.

Essential server-rendered content and navigation must remain readable and usable when optional JavaScript, CSS features, observers, media, WebGL or third-party services fail. Use feature detection and static or native alternatives; isolate experimental dependencies and keep reduced-motion, keyboard and touch operation available. Test the actual supported browser matrix and record versions, route and interaction evidence and unsupported features. Playwright WebKit does not prove Safari 15 or iOS 15 behaviour. Physical iPhone 7 compatibility stays unverified until that device is tested. Leave the scheduled deployment and the `infra/release-engineering` branch untouched unless the owner reviews that infrastructure separately.

## Project continuity and definition of done

Before implementation, read README.md, docs/STATUS.md, docs/PRODUCT.md, docs/ROADMAP.md, docs/DECISIONS.md, docs/VERIFICATION.md, docs/LEARNING.md and docs/milestones/README.md. Follow DESIGN.md, COMPATIBILITY.md and RELEASE_CHECKLIST.md for relevant work. Inspect the actual repository, branch, staged and unstaged changes and current milestone. Resolve contradictions against source, Git evidence and owner instructions. Preserve accepted behavior and uncommitted work.

After every meaningful implementation, update progress, record significant architectural decisions in docs/DECISIONS.md, record observed checks and limitations in docs/VERIFICATION.md, and document blockers in docs/STATUS.md. Preserve milestone reports under docs/milestones/ or link existing reports. Update docs/ROADMAP.md when scope changes and docs/LEARNING.md for reusable findings. Before concluding every development session, update docs/STATUS.md with the current branch, commit, working tree, completed work, next task, verification and owner-dependent gates. Documentation maintenance is part of milestone completion. Keep secrets out of all records.
