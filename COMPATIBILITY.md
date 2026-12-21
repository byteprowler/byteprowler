# ByteProwler — Browser Support & Compatibility Policy

## 1. Declared Browser Support Baseline

ByteProwler V3 is built with **Next.js 16.4.6**, **React 19.2.3**, **Tailwind CSS 4.3.3**, and **Three.js 0.184.0**.

- **Declared minimum baseline** (aligned with Tailwind CSS v4 and Next.js 16):
  - **Chrome / Edge (Chromium)**: 111+
  - **Firefox**: 128+
  - **Safari (macOS)**: 16.4+
  - **iOS Safari**: 16.4+
- **Best-effort legacy behaviour (Safari 15.x / iOS 15.x)**:
  - CSS fallbacks (`rgba(...)`, `overflow: hidden`, `vh`) are provided in CSS Modules for `color-mix()`, `overflow: clip`, and `svh`/`dvh`.
  - Safari 15.8 lacks some APIs and CSS features required by the current framework (including color-mix and registered custom properties). Some compiled utilities have generated hex or guarded fallbacks; verify individual behavior rather than assuming a completely broken stylesheet.
- **Physical iPhone 7 (owner reports iOS 15.8)**: **UNVERIFIED** — requires physical-device testing before any compatibility claim can be made.

## 2. Progressive Enhancement Architecture

- `IdentityTriptych` (`src/components/sections/IdentityTriptych.tsx`) dynamically imports `identityScene.ts` only when near the viewport (`IntersectionObserver`), `WebGL2RenderingContext` is present, `prefers-reduced-motion` is off, and `navigator.connection.saveData` is false.
- WebGL initialization failures are caught and fall back to interactive HTML/CSS controls.
- DPR is capped (`1.25` on coarse/narrow mobile, `1.6` desktop) and auto-downgrades on slow frames.

## 3. Reproducible Verification Commands

```bash
pnpm test:e2e:install   # Install Chromium, Firefox, WebKit binaries
pnpm build              # Production Next.js build
pnpm start              # Start production server on 127.0.0.1:3000
pnpm test:e2e           # Run Playwright compatibility & regression suite
```

## 4. Physical-Device Testing Checklist (Outstanding)

- [ ] Test on physical **iPhone 7 (iOS 15.8.x)** in Safari: verify layout, colors, `IdentityTriptych` fallback, navigation, and touch targets.
- [ ] Verify no horizontal overflow or clipped text on `375x667` portrait and `667x375` landscape.

## 5. Permanent engineering requirements

This policy applies to V2 maintenance, V3 and every later portfolio generation. Review supported framework and dependency requirements before upgrading. Current minimum support is a design target derived from upstream compatibility requirements; it is not a claim that every minimum version has been tested. Exercise current Chromium, Firefox and WebKit, plus keyboard, touch, reduced motion, no-JavaScript server content, missing optional APIs, failed loading and narrow portrait/landscape. Essential information and native navigation must remain readable if enhancements fail. Do not hide meaningful text pending hydration or animation; prefer feature detection, CSS fallback declarations/feature queries, native disclosures and static artwork. Avoid grouping essential selectors with unsupported pseudo-classes because a browser can discard the complete selector list. Use safe bounds, clean up observers/listeners and stop interactive animation on hidden/offscreen content. Track browser versions, viewport, interaction, route, test results and known gaps.

V2 and V3 use Next.js 16.4.6 and Tailwind CSS 4.3.x. Sources: [Next.js supported browsers](https://nextjs.org/docs/architecture/supported-browsers), [Tailwind CSS compatibility](https://tailwindcss.com/docs/compatibility), [Safari 16.2 color-mix support](https://developer.apple.com/documentation/safari-release-notes/safari-16_2-release-notes), [Safari 16.4 CSS API changes](https://developer.apple.com/documentation/safari-release-notes/safari-16_4-release-notes). Safari 15.8 is a best-effort legacy rendering target outside the upstream support baseline. Do not misrepresent a current WebKit browser with an iPhone viewport as an older iOS Safari engine. Full iPhone 7 support would require a separately reviewed legacy-compatible framework/toolchain strategy if targeted fallback changes are insufficient.

Physical checklist: record exact iOS patch and browser, Safari Web Inspector console and network errors, opening sequence, text/colors, scrolling, navigation, project links, contact and loading behavior. Check current landscape/portrait and reduced motion, then compare with a current iPhone and desktop. The owner reported iOS 15.8; exact patch, browser application and on-device errors have not yet been provided.

## 6. Current local evidence

V3 (working tree based on 9b1ee413aefc44e2cb13545c9ea496cbe084cf59): production build, TypeScript, ESLint, CSS audit, 130 unit tests, and all 42 Playwright cases passed in the isolated synthetic snapshot. Chromium 161.0.8219.4, Firefox 162.0.1, WebKit 27.2; nine viewport sizes and seven core routes, navigation/history, WebGL/observer fallback, reduced motion and server-rendered INDEX without JavaScript. This establishes modern engine coverage, not minimum-version or physical-device conformance.

V2 detached correction from recorded live source 1eac563eb5121e7807a984c473af5f27c1737b82: baseline reproduced invisible initial heading when hydration is absent; corrected build and static HTML regression passed. Nine modern engine checks passed at 375x667 across static, missing-color-mix simulation and normal hydration. Exact device failure remains unresolved pending physical iPhone 7 testing. See docs/STATUS.md and docs/VERIFICATION.md for source locations, limits and reproduction evidence.
