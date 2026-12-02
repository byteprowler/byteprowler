import { useEffect, useRef } from "react";
import type { NextRouter } from "next/router";
import styles from "@/styles/integration.module.css";

function chapter(path: string) {
  if (path.startsWith("/lab")) return "lab";
  if (path.startsWith("/projects")) return "work";
  if (path === "/tech-arsenal" || path === "/portfolio") return "identity";
  return "opening";
}

export default function RouteMotion({ router }: { router: NextRouter }) {
  const veil = useRef<HTMLDivElement>(null);
  const { events, isReady } = router;
  useEffect(() => {
    if (!isReady) return;
    const sheet = veil.current;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let current = location.pathname;
    let animation: Animation | undefined;
    function stop() { animation?.cancel(); animation = undefined; }
    function finish(url: string) {
      const next = new URL(url, location.href).pathname;
      if (next === current) return;
      const previous = chapter(current);
      current = next;
      stop();
      if (!sheet?.animate || preference.matches || document.documentElement.hasAttribute("data-project-transition")) return;
      sheet.dataset.from = previous;
      sheet.dataset.to = chapter(next);
      const tokens = getComputedStyle(sheet);
      animation = sheet.animate([
        { clipPath: "polygon(76% 0, 100% 0, 100% 100%, 60% 100%)", opacity: 1 },
        { clipPath: "polygon(91% 0, 100% 0, 100% 100%, 77% 100%)", opacity: 1, offset: .4 },
        { clipPath: "polygon(100% 0, 100% 0, 100% 100%, 100% 100%)", opacity: 0 },
      ], { duration: parseFloat(tokens.getPropertyValue("--bp-route")) || 360, easing: tokens.getPropertyValue("--bp-settle").trim() || "ease-out" });
    }
    events.on("routeChangeStart", stop);
    events.on("routeChangeComplete", finish);
    preference.addEventListener("change", stop);
    return () => {
      stop();
      events.off("routeChangeStart", stop);
      events.off("routeChangeComplete", finish);
      preference.removeEventListener("change", stop);
    };
  }, [events, isReady]);
  return <div ref={veil} aria-hidden="true" className={styles.routeSheet} data-route-sheet />;
}
