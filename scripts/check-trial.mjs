// Local-only hosting rehearsal. All requests go to the workerd instance started here.
import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { readdirSync, readFileSync, readlinkSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";

const host = "http://127.0.0.1:8798";
const canonical = new URL(process.env.NEXT_PUBLIC_SITE_URL).origin;
assert.ok(canonical.startsWith("https://"), "Use the same test origin as the build");
const wrangler = spawn(process.execPath, [
  "node_modules/wrangler/bin/wrangler.js", "dev", "--local", "--ip", "127.0.0.1",
  "--port", "8798", "--inspector-port", "9487",
  "--var", "NEXT_PUBLIC_SITE_URL:" + canonical,
], { stdio: ["ignore", "inherit", "inherit"], detached: true });
let checks = 0;
const failed = [];
async function get(path, status, pattern, method = "GET", body) {
  const url = new URL(path, host);
  assert.equal(url.origin, host);
  const res = await fetch(url, {
    method, signal: AbortSignal.timeout(15000), redirect: "manual",
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const bytes = Buffer.from(await res.arrayBuffer());
  const content = bytes.toString();
  const ok = res.status === status && (!pattern || pattern.test(content));
  console.log(ok ? "PASS" : "FAIL", method, path, res.status, bytes.length);
  if (!ok) failed.push(path);
  checks++;
  return { content, headers: res.headers };
}

function headers(res, path) {
  for (const [key, expected] of Object.entries({
    "x-frame-options": "DENY",
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
    "permissions-policy": "camera=(), microphone=(), geolocation=()",
  })) {
    if (res.headers.get(key) !== expected) failed.push(path + " " + key);
  }
  if (path.startsWith("/api/") && res.headers.get("x-robots-tag") !== "noindex, nofollow") failed.push(path + " indexing");
  checks++;
}

// Derive the PID from our own subprocess tree. No access to hosted metrics.
function localCpuReader() {
  if (process.platform !== "linux") return null;
  const tickRate = Number(execFileSync("getconf", ["CLK_TCK"]));
  const pids = [wrangler.pid];
  for (const pid of pids) {
    try {
      if (readlinkSync("/proc/" + pid + "/exe").endsWith("/workerd")) {
        return () => {
          const fields = readFileSync("/proc/" + pid + "/stat", "utf8").split(" ");
          return (Number(fields[13]) + Number(fields[14])) * 1000 / tickRate;
        };
      }
      for (const task of readdirSync("/proc/" + pid + "/task")) {
        const list = readFileSync("/proc/" + pid + "/task/" + task + "/children", "utf8");
        for (const child of list.trim().split(/\s+/).map(Number)) if (child && !pids.includes(child)) pids.push(child);
      }
    } catch { /* A child may have finished. */ }
  }
  return null;
}

try {
  for (let i = 0; i < 60; i++) {
    if (wrangler.exitCode !== null) throw new Error("workerd did not start");
    try {
      const ready = await fetch(host + "/robots.txt", { signal: AbortSignal.timeout(2500) });
      await ready.arrayBuffer();
      break;
    } catch { await wait(500); }
  }

  const home = await get("/", 200, /ByteProwler/i);
  headers(home, "/");
  assert.ok(home.content.includes('rel="canonical"') && home.content.includes(canonical));
  assert.ok(home.content.includes("Email disabled for this trial"));
  assert.ok(!home.content.includes("LINK_ERR") && !home.content.includes("CONNECTING..."));
  assert.ok(home.content === readFileSync(".next/server/pages/index.html", "utf8"), "wrong homepage build");
  const chunks = [...new Set([...home.content.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)].map(m => m[1]))];
  assert.ok(chunks.length > 0);
  for (const chunk of chunks) {
    const asset = await get(chunk, 200);
    assert.ok(asset.content.length > 0 && !asset.content.startsWith("<!DOCTYPE html"));
  }
  console.log("same-build HTML, client assets", chunks.length);
  await get("/projects", 200, /projects/i);
  await get("/tech-arsenal", 200, /tech/i);
  const robots = await get("/robots.txt", 200, /Sitemap: /);
  headers(robots, "/robots.txt");
  assert.ok(robots.content.includes(canonical + "/sitemap.xml"));
  const xml = await get("/sitemap.xml", 200, /<urlset/);
  const paths = [...xml.content.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]));
  assert.ok(paths.length && paths.every(u => u.origin === canonical));
  for (const project of paths.filter(u => u.pathname.startsWith("/projects/"))) {
    await get(project.pathname, 200, /<!doctype html/i);
  }
  console.log("Sitemap routes", paths.length);
  await get("/projects/no-such-v2-project", 404);
  await get("/api/contact", 405);
  await get("/api/contact", 400, /"success":false/, "POST", {});
  await get("/api/contact", 503, /disabled during this trial/, "POST", {
    name: "Local Trial", email: "test@example.invalid", subject: "No delivery",
    message: "Synthetic form test with no live recipient.",
  });
  await get("/api/view", 405, null, "PUT");
  const signal = await get("/api/view", 503, /VIEW_SIGNAL_UNAVAILABLE/);
  assert.equal(signal.headers.get("cache-control"), "no-store");
  headers(signal, "/api/view");
  await get("/api/view", 503, /VIEW_SIGNAL_UNAVAILABLE/, "POST", {
    visitorId: "local-synthetic-token-23456", pagePath: "/",
  });
  await get("/api/github/repo", 400, /INVALID_REPO_QUERY/);
  for (const name of ["github/activity", "github/profile", "discord/presence", "lastfm/recent", "music/recent"]) {
    await get("/api/" + name, 200, /"configured":false/);
  }
  const avatar = "/png/Avatar.png";
  const opt = "/_next/image?url=%2Fpng%2FAvatar.png&w=256&q=75";
  for (const path of [avatar, opt]) {
    const result = await get(path, 200);
    assert.match(result.headers.get("content-type") ?? "", /^image\//);
    headers(result, path);
  }
  console.log("HTTP/header checks", checks, "failures", failed.length);
  assert.deepEqual(failed, []);
  const cpu = localCpuReader();
  if (cpu) {
    for (const path of ["/", "/robots.txt", "/api/view", "/api/contact", avatar, opt]) {
      const count = path === opt ? 5 : 20;
      await wait(250);
      const start = cpu();
      for (let i = 0; i < count; i++) {
        const response = await fetch(host + path, { signal: AbortSignal.timeout(10000) });
        assert.equal(response.status, path === "/api/contact" ? 405 : path === "/api/view" ? 503 : 200);
        await response.arrayBuffer();
      }
      console.log("LOCAL CPU APPROX", path, count, "requests", (cpu() - start) / count, "ms per call");
    }
  } else console.log("No attributable local workerd process for CPU sampling.");
} finally {
  if (wrangler.exitCode === null) process.kill(-wrangler.pid, "SIGTERM");
}
