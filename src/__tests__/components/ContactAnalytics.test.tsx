import React from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { capturePortfolioEvent } from "../../lib/posthog";
vi.mock("../../lib/posthog", () => ({ capturePortfolioEvent: vi.fn(), captureResumeEvent: vi.fn() }));

function completeForm() {
  fireEvent.change(screen.getByLabelText(/SENDER_IDENTITY/), { target: { value: "Test Visitor" } });
  fireEvent.change(screen.getByLabelText(/RETURN_ADDRESS/), { target: { value: "visitor@example.com" } });
  fireEvent.change(screen.getByLabelText(/ROUTE_SIGNATURE_SUBJECT/), { target: { value: "Private subject" } });
  fireEvent.change(screen.getByLabelText(/INTEL_TRANSMISSION_PAYLOAD/), { target: { value: "Private message" } });
  fireEvent.click(screen.getByRole("button", { name: /EXECUTE_SECURE_TRANSMIT/ }));
}

describe("external V2 contact form", () => {
  let Contact: typeof import("../../components/sections/Contact").default;
  beforeAll(async () => {
    vi.stubEnv("NEXT_PUBLIC_V2_TRIAL", "1");
    vi.stubEnv("NEXT_PUBLIC_V2_COUNTER_ENABLED", "0");
    vi.stubEnv("NEXT_PUBLIC_CONTACT_API_URL", "https://mail.example.invalid/backend/");
    try {
      Contact = (await import("../../components/sections/Contact")).default;
    } finally {
      vi.unstubAllEnvs();
    }
  });
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
  it("records start once and accepted submission without any form properties", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true }) }));
    render(<Contact />);
    const name = screen.getByLabelText(/SENDER_IDENTITY/);
    fireEvent.focus(name);
    fireEvent.focus(screen.getByLabelText(/RETURN_ADDRESS/));
    expect(capturePortfolioEvent).toHaveBeenCalledTimes(1);
    expect(capturePortfolioEvent).toHaveBeenCalledWith("portfolio_contact_started");
    completeForm();
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith("https://mail.example.invalid/backend/api/contact/send/", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        name: "Test Visitor", email: "visitor@example.com", subject: "Private subject", message: "Private message",
      }),
    });
    await waitFor(() => expect(capturePortfolioEvent).toHaveBeenCalledWith("portfolio_contact_submitted"));
    for (const call of vi.mocked(capturePortfolioEvent).mock.calls) expect(call).toHaveLength(1);
  });
  it("validates before sending and keeps the submit button busy until delivery", async () => {
    const request = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ success: true }) });
    vi.stubGlobal("fetch", request);
    render(<Contact />);
    const submit = screen.getByRole("button", { name: /EXECUTE_SECURE_TRANSMIT/ });
    fireEvent.click(submit);
    expect(request).not.toHaveBeenCalled();
    completeForm();
    expect(submit).toBeDisabled();
    await screen.findByText(/Transmission secure/);
    expect(request).toHaveBeenCalledTimes(1);
  });
  it("does not record submission when the endpoint rejects the message", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, json: async () => ({ success: false }) }));
    render(<Contact />);
    completeForm();
    await screen.findByText(/Message could not be sent/);
    expect(capturePortfolioEvent).not.toHaveBeenCalledWith("portfolio_contact_submitted");
  });
});
