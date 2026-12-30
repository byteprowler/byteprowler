import React from "react";
import { render, screen, waitFor, cleanup } from "@testing-library/react";
import { beforeEach, afterEach, describe, it, expect, vi } from "vitest";
import ViewCounter from "../../components/ui/ViewCounter";
import { clearLegacyAnalyticsStorage, saveConsent, visitKey } from "../../lib/privacyConsent";
vi.mock("next/router", () => ({ useRouter: () => ({ pathname: "/" }) }));
const day = "2027-01-01";
function response(count: number | null) {
  return { ok: true, json: async () => ({ day, count }) };
}

describe("V3 homepage counter", () => {
  beforeEach(() => {
    localStorage.clear();
    saveConsent({ analytics: true, sessionReplay: false });
  });
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

  it("reads without tracking when analytics is off", async () => {
    saveConsent({ analytics: false, sessionReplay: false });
    const fetchMock = vi.fn().mockResolvedValue(response(309));
    vi.stubGlobal("fetch", fetchMock);
    render(<ViewCounter variant="print" />);
    await screen.findByText("309 V3 homepage visits");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem(visitKey)).toBeNull();
  });

  it("keeps a disabled preview free of identifiers and writes", async () => {
    const fetchMock = vi.fn().mockResolvedValue(response(null));
    vi.stubGlobal("fetch", fetchMock);
    render(<ViewCounter variant="print" />);
    await screen.findByText("Homepage visits unavailable");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem(visitKey)).toBeNull();
  });

  it("survives strict hydration and reads on navigation, remount or refresh", async () => {
    const fetchMock = vi.fn().mockResolvedValue(response(1));
    vi.stubGlobal("fetch", fetchMock);
    const view = render(<React.StrictMode><ViewCounter variant="print" /></React.StrictMode>);
    await screen.findByText("1 V3 homepage visit");
    await waitFor(() => expect(localStorage.getItem(visitKey + "_counted")).toBe(day));
    view.unmount();
    render(<ViewCounter />);
    await screen.findByText("000001");
    expect(fetchMock.mock.calls.filter(([, options]) => options.method === "POST")).toHaveLength(1);
    saveConsent({ analytics: false, sessionReplay: false });
    clearLegacyAnalyticsStorage();
    expect(localStorage.getItem(visitKey)).toBeNull();
    expect(localStorage.getItem(visitKey + "_counted")).toBeNull();
  });

  it("retains the read and reuses the receipt after a failed write", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(response(10)).mockRejectedValueOnce(new Error("lost reply"))
      .mockResolvedValueOnce(response(11)).mockResolvedValueOnce(response(11));
    vi.stubGlobal("fetch", fetchMock);
    const view = render(<ViewCounter />);
    await screen.findByText("000010");
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    view.unmount();
    render(<ViewCounter />);
    await screen.findByText("000011");
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(4));
    expect(JSON.parse(fetchMock.mock.calls[1][1].body).token).toMatch(/^[a-f0-9]{32}$/);
    expect(fetchMock.mock.calls[3][1].body).toBe(fetchMock.mock.calls[1][1].body);
  });
});
