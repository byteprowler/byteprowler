import { expect, test, type Locator } from "@playwright/test";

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

test("visible server headings never rewind through hydration, refresh or a scroll jump", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 640 });
  await page.addInitScript(() => {
    const frames: string[] = [];
    Object.assign(window, { headingFrames: frames });
    function record() {
      const word = document.querySelector("#identity-name [data-word]");
      if (word) {
        const style = getComputedStyle(word);
        frames.push(style.opacity + "/" + style.transform);
      }
      requestAnimationFrame(record);
    }
    requestAnimationFrame(record);
  });
  let resume!: () => void;
  const scripts = new Promise<void>(resolve => { resume = resolve; });
  await page.route("**/_next/static/**/*.js", async route => {
    await scripts;
    await route.continue();
  });
  await page.goto("/portfolio", { waitUntil: "commit" });
  try {
    await page.waitForFunction(() => (Reflect.get(window, "headingFrames") as string[]).length >= 4);
  } finally {
    resume();
  }

  for (const refresh of [false, true]) {
    if (refresh) await page.reload();
    await page.waitForLoadState("load");
    await page.locator("#tech-title").evaluate(element => element.scrollIntoView({ block: "center", behavior: "instant" }));
    await page.evaluate(async () => {
      for (let i = 0; i < 12; i++) await new Promise(requestAnimationFrame);
    });
    const samples = await page.evaluate(() => (Reflect.get(window, "headingFrames") as string[]));
    expect(samples.length).toBeGreaterThan(4);
    expect([...new Set(samples)]).toEqual(["1/none"]);
    await expect(page.locator("#tech-title")).toBeInViewport();
    await expect(page.locator("#tech-title")).not.toHaveAttribute("data-entered", "");
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  }
});

test("failed reveal registration leaves type readable", async ({ page }) => {
  await page.addInitScript(() => {
    const observe = IntersectionObserver.prototype.observe;
    IntersectionObserver.prototype.observe = function (target) {
      if (target.matches("[data-editorial]")) throw new Error("Observation unavailable");
      observe.call(this, target);
    };
  });
  await page.goto("/portfolio");
  await expect(page.locator("#identity-name [data-word]").first()).toHaveCSS("opacity", "1");
  const contact = page.locator("#identity-contact");
  await contact.scrollIntoViewIfNeeded();
  await expect(contact.locator("[data-word]").first()).toHaveCSS("animation-name", "none");
});

// Approach the preflight margin in two steps. A direct jump into readable
// text intentionally skips the entrance, including during browser restoration.
async function approach(heading: Locator) {
  await heading.evaluate(element => {
    const top = element.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top - window.innerHeight - 24, behavior: "instant" });
  });
  await expect(heading).toHaveAttribute("data-entered", "");
  await heading.scrollIntoViewIfNeeded();
}

test("editorial headings settle once, stagger naturally and stay still on Back", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const line = page.locator("#work-entry-title");
  const title = page.locator('h3[data-editorial]').first();
  await page.evaluate(() => {
    document.addEventListener("animationstart", event => {
      if (event.animationName === "settle-type" && event.target instanceof HTMLElement) {
        const element = event.target;
        element.dataset.starts = String(Number(element.dataset.starts ?? 0) + 1);
      }
    });
  });
  await approach(line);
  await expect(line.locator("[data-word]").last()).toHaveAttribute("data-starts", "1");
  await approach(title);
  await expect(title.locator("[data-word]").last()).toHaveAttribute("data-starts", "1");
  const delays = await title.locator("[data-word]").evaluateAll(words => words.map(word => getComputedStyle(word).animationDelay));
  expect(parseFloat(delays[1])).toBeGreaterThan(parseFloat(delays[0]));
  await expect(title.locator("[data-word]").first()).toHaveCSS("transform", "none");
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(title).not.toBeInViewport();
  await title.scrollIntoViewIfNeeded();
  await expect(title.locator("[data-word]").first()).toHaveAttribute("data-starts", "1");

  const archive = page.locator('[data-route-focus="project-archive"]');
  await archive.click();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(page.locator("main h1")).toBeFocused();
  await expect(page.locator("[data-route-sheet]")).toHaveCount(0);
  await page.goBack();
  await expect(archive).toBeFocused();
  await expect(line).toBeInViewport();
  await expect(line).not.toHaveAttribute("data-entered", "");
});

test("each heading line contains moving ink without displacing its neighbours", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    for (const [path, selector] of [
      ["/portfolio", "#identity-name"],
      ["/projects/quickgas-admin-portal", "#case-title"],
      ["/projects/quickgas-admin-portal", "#overview"],
    ]) {
      await page.goto(path);
      const heading = page.locator(selector);
      await heading.scrollIntoViewIfNeeded();
      await expect(heading.locator("[data-word]").first()).toBeVisible();
      const frames = await heading.evaluate(element => {
        // Restart locally so slow hydration or a completed CSS animation cannot race the sample.
        element.removeAttribute("data-entered");
        element.getBoundingClientRect();
        element.setAttribute("data-entered", "");
        element.querySelectorAll<HTMLElement>("[data-word]").forEach(word => {
          word.style.animationFillMode = "both";
        });
        const words = Array.from(element.querySelectorAll<HTMLElement>("[data-word]"));
        const lines = Array.from(element.querySelectorAll<HTMLElement>("[data-line]"));
        const neighbour = element.nextElementSibling ?? element.parentElement!.nextElementSibling!;
        const animations = words.map(word => word.getAnimations()[0]);
        const box = (node: Element) => {
          const rect = node.getBoundingClientRect();
          return [rect.x, rect.y, rect.width, rect.height];
        };
        return [0, .25, .5, 1].map(progress => {
          animations.forEach(animation => {
            animation.pause();
            animation.currentTime = Number(animation.effect!.getComputedTiming().endTime) * progress;
          });
          return {
            layout: [element, ...lines, neighbour].map(box),
            bounded: lines.every((line, index) => {
              const bounds = line.getBoundingClientRect();
              const title = element.getBoundingClientRect();
              return ["clip", "hidden"].includes(getComputedStyle(line).overflowY)
                && bounds.height > 0 && bounds.top >= title.top - 1 && bounds.bottom <= title.bottom + 1
                && bounds.left >= title.left - 1 && bounds.right <= title.right + 1
                && Array.from(line.querySelectorAll<HTMLElement>("[data-word]")).every(word =>
                  word.offsetTop === line.querySelector<HTMLElement>("[data-word]")!.offsetTop)
                && (!index || bounds.top >= lines[index - 1].getBoundingClientRect().bottom - 1);
            }),
            motion: words.map(word => getComputedStyle(word).transform),
          };
        });
      });
      for (const frame of frames) {
        expect(frame.bounded, selector).toBe(true);
        expect(frame.layout, selector).toEqual(frames[0].layout);
      }
      expect(frames[2].motion).not.toEqual(frames[3].motion);
    }
  }
});

test("launch hold keeps the homepage counter silent even with analytics consent", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("byteprowler_privacy_v1", JSON.stringify({
    version: 1, updatedAt: new Date().toISOString(), analytics: true, sessionReplay: false,
  })));
  const requests: string[] = [];
  page.on("request", request => {
    if (new URL(request.url()).pathname === "/api/view") requests.push(request.method());
  });
  await page.goto("/");
  await expect(page.locator('[data-route-focus="project-archive"]').first()).toBeVisible();
  await expect(page.getByText(/V3 homepage visits?|Homepage visits unavailable/)).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("byteprowler_v3_home"))).toBeNull();
  expect(requests).toEqual([]);
});

test("project posters keep their artwork ratio in the archive and case studies", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    for (const path of ["/projects", "/projects/prowlerpos", "/projects/prowlx", "/projects/ignis"]) {
      await page.goto(path);
      const frame = page.locator("[data-shared-project]").first();
      const image = frame.locator("img");
      await image.scrollIntoViewIfNeeded();
      const gap = await image.evaluate(async element => {
        if (!(element instanceof HTMLImageElement)) {
          throw new Error(`Expected an HTML project poster, received <${element.localName}>`);
        }
        await element.decode();
        const { width, height } = element.getBoundingClientRect();
        return Math.abs(width - height * element.naturalWidth / element.naturalHeight);
      });
      expect(gap, path).toBeLessThan(2);
      await expect(image).toHaveCSS("object-fit", "contain");
      await expect(frame).not.toHaveCSS("background-image", "none");
    }
  }
});

test("archive type and project plates leave controls and reading geometry in place", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/projects");
  await expect(page.locator("#archive-title [data-word]").last()).toHaveCSS("animation-name", "none");
  await expect(page.locator("main :is(a,button)[data-editorial]")).toHaveCount(0);
  await page.setViewportSize({ width: 667, height: 320 });
  await page.goto("/projects/quickgas-admin-portal");
  await expect(page.locator("#case-title [data-word]").first()).toHaveCSS("opacity", "1");
  const overview = page.locator("#overview");
  await approach(overview);
  await expect(overview.locator("[data-word]")).toHaveCSS("animation-name", "set-label");
  await expect(overview.locator("+ p")).toHaveCSS("animation-name", "none");

  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");
  const frame = page.locator('[data-editorial="plate"]').first();
  await frame.scrollIntoViewIfNeeded();
  await expect(frame.locator("img")).toHaveCSS("animation-name", "set-plate");
  await expect(frame).toHaveCSS("transform", "none");
  const before = await frame.boundingBox();
  await expect(frame.locator("img")).toHaveCSS("transform", "none");
  expect(await frame.boundingBox()).toEqual(before);
});

test("the lab changes titles by slug and the footer registers once across routes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/lab");
  await expect(page.locator("#lab-title [data-word]").first()).toHaveCSS("animation-name", "none");
  const print = page.locator('[data-editorial="print"]');
  await print.scrollIntoViewIfNeeded();
  await expect(print.locator('[aria-hidden]').first()).toHaveCSS("animation-name", "register-ink");
  await expect(print.locator("span").last()).toHaveCSS("animation-name", "none");
  const rooms = page.locator('a[data-route-focus^="lab-"][href^="/lab/"]');
  await rooms.first().click();
  const title = page.locator("#experiment-title");
  await expect(title).toHaveAttribute("data-entered", "");
  const first = await title.innerText();
  await rooms.nth(1).click();
  await expect(title).not.toHaveText(first);
  await expect(title).toHaveAttribute("data-entered", "");
  await print.scrollIntoViewIfNeeded();
  await expect(print.locator('[aria-hidden]').first()).toHaveCSS("animation-name", "none");
});

test("headings settle immediately when motion preferences change", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 640 });
  await page.goto("/portfolio");
  const journey = page.locator("#journey-title");
  await approach(journey);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(journey).toHaveCSS("animation-name", "none");
  await expect(page.locator("[data-entered]")).toHaveCount(0);
  const contact = page.locator("#identity-contact");
  await contact.scrollIntoViewIfNeeded();
  await expect(contact).toHaveCSS("opacity", "1");
  await expect(contact).toHaveCSS("animation-name", "none");
});

test("case study headings are readable without viewport observation", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "IntersectionObserver", { value: undefined, configurable: true });
  });
  await page.goto("/projects/quickgas-admin-portal");
  const overview = page.locator("#overview");
  await overview.scrollIntoViewIfNeeded();
  await expect(overview).toHaveCSS("opacity", "1");
  await expect(overview).toHaveCSS("transform", "none");
  await expect(overview.locator("[data-word]")).toHaveCSS("animation-name", "none");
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
    await expect(page.locator("#v3-title")).toHaveCSS("clip-path", "none");
    await expect(page.locator("#v3-title")).toHaveCSS("opacity", "1");
    await expect(page.locator("#work-entry-title [data-word]").first()).toHaveCSS("animation-name", "none");
    await expect(page.locator("h3[data-editorial]").first()).toBeVisible();
    await expect(page.locator("[data-season]")).toBeHidden();
    await page.locator("summary").filter({ hasText: /Index/i }).first().click();
    await expect(page.getByRole("navigation", { name: "Portfolio index" }).getByRole("link", { name: /Archive/i })).toBeVisible();
  } finally {
    await context.close();
  }
});

test("New Year print respects visibility and motion changes", async ({ page, browser }) => {
  console.log(browser.browserType().name(), browser.version());
  await page.clock.setFixedTime(new Date("2026-12-31T23:00:00Z"));
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");
  const layer = page.locator("figure [data-season]");
  await expect(layer).toHaveAttribute("data-season", "fireworks");
  await expect(layer).toBeVisible();
  await expect(layer).toHaveCSS("pointer-events", "none");
  await expect(layer.locator("span")).toHaveCount(2);
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { value: true, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(layer).toBeHidden();
  await page.evaluate(() => {
    Reflect.deleteProperty(document, "hidden");
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(layer).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(layer).toBeHidden();
  await expect(layer.locator("i").first()).toHaveCSS("animation-name", "none");
  await expect(layer.locator("span").first()).toHaveCSS("animation-name", "none");
  await expect(page.locator("[data-season]")).toHaveCount(1);
  await expect(page.locator("[data-snow-edge]")).toHaveCount(0);
  await expect(page.locator("#v3-title")).toHaveCSS("animation-name", "none");
  await page.locator("summary").filter({ hasText: /Index/i }).first().press("Enter");
  await expect(page.getByRole("navigation", { name: "Portfolio index" })).toBeVisible();
});

test("snow stays inside the press and floating INDEX retains keyboard navigation", async ({ page, browserName }) => {
  await page.goto("/?season=snow");
  const print = page.locator('figure [data-season="snow"]');
  const trigger = page.locator("summary").filter({ hasText: /Index/i }).first();
  await expect(print).toBeVisible();
  await expect(print).toHaveCSS("pointer-events", "none");
  await expect(print).toHaveCSS("overflow", "hidden");
  await expect(print).toHaveAttribute("aria-hidden", "true");
  await expect(print.locator("span")).toHaveCount(0);
  await expect(page.locator("[data-season]")).toHaveCount(1);
  await expect(page.locator("[data-snow-edge]")).toHaveCount(0);
  await expect(page.locator("#v3-title")).toBeVisible();

  for (const width of [375, 1355]) {
    await page.setViewportSize({ width, height: 720 });
    const clearances = await print.evaluate(layer => {
      const art = layer.parentElement!;
      const bounds = art.getBoundingClientRect();
      const field = layer.getBoundingClientRect();
      const labels = art.querySelector("div:not([data-season])")!.getBoundingClientRect();
      const turn = art.querySelector("button")!.getBoundingClientRect();
      return [field.left - bounds.left, bounds.right - field.right, field.top - labels.bottom, turn.top - field.bottom];
    });
    for (const clearance of clearances) expect(clearance).toBeGreaterThanOrEqual(0);
  }
  const press = page.locator("figure").filter({ has: page.locator("[data-season]") });
  await press.getByRole("button", { name: "Align" }).click();
  await expect(press.getByRole("status")).toHaveText("In register");
  await press.getByRole("button", { name: "Reset", exact: true }).click();
  await page.evaluate(() => window.scrollTo(0, 240));
  await expect(page.locator('[data-floating="true"] summary')).toBeVisible();
  await trigger.press("Enter");
  await expect(page.locator("details[open] [data-snow-edge], details[open] [data-season]")).toHaveCount(0);
  const first = page.getByRole("navigation", { name: "Portfolio index" }).getByRole("link").first();
  await expect(first).toBeVisible();
  await expect(trigger).toBeFocused();
  // This WebKit build skips anchors on Tab even on the plain page.
  if (browserName === "webkit") await first.focus();
  else await page.keyboard.press("Tab");
  await expect(first).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await page.clock.setFixedTime(new Date("2026-12-25T12:00:00Z"));
  await page.goto("/?season=off");
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(page.locator("[data-snow-edge], [data-season]")).toHaveCount(0);
});

test.describe("Seasonal mobile preview", () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 667 } });
  test("snow leaves the press and INDEX touch targets available", async ({ page }) => {
    await page.goto("/?season=snow");
    const layer = page.locator('[data-season="snow"]');
    await expect(layer).toBeVisible();
    await expect(layer.locator("i").first()).toHaveCSS("animation-duration", "5s");
    await expect(page.locator("[data-snow-edge]")).toHaveCount(0);
    await page.getByRole("button", { name: /Turn sheet/i }).tap();
    await expect(page.getByRole("button", { name: /Turn sheet/i })).toHaveAttribute("aria-pressed", "true");
    await page.locator("summary").filter({ hasText: /Index/i }).first().tap();
    await page.getByRole("navigation", { name: "Portfolio index" }).getByRole("link", { name: /Archive/i }).tap();
    await expect(page).toHaveURL(/\/projects$/);
    await expect(page.locator("[data-season], [data-snow-edge]")).toHaveCount(0);
  });
});
