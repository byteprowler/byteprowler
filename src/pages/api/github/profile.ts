import type { NextApiRequest, NextApiResponse } from "next";
import { githubRequestOptions, type GithubDeveloperTelemetryResponse } from "../../../lib/github";

interface GithubUserPayload {
  public_repos?: number;
  followers?: number;
}

interface GithubRepoPayload {
  private?: boolean;
  name?: string;
  html_url?: string;
  stargazers_count?: number;
  forks_count?: number;
  language?: string | null;
  pushed_at?: string | null;
  updated_at?: string | null;
  fork?: boolean;
}

function isGithubUserPayload(value: unknown): value is GithubUserPayload {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as GithubUserPayload).public_repos === "number" &&
    typeof (value as GithubUserPayload).followers === "number"
  );
}

function isGithubRepoPayload(value: unknown): value is GithubRepoPayload[] {
  return (
    Array.isArray(value) &&
    value.every((repo) => typeof repo === "object" && repo !== null)
  );
}

async function readJson(response?: Response): Promise<unknown> {
  if (!response?.ok) return undefined;

  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

async function isRateLimited(response?: Response): Promise<boolean> {
  if (!response) return false;
  if (response.status === 429) return true;
  if (response.status !== 403) return false;
  if (
    response.headers.get("x-ratelimit-remaining") === "0" ||
    response.headers.has("retry-after")
  ) {
    return true;
  }

  try {
    return /rate limit/i.test(await response.clone().text());
  } catch {
    return false;
  }
}

function retryDelaySeconds(responses: (Response | undefined)[]): number {
  const delays = responses.map((response) => {
    if (!response) return 0;

    const retryAfter = response.headers.get("retry-after");
    if (retryAfter) {
      const seconds = Number(retryAfter);
      if (Number.isFinite(seconds)) return seconds;

      const date = Date.parse(retryAfter);
      if (Number.isFinite(date)) return Math.ceil((date - Date.now()) / 1000);
    }

    const reset = Number(response.headers.get("x-ratelimit-reset"));
    return Number.isFinite(reset) ? Math.ceil(reset - Date.now() / 1000) : 0;
  });

  return Math.min(86400, Math.max(60, ...delays));
}

// Log only controlled labels and upstream status. Never log request data or GitHub bodies.
function warnGithubFailure(endpoint: "profile" | "repos", result: PromiseSettledResult<Response>, limited: boolean) {
  if (result.status === "rejected") {
    const name = result.reason?.name;
    const reason = name === "TimeoutError" || name === "AbortError" ? "timeout" : "fetch_failed";
    console.warn("github.telemetry", { endpoint, reason });
    return;
  }

  const { status, ok } = result.value;
  const reason = limited ? "rate_limit" : ok ? "invalid_payload" : "http_error";
  console.warn("github.telemetry", { endpoint, status, reason });
}

function buildPrimaryLanguages(repos: GithubRepoPayload[]) {
  const counts = new Map<string, number>();

  repos.forEach((repo) => {
    if (!repo.language) return;
    counts.set(repo.language, (counts.get(repo.language) || 0) + 1);
  });

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([language]) => language);
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<GithubDeveloperTelemetryResponse>,
) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ configured: false, ok: false, message: "METHOD_NOT_ALLOWED" });
  }

  const username = process.env.GITHUB_USERNAME?.trim();

  if (!username) {
    res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
    return res.status(200).json({ configured: false, ok: false, message: "GITHUB_CONFIG_MISSING" });
  }

  const options = githubRequestOptions();
  const [userResult, reposResult] = await Promise.allSettled([
    fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, options),
    fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?type=owner&sort=pushed&direction=desc&per_page=100`,
      options,
    ),
  ]);
  const userResponse = userResult.status === "fulfilled" ? userResult.value : undefined;
  const reposResponse = reposResult.status === "fulfilled" ? reposResult.value : undefined;
  const [userPayload, reposPayload] = await Promise.all([
    readJson(userResponse),
    readJson(reposResponse),
  ]);
  const user = isGithubUserPayload(userPayload) ? userPayload : undefined;
  const repos = isGithubRepoPayload(reposPayload)
    ? reposPayload.filter((repo) => repo.private === false && !repo.fork)
    : undefined;

  const rateLimited = await Promise.all([
    isRateLimited(userResponse),
    isRateLimited(reposResponse),
  ]);
  if (!user) warnGithubFailure("profile", userResult, rateLimited[0]);
  if (!repos) warnGithubFailure("repos", reposResult, rateLimited[1]);

  if (!user && !repos) {
    res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
    if (userResponse?.status === 404) {
      return res.status(200).json({
        configured: true,
        ok: false,
        message: "GITHUB_USER_NOT_FOUND",
      });
    }

    if (rateLimited.some(Boolean)) {
      return res.status(200).json({
        configured: true,
        ok: false,
        message: "GITHUB_RATE_LIMITED",
        retryAfterSeconds: retryDelaySeconds([userResponse, reposResponse]),
      });
    }

    return res.status(200).json({
      configured: true,
      ok: false,
      message: "GITHUB_SIGNAL_OFFLINE",
    });
  }

  const recentlyUpdatedRepo = repos?.find((repo) => repo.name && repo.html_url);
  const telemetry = {
    ...(user
      ? {
          publicRepos: user.public_repos,
          followers: user.followers,
        }
      : {}),
    ...(repos
      ? {
          starsReceived: repos.reduce(
            (total, repo) => total + (repo.stargazers_count || 0),
            0,
          ),
          forksReceived: repos.reduce(
            (total, repo) => total + (repo.forks_count || 0),
            0,
          ),
          primaryLanguages: buildPrimaryLanguages(repos),
          recentlyUpdatedRepo: recentlyUpdatedRepo
            ? {
                name: recentlyUpdatedRepo.name || "unknown-repo",
                url: recentlyUpdatedRepo.html_url || `https://github.com/${username}`,
                pushedAt: recentlyUpdatedRepo.pushed_at || undefined,
                updatedAt: recentlyUpdatedRepo.updated_at || undefined,
              }
            : undefined,
        }
      : {}),
  };
  const complete = Boolean(user && repos);

  if (complete) {
    res.setHeader("Cache-Control", "s-maxage=1800, stale-while-revalidate=7200");
  } else {
    res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
  }

  return res.status(200).json({
    configured: true,
    ok: complete,
    telemetry,
    ...(!complete
      ? {
          message: rateLimited.some(Boolean)
            ? "GITHUB_RATE_LIMITED" as const
            : "GITHUB_SIGNAL_PARTIAL" as const,
        }
      : {}),
    ...(rateLimited.some(Boolean)
      ? { retryAfterSeconds: retryDelaySeconds([userResponse, reposResponse]) }
      : {}),
  });
}
