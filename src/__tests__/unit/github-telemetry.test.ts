import type { NextApiRequest, NextApiResponse } from "next";
import { afterEach, describe, expect, it, vi } from "vitest";
import handler from "../../pages/api/github/profile";

function request() {
  const response = { status: vi.fn(), json: vi.fn(), setHeader: vi.fn() };
  response.status.mockReturnValue(response);

  return {
    response,
    run: () =>
      handler(
        { method: "GET" } as NextApiRequest,
        response as unknown as NextApiResponse,
      ),
  };
}

describe("GitHub developer telemetry", () => {
  const originalUsername = process.env.GITHUB_USERNAME;

  afterEach(() => {
    if (originalUsername === undefined) {
      delete process.env.GITHUB_USERNAME;
    } else {
      process.env.GITHUB_USERNAME = originalUsername;
    }
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("uses anonymous Workers-compatible requests for both GitHub endpoints", async () => {
    process.env.GITHUB_USERNAME = "byteprowler";
    const fetchMock = vi.fn().mockResolvedValueOnce(Response.json({ public_repos: 0, followers: 0 }))
      .mockResolvedValueOnce(Response.json([]));
    vi.stubGlobal("fetch", fetchMock);
    await request().run();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    for (const [url, options] of fetchMock.mock.calls) {
      expect(new URL(url).origin).toBe("https://api.github.com");
      expect(options.redirect).toBe("manual");
      const headers = new Headers(options.headers);
      expect(headers.get("User-Agent")).toMatch(/^ByteProwler-V2\//);
      expect(headers.has("Authorization")).toBe(false);
    }
  });

  it("distinguishes forbidden requests from quota exhaustion without disclosing upstream data", async () => {
    process.env.GITHUB_USERNAME = "byteprowler";
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn()
      .mockResolvedValueOnce(new Response("private body", { status: 403, headers: { "X-RateLimit-Remaining": "42" } }))
      .mockRejectedValueOnce(new TypeError("private transport detail")));

    const { run, response } = request();
    await run();
    expect(warn.mock.calls).toEqual([
      ["github.telemetry", { endpoint: "profile", status: 403, reason: "http_error" }],
      ["github.telemetry", { endpoint: "repos", reason: "fetch_failed" }],
    ]);
    expect(response.json).toHaveBeenCalledWith({
      configured: true, ok: false, message: "GITHUB_SIGNAL_OFFLINE",
    });
  });

  it("recognizes exhausted anonymous quota and refuses to follow upstream redirects", async () => {
    process.env.GITHUB_USERNAME = "byteprowler";
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 403, headers: { "X-RateLimit-Remaining": "0" } }))
      .mockResolvedValueOnce(Response.redirect("https://example.invalid/"));
    vi.stubGlobal("fetch", fetchMock);
    const { run, response } = request();
    await run();
    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({ message: "GITHUB_RATE_LIMITED" }));
    expect(warn).toHaveBeenCalledWith("github.telemetry", { endpoint: "profile", status: 403, reason: "rate_limit" });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("returns complete telemetry and preserves zero-valued profile stats", async () => {
    process.env.GITHUB_USERNAME = "byteprowler";
    vi.stubGlobal(
      "fetch",
      vi.fn()
        .mockResolvedValueOnce(
          Response.json({ public_repos: 2, followers: 0 }),
        )
        .mockResolvedValueOnce(
          Response.json([
            {
              private: false,
              fork: false,
              stargazers_count: 4,
              forks_count: 2,
              language: "TypeScript",
            },
            {
              private: false,
              fork: true,
              stargazers_count: 100,
              forks_count: 50,
              language: "JavaScript",
            },
            {
              private: false,
              fork: false,
              stargazers_count: 0,
              forks_count: 1,
              language: "TypeScript",
            },
          ]),
        ),
    );

    const { run, response } = request();
    await run();

    expect(response.json).toHaveBeenCalledWith({
      configured: true,
      ok: true,
      telemetry: {
        publicRepos: 2,
        followers: 0,
        starsReceived: 4,
        forksReceived: 3,
        primaryLanguages: ["TypeScript"],
        recentlyUpdatedRepo: undefined,
      },
    });
  });

  it("keeps profile stats when the repository request is rate limited", async () => {
    process.env.GITHUB_USERNAME = "byteprowler";
    vi.stubGlobal(
      "fetch",
      vi.fn()
        .mockResolvedValueOnce(
          Response.json({ public_repos: 83, followers: 3 }),
        )
        .mockResolvedValueOnce(
          new Response("rate limited", {
            status: 429,
            headers: { "Retry-After": "120" },
          }),
        ),
    );

    const { run, response } = request();
    await run();

    expect(response.json).toHaveBeenCalledWith({
      configured: true,
      ok: false,
      telemetry: { publicRepos: 83, followers: 3 },
      message: "GITHUB_RATE_LIMITED",
      retryAfterSeconds: 120,
    });
  });

  it("identifies a missing username configuration without calling GitHub", async () => {
    delete process.env.GITHUB_USERNAME;
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const { run, response } = request();
    await run();

    expect(fetchMock).not.toHaveBeenCalled();
    expect(response.json).toHaveBeenCalledWith({
      configured: false,
      ok: false,
      message: "GITHUB_CONFIG_MISSING",
    });
  });

  it("returns offline status after network failures", async () => {
    process.env.GITHUB_USERNAME = "byteprowler";
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network error")));

    const { run, response } = request();
    await run();

    expect(response.json).toHaveBeenCalledWith({
      configured: true,
      ok: false,
      message: "GITHUB_SIGNAL_OFFLINE",
    });
  });

  it("keeps repository stats when the profile request fails", async () => {
    process.env.GITHUB_USERNAME = "byteprowler";
    vi.stubGlobal(
      "fetch",
      vi.fn()
        .mockRejectedValueOnce(new Error("network error"))
        .mockResolvedValueOnce(
          Response.json([
            {
              private: false,
              fork: false,
              stargazers_count: 2,
              forks_count: 1,
              language: "JavaScript",
            },
          ]),
        ),
    );

    const { run, response } = request();
    await run();

    expect(response.json).toHaveBeenCalledWith({
      configured: true,
      ok: false,
      telemetry: {
        starsReceived: 2,
        forksReceived: 1,
        primaryLanguages: ["JavaScript"],
        recentlyUpdatedRepo: undefined,
      },
      message: "GITHUB_SIGNAL_PARTIAL",
    });
  });
});
