import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import DeveloperTelemetry from "../../components/ui/DeveloperTelemetry";

describe("DeveloperTelemetry", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("shows profile metrics when repository telemetry is rate limited", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json({
          configured: true,
          ok: false,
          message: "GITHUB_RATE_LIMITED",
          retryAfterSeconds: 120,
          telemetry: { publicRepos: 83, followers: 3 },
        }),
      ),
    );
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <DeveloperTelemetry />
      </QueryClientProvider>,
    );

    expect(await screen.findByText("GITHUB_RATE_LIMITED")).toBeInTheDocument();
    expect(screen.getByText("83")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getAllByText("--")).toHaveLength(3);
  });
});
