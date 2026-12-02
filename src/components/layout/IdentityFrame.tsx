import Link from "next/link";
import PortfolioIndex from "./PortfolioIndex";
import type { ReactNode } from "react";
import styles from "@/styles/identity.module.css";

export default function IdentityFrame({ children }: { children: ReactNode }) {
  return <div className={styles.page}>
    <a href="#identity-content" className={styles.skip}>Skip to content</a>
    <header className={styles.masthead}>
      <Link href="/" data-route-focus="identity-home"><span className={styles.mark} aria-hidden="true" /> BYTEPROWLER</Link>
      <PortfolioIndex />
    </header>
    <main id="identity-content" tabIndex={-1}>{children}</main>
  </div>;
}
