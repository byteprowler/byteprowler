import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("https://**", route => route.abort());
  await page.route("**/api/**", route => route.fulfill({ status: 503, json: { error: "Compatibility test fixture" } }));
  await page.route("**/_next/image?*", route => {
    const image = new URL(route.request().url()).searchParams.get("url");
    return image?.startsWith("http") ? route.abort() : route.continue();
  });
});

const VIEWPORTS = [
  { name: "Narrow mobile", width: 320, height: 568 },
  { name: "iPhone 7 reference", width: 375, height: 667 },
  { name: "iPhone 7 landscape reference", width: 667, height: 375 },
  { name: "Standard mobile", width: 390, height: 844 },
  { name: "Large mobile", width: 430, height: 932 },
  { name: "Tablet portrait", width: 768, height: 1024 },
  { name: "Tablet landscape", width: 1024, height: 768 },
  { name: "Desktop", width: 1440, height: 900 },
  { name: "Wide desktop", width: 1920, height: 1080 },
] as const;

const CORE_ROUTES = ["/", "/projects", "/projects/quickgas-admin-portal", "/lab", "/tech-arsenal", "/portfolio", "/privacy"];

test.describe("Responsive layout & runtime integrity", () => {
  for (const vp of VIEWPORTS) {
    test(`no horizontal overflow or runtime errors at ${vp.name} (${vp.width}x${vp.height})`, async ({ page }) => {
      const pageErrors: string[] = [];
      page.on("pageerror", (err) => pageErrors.push(err.message));
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const route of CORE_ROUTES) {
        const res = await page.goto(route, { waitUntil: "domcontentloaded" });
        expect(res?.status(), `HTTP status for ${route}`).toBeLessThan(400);
        await expect(page.locator("h1").first()).toBeVisible();
        await page.evaluate(() => document.fonts.ready);

        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));
        expect(overflow.scrollWidth, `Horizontal overflow on ${route} at ${vp.width}x${vp.height}`).toBeLessThanOrEqual(
          overflow.innerWidth,
        );
      }

      expect(pageErrors, "Uncaught page errors").toEqual([]);
    });
  }
});

test.describe("Navigation, history & 404 behaviour", () => {
  test("navigates from home to projects and back, and renders 404 for unknown routes", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1").first()).toBeVisible();

    await page.goto("/projects", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/projects$/);
    await expect(page.locator("h1").first()).toBeVisible();

    await page.goBack({ waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/$/);

    const notFoundRes = await page.goto("/non-existent-route-v3", { waitUntil: "domcontentloaded" });
    expect(notFoundRes?.status()).toBe(404);
  });
});

test.describe("WebGL fallback & reduced-motion", () => {
  test("identity triptych remains visible and interactive when WebGL2 is unavailable", async ({ page }) => {
    await page.addInitScript(() => {
      const origGetContext = HTMLCanvasElement.prototype.getContext;
      Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
        configurable: true,
        value: function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
          return type === "webgl2" ? null : Reflect.apply(origGetContext, this, [type, ...args]);
        },
      });
    });

    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/portfolio", { waitUntil: "domcontentloaded" });
    const triptych = page.getByRole("heading", { name: /Identity \/ Triptych/i });
    await triptych.scrollIntoViewIfNeeded();
    await expect(triptych).toBeVisible();
    await expect(page.getByRole("button", { name: "Assemble" })).toBeVisible();
  });

  test("renders full content under prefers-reduced-motion: reduce", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 375, height: 667 }, reducedMotion: "reduce" });
    await context.route("https://**", route => route.abort());
    await context.route("**/api/**", route => route.fulfill({ status: 503, json: { error: "Compatibility test fixture" } }));
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1").first()).toBeVisible();
    expect(errors).toEqual([]);
    await context.close();
  });
});

test("Type Gravity preserves a readable static fallback when observers are unavailable", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "ResizeObserver", { value: undefined, configurable: true });
  });
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/lab/type-gravity");
  await expect(page.locator("canvas[data-ready=false]").locator("xpath=preceding-sibling::strong[1]")).toHaveText("BYTEPROWLER");
  await expect(page.getByRole("button", { name: "Throw left" })).toBeDisabled();
  await expect(page.locator("canvas[data-ready=false]")).toHaveCSS("touch-action", "auto");
  expect(errors).toEqual([]);
});

test("server-rendered homepage and native INDEX remain usable without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 375, height: 667 } });
  try {
    await context.route("https://**", route => route.abort());
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("h1").first()).toBeVisible();
    await page.locator("summary").filter({ hasText: /Index/i }).first().click();
    await expect(page.getByRole("navigation", { name: "Portfolio index" }).getByRole("link", { name: /Archive/i })).toBeVisible();
  } finally {
    await context.close();
  }
});
