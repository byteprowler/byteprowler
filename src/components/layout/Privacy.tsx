import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { NextRouter } from "next/router";
import { Button, Choice } from "@/components/v3/Controls";
import { Accordion } from "@/components/v3/Disclosure";
import { Modal } from "@/components/v3/Overlays";
import { consentLifetime, getConsent, restoreConsent, saveConsent, subscribeConsent, syncConsent, usePrivacyConsent } from "@/lib/privacyConsent";
import { reconcileAnalytics, setAnalyticsRouteSettled, trackPortfolioLink, trackPortfolioPage } from "@/lib/posthog";
import styles from "@/styles/privacy.module.css";

export default function Privacy({ router }: { router: NextRouter }) {
  const { consent, ready } = usePrivacyConsent();
  const [dismissed, setDismissed] = useState(false);
  const [open, setOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [replay, setReplay] = useState(false);
  const { events, isReady } = router;
  const noticeVisible = !consent && !dismissed;

  useEffect(() => {
    if (!isReady) return;
    let expiry = 0;
    function changed() {
      reconcileAnalytics();
      trackPortfolioPage(location.pathname);
      window.clearTimeout(expiry);
      const current = getConsent();
      if (current) {
        const remaining = Date.parse(current.updatedAt) + consentLifetime - Date.now();
        expiry = window.setTimeout(restoreConsent, Math.max(1, Math.min(remaining, 60 * 60 * 1000)));
      }
    }
    const unsubscribe = subscribeConsent(changed);
    const onStart = () => setAnalyticsRouteSettled(false);
    const onCommit = () => { setAnalyticsRouteSettled(true); trackPortfolioPage(location.pathname); };
    const onSettings = () => {
      const current = storedPreferences();
      setAnalytics(current.analytics);
      setReplay(current.sessionReplay);
      setOpen(true);
    };
    document.addEventListener("click", trackPortfolioLink);
    window.addEventListener("storage", syncConsent);
    window.addEventListener("pagehide", onStart);
    window.addEventListener("pageshow", restoreConsent);
    window.addEventListener("pageshow", onCommit);
    window.addEventListener("popstate", onStart, true);
    document.addEventListener("byteprowler:privacy-settings", onSettings);
    events.on("routeChangeStart", onStart);
    events.on("routeChangeComplete", onCommit);
    events.on("routeChangeError", onCommit);
    events.on("hashChangeStart", onStart);
    events.on("hashChangeComplete", onCommit);
    restoreConsent();
    return () => {
      unsubscribe();
      window.clearTimeout(expiry);
      document.removeEventListener("click", trackPortfolioLink);
      window.removeEventListener("storage", syncConsent);
      window.removeEventListener("pagehide", onStart);
      window.removeEventListener("pageshow", restoreConsent);
      window.removeEventListener("pageshow", onCommit);
      window.removeEventListener("popstate", onStart, true);
      document.removeEventListener("byteprowler:privacy-settings", onSettings);
      events.off("routeChangeStart", onStart);
      events.off("routeChangeComplete", onCommit);
      events.off("routeChangeError", onCommit);
      events.off("hashChangeStart", onStart);
      events.off("hashChangeComplete", onCommit);
    };
  }, [events, isReady]);

  function choose(allowAnalytics: boolean, allowReplay: boolean) {
    saveConsent({ analytics: allowAnalytics, sessionReplay: allowReplay });
    setDismissed(false);
    setOpen(false);
  }

  if (!ready) return null;

  return createPortal(<div data-private className={styles.privacy}>
    <aside className={styles.notice} data-control-palette="ink" aria-labelledby="privacy-notice-title"
      hidden={!noticeVisible} inert={!noticeVisible}>
      <div className={styles.noticeCopy}>
        <span className={styles.noticeLabel}>Privacy notice</span>
        <h2 id="privacy-notice-title">Your visit. Your choice.</h2>
        <p>Optional usage analytics and homepage session replay help me understand how visitors interact with this portfolio. You decide what to share.</p>
      </div>
      <div className={styles.actions}>
        <Button onClick={() => choose(true, true)}>Accept all</Button>
        <Button onClick={() => choose(false, false)}>Reject optional</Button>
        <Button variant="text" onClick={openPrivacySettings}>Customize preferences</Button>
        <Link href="/privacy">Privacy policy ↗</Link>
      </div>
      <Button className={styles.dismiss} variant="icon" aria-label="Dismiss privacy notice" onClick={() => setDismissed(true)}>×</Button>
    </aside>
    <Modal open={open} onClose={() => setOpen(false)} title="Privacy preferences" palette="paper" lockScroll={false}>
      <div className={styles.preferences}>
        <Accordion title="Necessary storage">This site stores your choice on this browser. It expires after 180 days and contains only the permissions, policy version, and choice date.</Accordion>
        <Choice kind="switch" label="Usage analytics" checked={analytics}
          description="Allows selected page and feature events and a temporary browser identifier for the public visit counter."
          onChange={event => { setAnalytics(event.target.checked); if (!event.target.checked) setReplay(false); }} />
        <Choice kind="switch" label="Session replay" checked={replay} disabled={!analytics}
          description="Requires usage analytics. May reconstruct supported interactions on the opening page. Inputs and text are masked, and Contact and search are outside the recording scope."
          onChange={event => setReplay(event.target.checked)} />
        <div className={styles.actions}>
          <Button onClick={() => choose(true, true)}>Accept all</Button>
          <Button onClick={() => choose(false, false)}>Reject optional</Button>
          <Button variant="primary" onClick={() => choose(analytics, replay)}>Save preferences</Button>
          <Button variant="text" onClick={() => setOpen(false)}>Close without saving</Button>
          <Link href="/privacy" onClick={() => setOpen(false)}>Privacy policy ↗</Link>
        </div>
      </div>
    </Modal>
  </div>, document.body);
}

function storedPreferences() { return getConsent() ?? { analytics: false, sessionReplay: false }; }
export function openPrivacySettings() { document.dispatchEvent(new Event("byteprowler:privacy-settings")); }
