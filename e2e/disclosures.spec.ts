import { expect, test, type Locator } from "@playwright/test";


test.describe("Touch disclosures", () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 667 } });

  test("reviews survive rotation and touch reversal", async ({ page }) => {
    await page.goto("/portfolio");
    for (const section of ["roadmap", "certifications"]) {
      const row = page.locator("#" + section + " details").first();
      const summary = row.locator("summary");
      await summary.tap();
      await expect(row).toHaveAttribute("open", "");
      await page.setViewportSize({ width: 667, height: 375 });
      const panel = row.locator(":scope > div");
      await expect(panel).toHaveCSS("opacity", "1");
      expect(await row.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
      await summary.tap();
      await expect(row).not.toHaveAttribute("open", "");
      await page.setViewportSize({ width: 375, height: 667 });
      await expect(panel).toBeHidden();
    }

    await page.goto("/privacy");
    await page.locator("article button").first().tap();
    const dialog = page.getByRole("dialog");
    const trigger = dialog.locator("summary");
    await trigger.tap();
    await expect(dialog.locator("details > div")).toHaveCSS("opacity", "1");
    await trigger.tap();
    await expect(dialog.locator("details > div")).toBeHidden();
  });
});
test.beforeEach(async ({ page }) => {
  await page.route("https://**", route => route.abort());
  await page.route("**/api/**", route => route.fulfill({ status: 503, json: {} }));
  await page.emulateMedia({ reducedMotion: "no-preference" });
});

async function exercise(row: Locator) {
  const summary = row.locator("summary");
  await summary.scrollIntoViewIfNeeded();
  await summary.focus();
  await summary.press("Enter");
  await expect(row).toHaveAttribute("open", "");
  await expect(summary).toBeFocused();
  await expect.poll(() => row.evaluate(el => el.querySelector("div")!.offsetHeight)).toBeGreaterThan(0);
  await summary.press("Space");
  await expect(row).not.toHaveAttribute("open", "");
  await expect(summary).toBeFocused();
  await row.evaluate(el => {
    const trigger = el.querySelector("summary")!;
    for (let i = 0; i < 5; i++) trigger.click();
  });
  await expect(row).toHaveAttribute("open", "");
  await expect(row.locator(":scope > div")).toHaveCSS("opacity", "1");
}

test("About chapters and credentials use separate native groups", async ({ page, browserName }) => {
  await page.goto("/portfolio");
  const chapters = page.locator("#roadmap details");
  const credentials = page.locator("#certifications details");
  await exercise(chapters.first());
  await exercise(credentials.first());
  await expect(chapters.first()).toHaveAttribute("open", "");
  await chapters.nth(1).locator("summary").click();
  await expect(chapters.first()).not.toHaveAttribute("open", "");
  await expect(credentials.first()).toHaveAttribute("open", "");
  const next = credentials.nth(1).locator("summary");
  await next.focus();
  await next.press("Enter");
  await expect(credentials.first()).not.toHaveAttribute("open", "");
  await expect(credentials.nth(1)).toHaveAttribute("open", "");
  const link = credentials.nth(1).locator("a").first();
  // The default WebKit keyboard profile skips plain anchors, also on static pages.
  if (browserName === "webkit") await link.focus();
  else await next.press("Tab");
  await expect(link).toBeFocused();
  await expect(credentials.nth(1).locator(":scope > div")).toHaveCSS("opacity", "1");
});

test("privacy storage notes keep dialog focus and dismiss normally", async ({ page }) => {
  await page.goto("/privacy");
  const trigger = page.locator("article button").first();
  await trigger.focus();
  await trigger.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await exercise(dialog.locator("details"));
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test("portfolio disclosures stay native with scripting disabled", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    await context.route("https://**", route => route.abort());
    const page = await context.newPage();
    await page.goto("/portfolio");
    for (const section of ["roadmap", "certifications"]) {
      const row = page.locator("#" + section + " details").first();
      const summary = row.locator("summary");
      await summary.press("Enter");
      await expect(row.locator(":scope > div")).toBeVisible();
      await summary.press("Space");
      await expect(row).not.toHaveAttribute("open", "");
    }
  } finally {
    await context.close();
  }
});

test("reduced motion leaves disclosures immediate", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/portfolio");
  const row = page.locator("#roadmap details").first();
  await row.locator("summary").click();
  await expect(row.locator(":scope > div")).toBeVisible();
  expect(await row.evaluate(element => element.getAnimations({ subtree: true }).length)).toBe(0);
  await row.locator("summary").click();
  await expect(row.locator(":scope > div")).toBeHidden();
});
