import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import { WorkImpression } from "@/components/sections/RegistrationPress";
import styles from "@/styles/v3.module.css";

const destinations = [
  ["/", "Home", "OPENING"], ["/#projects", "Work", "SELECTED WORK"], ["/projects", "Archive", "PROJECT ARCHIVE"],
  ["/portfolio#about", "About", "JOSHUA OGO"], ["/tech-arsenal", "Tools", "TOOL ATLAS"],
  ["/lab", "Lab", "CREATIVE LAB"], ["/portfolio#contact", "Contact", "CORRESPONDENCE"],
] as const;

export default function PortfolioIndex() {
  const slot = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const panel = useRef<HTMLElement>(null);
  const links = useRef<HTMLDivElement>(null);
  const { pathname, events } = useRouter();
  const [floating, setFloating] = useState(false);
  const [hash, setHash] = useState("");

  useEffect(() => {
    const header = slot.current?.parentElement;
    if (!header) return;
    const update = () => setFloating(header.getBoundingClientRect().bottom <= 0);
    update();
    if (typeof IntersectionObserver === "undefined") {
      window.addEventListener("scroll", update, { passive: true });
      return () => window.removeEventListener("scroll", update);
    }
    const observer = new IntersectionObserver(([entry]) => {
      setFloating(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
    });
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const index = menu.current;
    const navigation = panel.current;
    const destinationList = links.current;
    if (!index || !navigation || !destinationList) return;
    const viewport = window.visualViewport;
    let frame = 0;

    function measure() {
      frame = 0;
      if (!index?.open || !navigation) return;
      const bottom = viewport ? viewport.offsetTop + viewport.height : window.innerHeight;
      const available = Math.max(0, Math.floor(bottom - navigation.getBoundingClientRect().top));
      navigation.style.setProperty("--index-available-height", `${available}px`);
    }

    function scheduleMeasure() {
      if (index?.open && !frame) frame = requestAnimationFrame(measure);
    }

    function onToggle() {
      if (!index?.open || !destinationList) return;
      measure();
      destinationList.scrollTop = 0;
    }

    measure();
    index.addEventListener("toggle", onToggle);
    window.addEventListener("scroll", scheduleMeasure, { passive: true });
    window.addEventListener("resize", scheduleMeasure);
    viewport?.addEventListener("scroll", scheduleMeasure);
    viewport?.addEventListener("resize", scheduleMeasure);
    return () => {
      cancelAnimationFrame(frame);
      index.removeEventListener("toggle", onToggle);
      window.removeEventListener("scroll", scheduleMeasure);
      window.removeEventListener("resize", scheduleMeasure);
      viewport?.removeEventListener("scroll", scheduleMeasure);
      viewport?.removeEventListener("resize", scheduleMeasure);
    };
  }, [floating]);

  function close(restoreFocus = false) {
    if (!menu.current?.open) return;
    menu.current.open = false;
    if (restoreFocus) trigger.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    function readHash() { setHash(window.location.hash); }
    function closeForNavigation() { close(); }
    function blockUnderlyingPress(event: PointerEvent) {
      const index = menu.current;
      if (!index?.open || event.button !== 0 || event.composedPath().includes(index)) return;
      if (event.target instanceof Element && event.target.closest("dialog[open]")) return;
      if (event.pointerType !== "touch") event.preventDefault();
      event.stopPropagation();
    }
    function outside(event: MouseEvent) {
      const index = menu.current;
      if (!index?.open || event.composedPath().includes(index)) return;
      if (event.target instanceof Element && event.target.closest("dialog[open]")) {
        close();
        return;
      }
      if (event.detail === 0) {
        close();
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      close(true);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented || !menu.current?.open) return;
      if (event.target instanceof Element && event.target.closest("dialog[open]")) return;
      event.preventDefault();
      close(true);
    }
    readHash();
    document.addEventListener("pointerdown", blockUnderlyingPress, true);
    document.addEventListener("click", outside, true);
    document.addEventListener("keydown", escape);
    events.on("routeChangeStart", closeForNavigation);
    events.on("hashChangeStart", closeForNavigation);
    events.on("routeChangeComplete", readHash);
    events.on("hashChangeComplete", readHash);
    return () => {
      document.removeEventListener("pointerdown", blockUnderlyingPress, true);
      document.removeEventListener("click", outside, true);
      document.removeEventListener("keydown", escape);
      events.off("routeChangeStart", closeForNavigation);
      events.off("hashChangeStart", closeForNavigation);
      events.off("routeChangeComplete", readHash);
      events.off("hashChangeComplete", readHash);
    };
  }, [events]);

  const current = pathname === "/" ? (hash === "#projects" ? "/#projects" : "/")
    : pathname === "/portfolio" ? (hash === "#contact" ? "/portfolio#contact" : "/portfolio#about")
    : pathname.startsWith("/projects") ? "/projects"
    : pathname.startsWith("/lab") ? "/lab"
    : pathname;

  return <div className={styles.indexSlot} ref={slot} data-floating={floating}>
    <details className={styles.index} ref={menu}>
    <summary ref={trigger} data-route-focus="portfolio-index">Index <span aria-hidden="true" /></summary>
    <nav ref={panel} aria-label="Portfolio index">
      <div className={styles.indexPrint} aria-hidden="true">
        <WorkImpression />
        <span className={styles.indexDefault}>BYTEPROWLER / V3</span>
        {destinations.map(([href, , preview]) => <span key={href}>{preview}</span>)}
      </div>
      <div ref={links} className={styles.indexLinks}>
        {destinations.map(([href, label], position) => <Link key={href} href={href} prefetch={false}
          aria-current={href === current ? (href.includes("#") ? "location" : "page") : undefined}
          onNavigate={() => close(true)} data-route-focus="portfolio-index">
          <span>0{position + 1}</span> {label} <span aria-hidden="true">{href.includes("#") ? "↓" : "↗"}</span>
        </Link>)}
      </div>
    </nav>
    </details>
  </div>;
}
