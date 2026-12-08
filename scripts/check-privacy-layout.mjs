import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { projects } from "../src/lib/content/projects.ts";

const [base = "http://127.0.0.1:3000", output, playwrightModule = "playwright", channel] = process.argv.slice(2);
const origin = new URL(base).origin;
assert(new Set(["localhost", "127.0.0.1", "[::1]"]).has(new URL(origin).hostname), "Use a local preview");
const { chromium } = createRequire(import.meta.url)(playwrightModule);
if (output) await mkdir(output, { recursive: true });

const viewports = [
  { width: 1440, height: 900, touch: false },
  { width: 820, height: 900, touch: true },
  { width: 390, height: 844, touch: true },
  { width: 844, height: 390, touch: true },
];

async function geometry(page) {
  return page.evaluate(() => {
    const rect = (element) => {
      if (!element) return null;
      const { x, y, width, height } = element.getBoundingClientRect();
      return { x, y, width, height };
    };
    const root = document.documentElement;
    return {
      documentHeight: root.scrollHeight,
      scrollWidth: root.scrollWidth,
      scrollX,
      scrollY,
      footer: rect(document.querySelector("footer")),
      hero: rect(document.querySelector("main > header, main > section")),
      main: rect(document.querySelector("main")),
      sections: [...document.querySelectorAll("main section")].map(rect),
    };
  });
}

function sameGeometry(actual, expected, label) {
  for (const [key, value] of Object.entries(expected)) {
    if (typeof value === "number") {
      assert(Math.abs(actual[key] - value) <= 1, `${label} ${key}: ${value} → ${actual[key]}`);
    } else if (Array.isArray(value)) {
      assert.equal(actual[key].length, value.length, label);
      value.forEach((rect, index) => sameGeometry(actual[key][index], rect, `${label} ${key}[${index}]`));
    } else if (value) {
      assert(actual[key], `${label} missing ${key}`);
      sameGeometry(actual[key], value, `${label} ${key}`);
    } else {
      assert.equal(actual[key], null, label);
    }
  }
}

const browser = await chromium.launch({ channel });
try {
  const sitemap = await fetch(origin + "/sitemap.xml");
  assert.equal(sitemap.status, 200);
  const routes = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(([, url]) => new URL(url).pathname);
  assert.deepEqual(routes.filter((path) => path.startsWith("/projects/")).sort(),
    projects.map(({ slug }) => `/projects/${slug}`).sort(), "Sitemap case-study routes");
  routes.push("/#projects", "/portfolio#contact", "/privacy-layout-missing");

  for (const { width, height, touch } of viewports) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, reducedMotion: "reduce" });
    try {
      await context.route("**/*", (route) => {
        const url = new URL(route.request().url());
        if (url.origin !== origin) return route.abort();
        if (url.pathname === "/api/view") return route.fulfill({ json: { count: 0 } });
        if (url.pathname.startsWith("/api/")) return route.fulfill({ json: { configured: false } });
        return route.continue();
      });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      const notice = page.getByRole("complementary", { name: "Your visit. Your choice." });
      const preferences = page.getByRole("dialog", { name: "Privacy preferences" });
      const customize = notice.getByRole("button", { name: "Customize preferences" });
      async function shot(label) {
        if (!output) return;
        await page.evaluate(async () => {
          const visibleImages = [...document.images].filter((image) => {
            const box = image.getBoundingClientRect();
            return box.bottom > 0 && box.top < innerHeight;
          });
          await Promise.race([
            Promise.allSettled(visibleImages.map((image) => image.decode())),
            new Promise((resolve) => setTimeout(resolve, 2000)),
          ]);
        });
        await page.screenshot({ path: join(output, `${width}-${label}.png`) });
      }
      for (const path of routes) {
        const response = await page.goto(origin + path);
        assert.equal(response.status(), path === "/privacy-layout-missing" ? 404 : 200);
        await notice.waitFor();
        await page.evaluate(async () => {
          await document.fonts.ready;
          scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
        });
        const visible = await geometry(page);
        assert(visible.scrollWidth <= width, `Horizontal overflow on ${path} at ${width}px`);
        const panel = await notice.boundingBox();
        const inset = width <= 640 ? 12 : 24;
        assert(Math.abs(panel.x - inset) <= 1, path);
        assert(Math.abs(height - panel.y - panel.height - inset) <= 1, path);
        if (path === "/") {
          await shot("footer-visible");
          await customize.click();
          await preferences.waitFor();
          sameGeometry(await geometry(page), visible, `${width} preferences open`);
          await page.keyboard.press("Escape");
          await preferences.waitFor({ state: "hidden" });
          sameGeometry(await geometry(page), visible, `${width} preferences closed`);
          assert(await customize.evaluate((button) => button === document.activeElement));
        }
        await notice.getByRole("button", { name: "Dismiss privacy notice" }).click();
        await notice.waitFor({ state: "hidden" });
        const dismissed = await geometry(page);
        sameGeometry(dismissed, visible, `${width} ${path} dismiss`);
        if (path === "/") {
          await shot("footer-dismissed");
          const footerSettings = page.getByRole("button", { name: "Privacy settings" });
          await footerSettings.click();
          await preferences.waitFor();
          await page.keyboard.press("Escape");
          await preferences.waitFor({ state: "hidden" });
          assert(await footerSettings.evaluate((button) => button === document.activeElement));
          console.log(JSON.stringify({ width, height, visible, dismissed, panel }));
        }
      }
      for (const choice of ["Accept all", "Reject optional"]) {
        await page.goto(origin);
        await notice.waitFor();
        const visible = await geometry(page);
        if (choice === "Accept all") await shot("hero-visible");
        await notice.getByRole("button", { name: choice, exact: true }).click();
        await notice.waitFor({ state: "hidden" });
        sameGeometry(await geometry(page), visible, `${width} ${choice}`);
        if (choice === "Accept all") await shot("hero-accepted");
        await page.evaluate(() => {
          const key = "byteprowler_privacy_v1";
          localStorage.removeItem(key);
          window.dispatchEvent(new StorageEvent("storage", { key }));
        });
        await notice.waitFor();
        sameGeometry(await geometry(page), visible, `${width} notice opening`);
      }
      await page.goto(origin);
      await notice.waitFor();
      const before = await notice.boundingBox();
      const { x, y } = before;
      await notice.getByRole("link", { name: /Privacy policy/ }).click();
      await page.waitForURL("**/privacy");
      for (const navigate of [() => page.goBack(), () => page.goForward()]) {
        await navigate();
        await notice.waitFor();
        const rect = await notice.boundingBox();
        assert(Math.abs(rect.x - x) <= 1 && Math.abs(rect.y - y) <= 1, "History moved the notice");
      }
      assert.deepEqual(errors, []);
      console.log(`${width} × ${height}: ${routes.length} destinations passed`);
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
