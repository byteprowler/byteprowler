import PortfolioIndex from "@/components/layout/PortfolioIndex";
import Link from "next/link";
import type { ReactNode } from "react";
import { experiments, type Experiment } from "@/lib/lab";
import styles from "@/styles/lab.module.css";

export default function Studio({ entry, children }: { entry?: Experiment; children: ReactNode }) {
  return <div className={styles.studio} data-room={entry?.slug ?? "studio"}>
    <a className={styles.skip} href="#studio-main">Skip to experiment</a>
    <header className={styles.mast}>
      <Link href="/" data-route-focus="lab-home"><span aria-hidden="true" /> BYTEPROWLER</Link>
      <Link href="/lab" data-route-focus="lab-index">Studio index ↗</Link>
      <PortfolioIndex />
    </header>
    <main id="studio-main" tabIndex={-1} className={styles.main}>{children}</main>
    <nav aria-label="Experiment index" className={styles.switchboard}>
      {experiments.map((item, index) => <Link key={item.slug} href={`/lab/${item.slug}`} prefetch={false}
        data-route-focus={`lab-${item.slug}`} aria-current={entry?.slug === item.slug ? "page" : undefined}>
        <span>0{index + 1} / {item.medium}</span><strong>{item.name}</strong><span aria-hidden="true">↗</span>
      </Link>)}
    </nav>
  </div>;
}
