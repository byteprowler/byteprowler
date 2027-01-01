import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import type { NextApiRequest, NextApiResponse } from "next";
import * as site from "../../lib/site";
import { SITE_URL } from "../../lib/site";
import handler from "../../pages/api/view";
import { getSupabaseAdmin } from "../../lib/supabaseAdmin";
vi.mock("../../lib/supabaseAdmin", () => ({ getSupabaseAdmin: vi.fn() }));

const body = { day: "2027-01-01", token: "a".repeat(32), pagePath: "/", analytics: true };
const headers = {
  host: new URL(SITE_URL).host, referer: SITE_URL + "/", origin: SITE_URL,
  "sec-fetch-site": "same-origin", "content-type": "application/json",
  "user-agent": "Mozilla/5.0", "x-vercel-forwarded-for": "192.0.2.1",
};
const rpc = vi.fn();
const single = vi.fn();
const from = vi.fn(() => ({ select: () => ({ single }) }));

async function call(method = "GET", payload: unknown = body, overrides = {}, cookies = {}) {
  const req = { method, body: payload, cookies, headers: { ...headers, ...overrides } } as unknown as NextApiRequest;
  const res = { setHeader: vi.fn(), status: vi.fn(), json: vi.fn() };
  res.status.mockReturnValue(res);
  await handler(req, res as unknown as NextApiResponse);
  expect(res.setHeader).toHaveBeenCalledWith("Cache-Control", "private, no-store");
  return res;
}

describe("V3 homepage count", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    // Exercise the retained counter for its later rollout under the original gates.
    vi.spyOn(site, "isHomepageCountingEnabled").mockReturnValue(true);
    vi.spyOn(Date, "now").mockReturnValue(Date.parse("2026-12-31T23:00:00Z"));
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", SITE_URL);
    vi.stubEnv("VERCEL_TARGET_ENV", "production");
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("V3_VISIT_SECRET", "s".repeat(32));
    vi.mocked(getSupabaseAdmin).mockReturnValue({ from, rpc } as never);
    single.mockResolvedValue({ data: { count: 0 } });
    rpc.mockResolvedValue({ data: 1 });
  });
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

  it("keeps this candidate offline even at launch with valid Production configuration", async () => {
    vi.mocked(site.isHomepageCountingEnabled).mockRestore();
    expect(site.isHomepageCountingEnabled()).toBe(false);
    for (const method of ["GET", "POST"]) {
      const res = await call(method);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ count: null });
    }
    expect(getSupabaseAdmin).not.toHaveBeenCalled();
  });

  it.each([{ VERCEL: "0" }, { VERCEL_ENV: "development" }, { VERCEL_ENV: "preview" },
    { NODE_ENV: "development" }, { VERCEL_TARGET_ENV: "preview" }, { NEXT_PUBLIC_SITE_URL: "" },
    { NEXT_PUBLIC_SITE_URL: "https://unapproved.invalid" }, { V3_VISIT_SECRET: "short" },
    { VERCEL_ENV: "" }, { V3_VISIT_SECRET: "" }])("keeps disabled environments offline %o", async env => {
    for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
    for (const method of ["POST", "GET"]) expect((await call(method)).json).toHaveBeenCalledWith({ count: null });
    expect(getSupabaseAdmin).not.toHaveBeenCalled();
  });

  it("ignores aliases, local hosts and pre-launch writes", async () => {
    await call("POST", body, { host: "localhost" });
    await call("POST", body, { host: "branch.vercel.app" });
    vi.mocked(Date.now).mockReturnValue(Date.parse("2026-12-31T22:59:59Z"));
    await call("POST");
    expect(getSupabaseAdmin).not.toHaveBeenCalled();
  });

  it("rolls the day at Lagos midnight and rejects yesterday's receipt", async () => {
    vi.mocked(Date.now).mockReturnValue(Date.parse("2027-01-01T22:59:59.999Z"));
    await call("POST");
    const first = rpc.mock.calls[0][1];
    vi.mocked(Date.now).mockReturnValue(Date.parse("2027-01-01T23:00:00Z"));
    expect((await call()).json).toHaveBeenCalledWith({ count: 0, day: "2027-01-02" });
    expect((await call("POST")).status).toHaveBeenCalledWith(400);
    await call("POST", { ...body, day: "2027-01-02" });
    const second = rpc.mock.calls[1][1];
    expect(second.browser_hash).not.toBe(first.browser_hash);
    expect(second.source_hash).not.toBe(first.source_hash);
  });

  it("reads only the fresh V3 total and uses the Lagos day", async () => {
    expect((await call()).json).toHaveBeenCalledWith({ count: 0, day: body.day });
    expect(from).toHaveBeenCalledWith("v3_homepage_total");
    expect(rpc).not.toHaveBeenCalled();
  });

  it.each([{ origin: "https://example.org" }, { referer: SITE_URL + "/projects" },
    { "sec-fetch-site": "cross-site" }, { "user-agent": "Googlebot" }, { "user-agent": "" },
    { "sec-purpose": "prefetch" }, { "x-vercel-forwarded-for": "bad" }])("blocks %o", async change => {
    expect((await call("POST", body, change)).status).toHaveBeenCalledWith(403);
    expect(getSupabaseAdmin).not.toHaveBeenCalled();
  });

  it("lets an excluded browser read without submitting", async () => {
    const skip = { "__Host-v3-skip": "1" };
    expect((await call("GET", body, {}, skip)).json).toHaveBeenCalledWith({ count: 0, day: null });
    expect((await call("POST", body, {}, skip)).status).toHaveBeenCalledWith(403);
    expect(rpc).not.toHaveBeenCalled();
  });

  it.each([{ token: 1 }, { token: "!" }, { analytics: false }, { pagePath: "/projects" },
    { day: "2026-12-31" }, { view_id: "legacy" }])("rejects malformed or stale writes %o", async change => {
    expect((await call("POST", { ...body, ...change })).status).toHaveBeenCalledWith(400);
    expect(rpc).not.toHaveBeenCalled();
  });

  it("distinguishes a missing result from a quota response and accepts a real zero", async () => {
    single.mockResolvedValue({ data: null });
    expect((await call()).status).toHaveBeenCalledWith(503);
    single.mockResolvedValue({ data: { count: null } });
    expect((await call()).status).toHaveBeenCalledWith(503);
    rpc.mockResolvedValue({ data: undefined });
    expect((await call("POST")).status).toHaveBeenCalledWith(503);
    rpc.mockResolvedValue({ data: null });
    expect((await call("POST")).status).toHaveBeenCalledWith(429);
  });

  it("submits stable, separate digests across parallel retries and honors database limits", async () => {
    await Promise.all(Array.from({ length: 10 }, () => call("POST")));
    const args = rpc.mock.calls[0][1];
    expect(args).toEqual({ visit_day: body.day, browser_hash: expect.stringMatching(/^[a-f0-9]{64}$/), source_hash: expect.stringMatching(/^[a-f0-9]{64}$/) });
    expect(rpc.mock.calls).toEqual(Array(10).fill(["record_v3_homepage_visit", args]));
    rpc.mockResolvedValue({ data: null });
    expect((await call("POST", { ...body, token: "b".repeat(32) })).status).toHaveBeenCalledWith(429);
    expect(rpc.mock.calls[10][1].source_hash).toBe(args.source_hash);
    expect(rpc.mock.calls[10][1].browser_hash).not.toBe(args.browser_hash);
  });

  it("fails without exposing database errors or inventing counts", async () => {
    single.mockResolvedValue({ data: null, error: "private" });
    rpc.mockRejectedValue(new Error("private"));
    for (const method of ["POST", "GET"]) {
      const res = await call(method);
      expect(res.status).toHaveBeenCalledWith(503);
      expect(JSON.stringify(res.json.mock.calls)).not.toContain("private");
    }
  });
});
