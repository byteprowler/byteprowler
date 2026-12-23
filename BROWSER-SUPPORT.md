# Browser Support

The production support baseline follows the minimum supported by this project's Next.js 16 installation:

- Chrome 111+
- Edge 111+
- Firefox 111+
- Safari 16.4+, including iOS Safari 16.4+

The matching Browserslist targets are configured in `package.json`. Browsers and iOS versions below these floors are outside the supported baseline; they may work, but are best-effort and are not guaranteed. This is a framework floor, not a claim that every feature used by the app has been tested in every listed browser.

Frontend changes must preserve a usable content and interaction baseline when optional features are unavailable. For compatibility-sensitive changes, verify the production build, test Chromium, WebKit, and Firefox where available, and check representative narrow mobile, mobile, tablet, desktop, and short-landscape layouts. Record actual browser versions, viewports, untested engines, and any outstanding physical-device checks; emulation is not physical-device verification.
