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

  it("can turn the counter off separately, before creating the database client", async () => {
    vi.stubEnv("NEXT_PUBLIC_V2_TRIAL", "0");
    vi.stubEnv("NEXT_PUBLIC_V2_COUNTER_ENABLED", "0");
    for (const method of ["GET", "POST"]) {
      const res = await invoke(view, method, { visitorId: "new-browser-identifier-1234", pagePath: "/" });
      expect(res.status).toHaveBeenCalledWith(503);
      expect(res.json).toHaveBeenCalledWith({ message: "VIEW_SIGNAL_UNAVAILABLE" });
      expect(res.setHeader).toHaveBeenCalledWith("Cache-Control", "no-store");
    }
    expect(getSupabaseAdmin).not.toHaveBeenCalled();
  });

  it("can turn delivery off independently while retaining validation", async () => {
    vi.stubEnv("NEXT_PUBLIC_V2_TRIAL", "0");
    vi.stubEnv("NEXT_PUBLIC_V2_CONTACT_ENABLED", "0");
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

  it("allows contact with the analytics hold and counter switch off", async () => {
    vi.stubEnv("NEXT_PUBLIC_V2_TRIAL", "1");
    vi.stubEnv("NEXT_PUBLIC_V2_COUNTER_ENABLED", "0");
    vi.stubEnv("NEXT_PUBLIC_V2_CONTACT_ENABLED", "1");
    const payload = {
      name: "Worker Visitor", email: "visitor@example.invalid", subject: "Delivery mock",
      message: "Test the two independent feature switches locally.",
    };
    vi.mocked(processContactSubmission).mockResolvedValueOnce({
      success: true, message: "ok", acknowledgementSent: true, acknowledgementFailed: false,
    });
    const res = await invoke(contact, "POST", payload);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(processContactSubmission).toHaveBeenCalledWith(payload);
  });

  it("records a homepage visit with analytics held and the form switched off", async () => {
    vi.stubEnv("NEXT_PUBLIC_V2_TRIAL", "1");
    vi.stubEnv("NEXT_PUBLIC_V2_CONTACT_ENABLED", "0");
    vi.stubEnv("NEXT_PUBLIC_V2_COUNTER_ENABLED", "1");
    const rpc = vi.fn().mockResolvedValue({ data: [{ total: 43, counted: true }] });
    vi.mocked(getSupabaseAdmin).mockReturnValue({ rpc } as never);
    const visitorId = "offline-browser-token-123456";
    const res = await invoke(view, "POST", { visitorId, pagePath: "/" });
    expect(rpc).toHaveBeenCalledOnce();
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ count: 43, counted: true }));
  });

  it("renders the notification and acknowledgement through mocked Resend HTTP", async () => {
    vi.stubEnv("NEXT_PUBLIC_V2_TRIAL", "1");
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
