import { useSyncExternalStore } from "react";

export const consentKey = "byteprowler_privacy_v1";
export const visitKey = "byteprowler_v3_home";
export const consentVersion = 1;
export const consentLifetime = 180 * 24 * 60 * 60 * 1000;
export type Permission = { analytics: boolean; sessionReplay: boolean };
export type PrivacyConsent = Permission & { version: typeof consentVersion; updatedAt: string };
type Snapshot = { ready: boolean; consent: PrivacyConsent | null };
const initial: Snapshot = { ready: false, consent: null };
let snapshot = initial;
const listeners = new Set<() => void>();

export function parseConsent(raw: string | null, now = Date.now()): PrivacyConsent | null {
  try {
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || data.version !== consentVersion || typeof data.updatedAt !== "string" ||
      typeof data.analytics !== "boolean" || typeof data.sessionReplay !== "boolean" || (!data.analytics && data.sessionReplay)) return null;
    const timestamp = Date.parse(data.updatedAt);
    if (!Number.isFinite(timestamp) || timestamp > now || now - timestamp >= consentLifetime) return null;
    return { version: consentVersion, analytics: data.analytics, sessionReplay: data.sessionReplay, updatedAt: data.updatedAt };
  } catch { return null; }
}
function publish(consent: PrivacyConsent | null) {
  snapshot = { ready: true, consent };
  listeners.forEach(listener => listener());
}
export function getConsent() {
  const consent = snapshot.consent;
  return consent && Date.now() - Date.parse(consent.updatedAt) < consentLifetime ? consent : null;
}
export function subscribeConsent(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function restoreConsent() {
  let raw = null;
  try { raw = localStorage.getItem(consentKey); } catch { /* Optional permissions remain off. */ }
  publish(parseConsent(raw));
}
export function saveConsent({ analytics, sessionReplay }: Permission) {
  const consent: PrivacyConsent = { version: consentVersion, analytics, sessionReplay: analytics && sessionReplay, updatedAt: new Date().toISOString() };
  try { localStorage.setItem(consentKey, JSON.stringify(consent)); } catch { /* Applies in this page only. */ }
  publish(consent);
}
export function syncConsent(event: StorageEvent) {
  if (event.key === consentKey || event.key === null) restoreConsent();
}
export function usePrivacyConsent() {
  return useSyncExternalStore(subscribeConsent, () => snapshot, () => initial);
}
export function clearLegacyAnalyticsStorage() {
  if (typeof document === "undefined") return;
  const owned = (key: string) => key === visitKey || key === visitKey + "_counted" || key.startsWith("ph_byteprowler-portfolio") ||
    key.startsWith("__ph_opt_in_out_byteprowler-portfolio") ||
    /^byteprowler_(anon_visitor_id(_expires)?|view_cooldown_until)$/.test(key);
  for (const resolve of [() => localStorage, () => sessionStorage]) {
    try {
      const store = resolve();
      for (let index = store.length - 1; index >= 0; index--) {
        const key = store.key(index);
        if (key && owned(key)) store.removeItem(key);
      }
    } catch { /* Storage may be blocked. */ }
  }
  document.cookie.split(";").forEach(entry => {
    const key = entry.split("=")[0].trim();
    if (owned(key)) document.cookie = `${key}=; Max-Age=0; Path=/; SameSite=Lax`;
  });
}
