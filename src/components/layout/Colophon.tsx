import { openPrivacySettings } from "./Privacy";
import Link from "next/link";
import { siteSettings } from "@/lib/content/siteSettings";
import styles from "@/styles/integration.module.css";

export default function Colophon() {
  return <footer className={styles.colophon}>
    <div className={styles.colophonTitle}>
      <Link href="/" data-route-focus="colophon-home">BYTEPROWLER<span> V3</span></Link>
      <svg viewBox="0 0 155 72" aria-hidden="true">
        <path d="M0 60C39 60 36 10 78 10h77M0 60h155M0 60c39 0 41-28 78-28h77" fill="none" stroke="currentColor" />
      </svg>
    </div>
    <div className={styles.colophonLinks}>
      <nav aria-label="Explore the portfolio"><Link href="/projects" data-route-focus="colophon-work">Project archive ↗</Link><Link href="/lab" data-route-focus="colophon-lab">Creative Lab ↗</Link></nav>
      <nav aria-label="Get in touch"><Link href="/portfolio#contact" data-route-focus="colophon-contact">Contact ↗</Link><a href={siteSettings.resumeUrl}>Resume PDF ↗</a><a href={siteSettings.githubUrl}>GitHub ↗</a><a href={siteSettings.linkedinUrl}>LinkedIn ↗</a></nav>
      <nav aria-label="Privacy" data-private><Link href="/privacy">Privacy policy</Link><button type="button" onClick={openPrivacySettings}>Privacy settings</button></nav>
    </div>
  </footer>;
}
