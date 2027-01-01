# V3 opening and seasonal print · 2026-12-26

Local work on v3, based on ec2fffd53343f685eec0a3e07417b01a73912053 with the existing next.config.mjs edit. Pending visual and device review.

## Opening audit

The Pages Router home renders the masthead, native details/summary INDEX, heavy tightly tracked wordmark, identity, press controls and work link in HTML. No active GSAP dependency or text timeline was found. Motion imports and the session-based boot component in older files are outside the V3 opening. RouteMotion uses the Web Animations API on a decorative edge for pathname changes. The selected-work viewer has a separate CSS shutter. Neither initializes the heading.

Previously the 650 ms CSS imprint began with the entire heading clipped while the 720 ms sheet seated. CSS ran independently of hydration, including without JavaScript. A paused start could conceal the heading. First load, refresh and a new home mount replayed the CSS, with no stored visit flag. The new wordmark and name move 3px into register with a blue shadow in 460 and 360 ms respectively. The sheet timing stays at 720 ms. No text waits for script, and INDEX is available immediately. Reduced motion skips the entrance. A restored browser snapshot can retain the completed state.

## Local review

Run `pnpm dev` and open the following on the same computer. Reload to replay. The same links work on the local production server after `pnpm build` and `pnpm start`.

- [Snow](http://127.0.0.1:3000/?season=snow)
- [New Year](http://127.0.0.1:3000/?season=fireworks)
- [Plain press](http://127.0.0.1:3000/?season=off)
- [Scheduled view](http://127.0.0.1:3000/)

If port 3000 is already in use, start a separate production preview with `pnpm exec next start -H 127.0.0.1 -p 4184` after the build and substitute 4184 in the links. A dev session can display a Next error overlay when the local counter service is unavailable.

1. Reload Snow at 1355px and again at 375px or 320px. Watch the opening ink shift and sheet entrance. Only the Three-Plate Register contains falling snow. Look for a short staggered fall behind the plate lines, ending within five seconds. The print returns to its clean state.
2. Drag the print, use Align and Reset, switch plates and turn the sheet. Check label and focus clearance above and below the falling field. Scroll to dock INDEX, open it by touch or Enter and check the links. Escape should restore focus. Typography, masthead, native disclosure, rules and controls stay plain.
3. Reload New Year to see the two short bursts inside the artwork. Enable reduced motion and confirm a static, operable press with the entrance and seasonal animations suppressed. The plain override disables both effects. Other routes stay clear, including [Archive with a preview query](http://127.0.0.1:3000/projects?season=snow).

December 24 through January 3 includes both endpoints in Africa/Lagos. January 1 adds fireworks. Outside loopback, the clock alone determines the treatment. The press refreshes at minute boundaries while the document is visible and on returning to the tab. The falling field pauses out of view. Without JavaScript, the server renders the plain editorial page and native INDEX.

See [decisions](../DECISIONS.md), [verification](../VERIFICATION.md) and [handoff](../STATUS.md). Review the visual treatment and real devices before selecting a new candidate. PR #2 stays draft and production authority stays paused.
