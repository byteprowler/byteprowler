import Link from "next/link";
import { useRouter } from "next/router";
import { useRef } from "react";
import { WorkImpression } from "@/components/sections/RegistrationPress";
import styles from "@/styles/v3.module.css";

const destinations = [
  ["/", "Home", "OPENING"], ["/#projects", "Work", "SELECTED WORK"], ["/projects", "Archive", "PROJECT ARCHIVE"],
  ["/portfolio#about", "About", "JOSHUA OGO"], ["/tech-arsenal", "Tools", "TOOL ATLAS"],
  ["/lab", "Lab", "CREATIVE LAB"], ["/portfolio#contact", "Contact", "CORRESPONDENCE"],
] as const;

export default function PortfolioIndex() {
  const menu = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const { pathname } = useRouter();
  function close() {
    if (menu.current) menu.current.open = false;
    trigger.current?.focus();
  }
  return <details className={styles.index} ref={menu} onKeyDown={event => {
    if (event.key !== "Escape" || !menu.current?.open) return;
    event.preventDefault();
    close();
  }}>
    <summary ref={trigger} data-route-focus="portfolio-index">Index <span aria-hidden="true" /></summary>
    <nav aria-label="Portfolio index">
      <div className={styles.indexPrint} aria-hidden="true">
        <WorkImpression />
        <span className={styles.indexDefault}>BYTEPROWLER / V3</span>
        {destinations.map(([href, , preview]) => <span key={href}>{preview}</span>)}
      </div>
      <div className={styles.indexLinks}>
        {destinations.map(([href, label], position) => <Link key={href} href={href} prefetch={false}
          aria-current={href === pathname ? "page" : undefined}
          onNavigate={close} data-route-focus="portfolio-index">
          <span>0{position + 1}</span> {label} <span aria-hidden="true">{href.includes("#") ? "↓" : "↗"}</span>
        </Link>)}
      </div>
    </nav>
  </details>;
}
