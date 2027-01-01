import { describe, expect, it } from "vitest";
import { consentLifetime, parseConsent, saveConsent, restoreConsent, consentKey, getConsent } from "@/lib/privacyConsent";

describe("visitor permissions", () => {
  it("rejects missing, corrupted, expired, incompatible and replay-only choices", () => {
    const now = Date.parse("2026-11-28T12:00:00Z");
    expect(parseConsent(null, now)).toBeNull();
    expect(parseConsent("{", now)).toBeNull();
    const sample = { version: 1, analytics: true, sessionReplay: false, updatedAt: new Date(now).toISOString() };
    expect(parseConsent(JSON.stringify({ ...sample, version: 2 }), now)).toBeNull();
    expect(parseConsent(JSON.stringify(sample), now + consentLifetime)).toBeNull();
    expect(parseConsent(JSON.stringify({ ...sample, analytics: false, sessionReplay: true }), now)).toBeNull();
    expect(parseConsent(JSON.stringify(sample), now)).toEqual(sample);
  });
  it("restores partial acceptance, full acceptance and withdrawal", () => {
    saveConsent({ analytics: true, sessionReplay: false });
    restoreConsent();
    expect(getConsent()).toMatchObject({ analytics: true, sessionReplay: false });
    saveConsent({ analytics: true, sessionReplay: true });
    restoreConsent();
    expect(getConsent()).toMatchObject({ analytics: true, sessionReplay: true });
    saveConsent({ analytics: false, sessionReplay: true });
    restoreConsent();
    expect(getConsent()).toMatchObject({ analytics: false, sessionReplay: false });
    localStorage.removeItem(consentKey);
    restoreConsent();
    expect(getConsent()).toBeNull();
  });
});
