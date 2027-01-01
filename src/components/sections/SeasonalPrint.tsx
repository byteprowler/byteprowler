import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import { currentSeason, type Season } from "@/lib/season";
import styles from "@/styles/season.module.css";

function useSeason() {
  const { asPath } = useRouter();
  const [season, setSeason] = useState<Season>("off");
  useEffect(() => {
    let timer: number | undefined;
    function refresh() {
      window.clearTimeout(timer);
      if (document.hidden) return;
      setSeason(currentSeason());
      timer = window.setTimeout(refresh, 60000 - Date.now() % 60000);
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [asPath]);
  return season;
}

export default function SeasonalPrint() {
  const season = useSeason();
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const print = layer.current;
    if (!print || season === "off" || !window.matchMedia || !window.IntersectionObserver) return;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    if (!motion.addEventListener) return;
    let visible = false;
    function update() {
      if (print) print.dataset.running = String(visible && !document.hidden && motion.matches);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(print);
    document.addEventListener("visibilitychange", update);
    motion.addEventListener("change", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      motion.removeEventListener("change", update);
    };
  }, [season]);

  if (season === "off") return null;
  return (
    <div ref={layer} className={styles.layer} aria-hidden="true" data-season={season}>
      {Array.from({ length: 15 }, (_, i) => (
        <i key={i} className={styles.flake} style={{
          left: `${4 + (i * 37) % 90}%`,
          animationDelay: `-${(i * 17) % 38 / 10}s`,
        }} />
      ))}
      {season === "fireworks" && <>
        <span className={styles.burst} />
        <span className={styles.burst} />
      </>}
    </div>
  );
}
