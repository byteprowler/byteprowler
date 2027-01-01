import Link from "next/link";
import IdentityFrame from "@/components/layout/IdentityFrame";
import SEO from "@/components/seo/SEO";
import styles from "@/styles/integration.module.css";

export default function Custom404() {
  return <>
    <SEO title="Page not found | ByteProwler" description="This page could not be found." noindex />
    <IdentityFrame>
      <section className={styles.missing} aria-labelledby="missing-title">
        <p>404 / Page missing</p>
        <h1 id="missing-title">Off the page.</h1>
        <Link href="/">← Return home</Link>
        <Link href="/projects">Browse the project archive ↗</Link>
      </section>
    </IdentityFrame>
  </>;
}
