# Verification record

## Evidence rules

Current working-tree evidence takes precedence over historical results. Record the exact commit and dirty state, command, browser/runtime and environment, result and limitations. Distinguish synthetic or intercepted services from real integrations and browser emulation from physical devices. Never include secrets, visitor payloads or credential-bearing logs.

## Historical evidence

[DESIGN.md](../DESIGN.md) contains detailed milestone-specific results. [RELEASE_CHECKLIST.md](../RELEASE_CHECKLIST.md) records the candidate build, lint and TypeScript, 95 automated tests, 11 intercepted privacy scenarios and 96 privacy layout combinations for that checkpoint, along with later corrections and limitations. These are documented historical results rather than a fresh assertion about HEAD or the current worktree. The genuine IGNIS video and public ListenBrainz checks are recorded in DESIGN.md; new media requires its own verification.

## Current commands

- Install using the project's frozen pnpm lockfile, following the existing CI Node version.
- pnpm test (Vitest); pnpm lint; pnpm exec tsc --noEmit; pnpm build.
- node scripts/check-public-assets.mjs; node scripts/check-public-assets-fixtures.mjs; node scripts/check-secrets.mjs. Review script prerequisites and avoid inspecting actual secret-bearing files.
- scripts/check-index-height.mjs and scripts/check-privacy-layout.mjs provide dedicated browser regression checks; inspect their arguments and dependencies before running.
- In the current uncommitted compatibility setup: pnpm test:e2e:install; pnpm build; pnpm test:e2e (see COMPATIBILITY.md and playwright.config.ts). It targets Chromium, Firefox and WebKit with compatibility.spec.ts. Existing targeted e2e commands and audit:css have missing referenced files; see STATUS.md.
- Hosted production, real integration, accessibility and rollback checks follow RELEASE_CHECKLIST.md and the separate infrastructure runbook.

## Continuity audit

Read-only source, Git and documentation inventory completed. Verification of documentation includes path and cross-link checks and the final working-tree scope inspection. No application code was changed and no app test results were generated in this milestone. The current staged/unstaged application changes still require verification. No physical-device, screen-reader, live provider, release or legal-compliance claim is made.

Compatibility V2 baseline and corrected Node 26.15.1 production builds passed; corrected SSR test 1/1. Chromium 161.0.8219.4 375x667 no-JS baseline opacity 0, corrected opacity 1; legacy color-mix simulation and modern mode HTTP 200, no page errors/positive overflow. Firefox 162.0.1 and WebKit 27.2 loopback navigation failed; static compiled markup/CSS fixture heading opacity 1 and no positive overflow in both. V3 isolated TypeScript passed after snapshot completion; 129/130 tests passed, one existing staged content-list mismatch for the-maybe-files. Full physical iPhone iOS 15.8 remains unverified.

V3 production build passed (26 static pages), ESLint passed, final TypeScript passed, compiled CSS audit ran. Prior Chromium matrix 13/13; Firefox and WebKit no-JS smoke both passed. After owner commit 9b1ee41, corrected explicit project-order regression baseline; affected suites 23/23 passed. Full recheck with added 667x375 landscape ongoing.

Final V3 isolated check after project baseline reconciliation: 130/130 unit tests (23 files) and 42/42 Playwright checks (14 per engine), nine viewport references including 375x667 and 667x375, seven public routes per size, history/404, WebGL2 disabled, missing observer, reduced motion and no-JS INDEX. TypeScript, ESLint, production build and CSS feature inventory passed. Engines Chromium 161.0.8219.4, Firefox 162.0.1, WebKit 27.2; no physical iPhone or minimum browser version coverage. Only the temporary V2 harness was additionally excluded in the snapshot Vitest config.

V2 final modern-browser production retry: Chromium 3/3, Firefox and WebKit 6/6 on port 4191 following port 4190 navigation failures. Nine modes in total (static, simulated missing color-mix, modern hydrated) at 375x667. All returned HTTP 200, visible heading opacity 1, no positive overflow or uncaught errors, and boot dialog absent after initialization. Temporary runner in isolated snapshot, corrected V2 detached SSR regression also passes. Physical iPhone 7 iOS 15.8 and actual browser/patch remain unverified.
