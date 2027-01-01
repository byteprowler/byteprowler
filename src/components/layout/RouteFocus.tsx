import { useEffect } from "react";
import Router, { type NextRouter } from "next/router";

export default function RouteFocus({ router }: { router: NextRouter }) {
  const { events, isReady } = router;

  useEffect(() => {
    if (!isReady) return;

    const destinations = new Map<string, string>();
    const positions = new Map<string, { top: number; left: number }>();
    const originalScrollRestoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    let currentUrl = window.location.href;
    let historyNavigation = false;
    let frame = 0;

    function isQueryOnly(url: string, shallow: boolean) {
      return shallow && new URL(url, currentUrl).pathname === new URL(currentUrl).pathname;
    }

    function rememberFocus(url: string, { shallow }: { shallow: boolean }) {
      if (isQueryOnly(url, shallow)) return;
      cancelAnimationFrame(frame);
      positions.set(currentUrl, { top: window.scrollY, left: window.scrollX });
      const key = document.activeElement?.getAttribute("data-route-focus");
      if (key) destinations.set(currentUrl, key);
    }

    function rememberLink(event: MouseEvent) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a[data-route-focus]") : null;
      const key = link?.getAttribute("data-route-focus");
      if (key) destinations.set(window.location.href, key);
    }

    function focusDestination(url: string, { shallow }: { shallow: boolean }) {
      const queryOnly = isQueryOnly(url, shallow);
      currentUrl = window.location.href;
      const restoreKey = historyNavigation ? destinations.get(currentUrl) : undefined;
      const restorePosition = historyNavigation ? positions.get(currentUrl) : undefined;
      historyNavigation = false;
      if (queryOnly) return;

      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (restorePosition) window.scrollTo({ ...restorePosition, behavior: "instant" });
        const source = restoreKey
          ? document.querySelector<HTMLElement>(`[data-route-focus="${CSS.escape(restoreKey)}"]`)
          : null;
        if (source) {
          source.focus({ preventScroll: Boolean(restorePosition) });
          return;
        }

        const hash = new URL(currentUrl).hash.slice(1);
        let anchor: HTMLElement | null = null;
        try {
          if (hash) anchor = document.getElementById(decodeURIComponent(hash));
        } catch {
          // A malformed fragment still leaves the page heading available.
        }
        const destination = anchor ?? document.querySelector<HTMLElement>("main h1");
        if (!destination) return;
        if (!destination.hasAttribute("tabindex")) destination.tabIndex = -1;
        destination.focus({ preventScroll: true });
      });
    }

    function clearHistoryNavigation() {
      historyNavigation = false;
    }

    // Next can finish a cached history transition before later popstate listeners run.
    Router.beforePopState(() => {
      historyNavigation = true;
      return true;
    });
    document.addEventListener("click", rememberLink, true);
    events.on("routeChangeStart", rememberFocus);
    events.on("routeChangeComplete", focusDestination);
    events.on("routeChangeError", clearHistoryNavigation);
    events.on("hashChangeComplete", focusDestination);
    return () => {
      cancelAnimationFrame(frame);
      Router.beforePopState(() => true);
      history.scrollRestoration = originalScrollRestoration;
      document.removeEventListener("click", rememberLink, true);
      events.off("routeChangeStart", rememberFocus);
      events.off("routeChangeComplete", focusDestination);
      events.off("routeChangeError", clearHistoryNavigation);
      events.off("hashChangeComplete", focusDestination);
    };
  }, [events, isReady]);

  return null;
}
