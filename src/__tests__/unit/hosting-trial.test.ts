import { afterEach, describe, expect, it, vi } from "vitest";
import type { NextApiRequest, NextApiResponse } from "next";
import contact from "../../pages/api/contact";
import view from "../../pages/api/view";
import { getSupabaseAdmin } from "../../lib/supabaseAdmin";
import { processContactSubmission } from "../../lib/contactEmail";
import { analyticsEnabled } from "../../lib/posthog";

vi.mock("../../lib/supabaseAdmin", () => ({ getSupabaseAdmin: vi.fn() }));
vi.mock("../../lib/contactEmail", async importOriginal => ({
  ...await importOriginal<typeof import("../../lib/contactEmail")>(),
  processContactSubmission: vi.fn(),
}));

async function invoke(handler: typeof view, method: string, body?: unknown) {
  const res = { setHeader: vi.fn(), status: vi.fn(), json: vi.fn() };
  res.status.mockReturnValue(res);
  await handler({ method, body } as NextApiRequest, res as unknown as NextApiResponse);
  return res;
}

describe("isolated V2 hosting trial", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it("refuses trial reads and writes before creating any database client", async () => {
    vi.stubEnv("NEXT_PUBLIC_V2_TRIAL", "1");
    for (const method of ["GET", "POST"]) {
      const res = await invoke(view, method, { visitorId: "new-browser-identifier-1234", pagePath: "/" });
      expect(res.status).toHaveBeenCalledWith(503);
      expect(res.json).toHaveBeenCalledWith({ message: "VIEW_SIGNAL_UNAVAILABLE" });
      expect(res.setHeader).toHaveBeenCalledWith("Cache-Control", "no-store");
    }
    expect(getSupabaseAdmin).not.toHaveBeenCalled();
  });

  it("validates a submission but never starts either email in a trial", async () => {
    vi.stubEnv("NEXT_PUBLIC_V2_TRIAL", "1");
    const invalid = await invoke(contact, "POST", {});
    expect(invalid.status).toHaveBeenCalledWith(400);
    const valid = await invoke(contact, "POST", {
      name: "Trial Visitor", subject: "Isolated rehearsal", email: "visitor@example.invalid",
      message: "Checking both deliveries without sending email.",
    });
    expect(valid.status).toHaveBeenCalledWith(503);
    expect(valid.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
    expect(processContactSubmission).not.toHaveBeenCalled();
  });

  it("renders the notification and acknowledgement through mocked Resend HTTP", async () => {
    vi.stubEnv("NEXT_PUBLIC_V2_TRIAL", "0");
    const requests: Array<{ url: string; to: string; replyTo: string }> = [];
    const mockResend = vi.fn(async (url: string, init: RequestInit) => {
      const mail = JSON.parse(String(init.body));
      requests.push({ url, to: mail.to, replyTo: mail.reply_to });
      return { ok: true, status: 200 };
    });
    vi.stubGlobal("fetch", mockResend);
    const { createResendTransport, processContactSubmission: submit } =
      await vi.importActual<typeof import("../../lib/contactEmail")>("../../lib/contactEmail");
    const result = await submit({
      name: "Trial Visitor", email: "local@example.invalid",
      subject: "Offline mail test", message: "Rehearsal using a mock HTTP transport.",
    }, {
      senderEmail: "sender@example.invalid", ownerEmail: "owner@example.invalid",
      mailTransport: createResendTransport("offline-test"),
      portfolioUrl: "https://v2.example.invalid",
    });
    expect(result.success).toBe(true);
    expect(result.acknowledgementSent).toBe(true);
    expect(requests.map(r => r.to)).toEqual(["owner@example.invalid", "local@example.invalid"]);
    expect(requests[0].replyTo).toBe("local@example.invalid");
    expect(requests.every(r => r.url === "https://api.resend.com/emails")).toBe(true);
  });

  it("disables analytics even if the production hostname and public config match", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_VERCEL_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", "local-test-only");
    vi.stubGlobal("window", { location: { hostname: "byteprowler.vercel.app" } });
    vi.stubEnv("NEXT_PUBLIC_V2_TRIAL", "0");
    expect(analyticsEnabled()).toBe(true);
    vi.stubEnv("NEXT_PUBLIC_V2_TRIAL", "1");
    expect(analyticsEnabled()).toBe(false);
  });
});
