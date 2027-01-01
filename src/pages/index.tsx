import Link from "next/link";
import PortfolioIndex from "@/components/layout/PortfolioIndex";
import integration from "@/styles/integration.module.css";
import RegistrationPress, { WorkImpression } from "../components/sections/RegistrationPress";
import SEO from "../components/seo/SEO";
import FeaturedWork from "../components/exhibition/FeaturedWork";
import ViewCounter from "../components/ui/ViewCounter";
import { profile } from "../lib/content/profile";
import { siteSettings } from "../lib/content/siteSettings";
import { isHomepageCountingEnabled, SITE_URL } from "../lib/site";
import styles from "../styles/v3.module.css";

export default function Home() {
  return (
    <>
      <SEO
        title="ByteProwler V3 | Joshua Ogo"
        description="Joshua Ogo's creative frontend portfolio. Explore a three-plate optical print and browse selected work."
        url="/"
        structuredData={{ "@context": "https://schema.org", "@graph": [
          { "@type": "Person", "@id": `${SITE_URL}/#person`, name: profile.realName, alternateName: "ByteProwler", jobTitle: profile.role, url: SITE_URL, sameAs: [siteSettings.githubUrl, siteSettings.linkedinUrl] },
          { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: "ByteProwler", url: SITE_URL, author: { "@id": `${SITE_URL}/#person` } },
        ] }}
      />
      <div className={styles.proof}>
        <Link className={styles.skip} href="#v3-main">Skip to content</Link>
        <header className={styles.masthead}>
          <Link className={styles.imprint} href="#v3-main" aria-label="ByteProwler V3, back to opening">
            <span className={styles.mark} aria-hidden="true" />
            <span lang="ja">バイトプロウラー</span>
          </Link>
          <span className={styles.edition}>Creative developer edition</span>
          <PortfolioIndex />
        </header>
        <main id="v3-main" tabIndex={-1}>
          <section className={styles.opening} aria-labelledby="v3-title">
            <div className={styles.titleBlock}>
              <h1 id="v3-title">{profile.brandName}</h1>
              <span aria-label="Version 3">V3</span>
            </div>
            <div className={styles.composition}>
              <div className={styles.identity}>
                <h2>{profile.realName}</h2>
                <p>{profile.role}</p>
                <p className={styles.practice}>Accessible interfaces. Motion with intent.</p>
                <p className={styles.instructions}>Drag to register the plates. Use the arrows to shift or fold the print.</p>
              </div>
              <RegistrationPress />
            </div>
            <Link className={styles.next} href="#projects">Continue to work <span aria-hidden="true">↘</span></Link>
          </section>
          <section className={styles.handoff} id="projects" aria-labelledby="work-entry-title" tabIndex={-1}>
            <WorkImpression />
            <div className={styles.handoffContent}>
              <h2 id="work-entry-title" data-editorial="parts"><span data-line=""><span data-word="">Selected</span></span><br /><span data-line=""><span data-word="">work</span></span></h2>
              <div className={styles.archiveAccess}>
                <Link href="/projects" prefetch={false} data-route-focus="project-archive">Open the project archive <span aria-hidden="true">↗</span></Link>
                {isHomepageCountingEnabled() && <ViewCounter variant="print" />}
              </div>
            </div>
          </section>
          <FeaturedWork />
          <aside className={integration.crossroads} aria-label="Explore beyond the work">
            <Link href="/portfolio#about" data-route-focus="home-identity"><span>Practice</span><strong>Meet Joshua Ogo ↗</strong></Link>
            <Link href="/lab" data-route-focus="home-lab" prefetch={false}><span>Experiments</span><strong>Enter the Creative Lab ↗</strong></Link>
          </aside>
        </main>
      </div>
    </>
  );
}
