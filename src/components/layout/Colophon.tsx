import { useEffect, useRef, useState, type PointerEvent } from "react";
import { openPrivacySettings } from "./Privacy";
import Link from "next/link";
import { siteSettings } from "@/lib/content/siteSettings";
import { copyrightYears, nextCopyrightUpdate, portfolioEdition } from "@/lib/content/portfolioEdition";
import styles from "@/styles/integration.module.css";

function Copyright() {
  // Static pages and hydration share the edition year until the client checks today's date.
  const [years, setYears] = useState(String(portfolioEdition.launchYear));
  useEffect(() => {
    let timer: number;
    function update() {
      window.clearTimeout(timer);
      const date = new Date();
      setYears(copyrightYears(date));
      // Browsers cap a single timeout at roughly 25 days. Re-arm distant deadlines.
      timer = window.setTimeout(update, Math.min(nextCopyrightUpdate(date) - date.getTime(), 2_147_483_647));
    }
    update();
    document.addEventListener("visibilitychange", update);
    window.addEventListener("pageshow", update);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("pageshow", update);
    };
  }, []);
  return <small>© {years} BYTEPROWLER</small>;
}

function BackToTop() {
  function goToTop() {
    const heading = document.querySelector<HTMLElement>("main h1, h1");
    if (heading) {
      if (!heading.hasAttribute("tabindex")) {
        heading.setAttribute("tabindex", "-1");
        heading.addEventListener("blur", () => heading.removeAttribute("tabindex"), { once: true });
      }
      heading.focus({ preventScroll: true });
    }
    window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  return <button type="button" className={`${styles.topImpression} hover:cursor-pointer`} onClick={goToTop}>
    <svg viewBox="0 0 155 72" aria-hidden="true" fill="none" stroke="currentColor">
      <path d="M0 60C39 60 36 10 78 10h77" />
      <path d="M0 60C39 60 116 60 155 60h0" />
      <path d="M0 60C39 60 41 32 78 32h77" />
    </svg>
    <span>Back to top</span>
  </button>;
}

export default function Colophon() {
  const footer = useRef<HTMLElement>(null);
  const wordmark = useRef<HTMLAnchorElement>(null);
  const pointer = useRef<{ x: number; y: number; time: number } | null>(null);

  useEffect(() => {
    const element = footer.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      element.toggleAttribute("data-out-of-view", !entry.isIntersecting);
      if (!entry.isIntersecting) {
        pointer.current = null;
        wordmark.current?.style.removeProperty("--registration-x");
        wordmark.current?.style.removeProperty("--registration-y");
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function register(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const link = event.currentTarget;
    const bounds = link.getBoundingClientRect();
    const previous = pointer.current;
    const delta = previous ? Math.max(16, event.timeStamp - previous.time) : 16;
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    const clamp = (value: number) => Math.max(-5, Math.min(5, value));
    link.style.setProperty("--registration-x", `${clamp(x * 7 + (previous ? (event.clientX - previous.x) / delta : 0))}px`);
    link.style.setProperty("--registration-y", `${clamp(y * 5 + (previous ? (event.clientY - previous.y) / delta : 0))}px`);
    pointer.current = { x: event.clientX, y: event.clientY, time: event.timeStamp };
  }

  return <footer ref={footer} className={styles.colophon}>
    <div className={styles.edition}><span>End of impression / {portfolioEdition.identifier}</span><span>Edition {portfolioEdition.identifier}</span></div>
    <div className={styles.colophonTitle}>
      <Link ref={wordmark} href="/" data-route-focus="colophon-home" className={styles.wordmark} onPointerMove={register}
        onPointerLeave={event => {
          pointer.current = null;
          event.currentTarget.style.removeProperty("--registration-x");
          event.currentTarget.style.removeProperty("--registration-y");
        }}>
        <span className={styles.impression} id="footer-impression" data-editorial="print">
          <span aria-hidden="true">BYTEPROWLER</span>
          <span aria-hidden="true">BYTEPROWLER</span>
          <span>BYTEPROWLER</span>
        </span>{" "}<span className={styles.version}>V3</span>
      </Link>
      <BackToTop />
    </div>
    <div className={styles.colophonLinks}>
      <nav aria-label="Explore"><p>Explore</p><div>
        <Link href="/projects" data-route-focus="colophon-work">Project archive</Link>
        <Link href="/lab" data-route-focus="colophon-lab">Creative Lab</Link>
        <Link href="/portfolio#contact" data-route-focus="colophon-contact">Contact</Link>
      </div></nav>
      <nav aria-label="Elsewhere"><p>Elsewhere</p><div>
        <a href={siteSettings.githubUrl}>GitHub ↗</a><a href={siteSettings.linkedinUrl}>LinkedIn ↗</a>
      </div></nav>
      <nav aria-label="Information"><p>Information</p><div>
        <a href={siteSettings.resumeUrl}>Resume PDF ↗</a>
        <span data-private><Link href="/privacy">Privacy policy</Link><button type="button" onClick={openPrivacySettings}>Privacy settings</button></span>
      </div></nav>
    </div>
    <div className={styles.closing}><p>Designed to evolve. Built to explore.  <span dir="rtl" aria-label="Blessed be the Name" title="Blessed be the Name">{"\u05d1\u05e8\u05d5\u05da \u05d4\u05e9\u05dd"}</span>.</p><Copyright /></div>
  </footer>;
}
