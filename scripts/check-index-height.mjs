import assert from "node:assert/strict";
import { createRequire } from "node:module";

const [url = "http://127.0.0.1:3000", playwrightModule = "playwright", channel] = process.argv.slice(2);
const { origin, hostname } = new URL(url);
assert(["127.0.0.1", "localhost", "[::1]"].includes(hostname), "Use a local preview");
const { chromium } = createRequire(import.meta.url)(playwrightModule);
const browser = await chromium.launch({ channel });

try {
  for (const [width, height] of [[1440, 900], [820, 900], [390, 844], [320, 700], [1280, 600], [844, 390], [844, 280]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
    try {
      await page.route(
        (requestUrl) => requestUrl.origin !== origin || requestUrl.pathname.startsWith("/api/"),
        (route) => new URL(route.request().url()).origin === origin
          ? route.fulfill({ json: { configured: false, count: 0 } })
          : route.abort(),
      );
      await page.goto(origin);
      const trigger = page.locator("summary[data-route-focus=portfolio-index]");
      const panel = page.getByRole("navigation", { name: "Portfolio index" });
      await page.evaluate(() => scrollTo({ top: 400, behavior: "instant" }));
      await page.waitForFunction(() =>
        getComputedStyle(document.querySelector("summary[data-route-focus=portfolio-index]").parentElement).position === "fixed");
      await trigger.click();
      await panel.waitFor();
      await page.waitForFunction(() =>
        Boolean(document.querySelector('nav[aria-label="Portfolio index"]').style.getPropertyValue("--index-available-height")));

      const metrics = () => panel.evaluate((nav) => ({
        panelHeight: nav.clientHeight,
        panelScrollHeight: nav.scrollHeight,
        bottom: nav.getBoundingClientRect().bottom,
        listHeight: nav.lastElementChild.clientHeight,
        listScrollHeight: nav.lastElementChild.scrollHeight,
        listScrollTop: nav.lastElementChild.scrollTop,
      }));
      const initial = await metrics();
      assert.equal(await panel.getByRole("link").count(), 7);
      assert(initial.bottom <= height && initial.panelScrollHeight <= initial.panelHeight + 1);
      assert.equal(initial.listScrollTop, 0);
      assert.equal(initial.listScrollHeight > initial.listHeight + 1, height === 280);

      for (const destination of [/Home/, /Work/, /Archive/]) {
        await panel.getByRole("link", { name: destination }).hover();
        assert.deepEqual(await metrics(), initial, "Hover must leave panel geometry and scroll unchanged");
      }

      if (height === 280) {
        await page.mouse.move(3, 12);
        await page.keyboard.press("Tab");
        await panel.getByRole("link", { name: /Contact/ }).focus();
        assert((await metrics()).listScrollTop > 0, "Keyboard focus must reach the last destination");
        await page.keyboard.press("Escape");
        await panel.waitFor({ state: "hidden" });
        await trigger.click();
        await page.waitForFunction(() =>
          document.querySelector('nav[aria-label="Portfolio index"]').lastElementChild.scrollTop === 0);
        assert.equal((await metrics()).listScrollTop, 0, "Reopening must reset the destination list");
      }
      console.log(`${width} × ${height} passed`);
    } finally {
      await page.close();
    }
  }
} finally {
  await browser.close();
}
