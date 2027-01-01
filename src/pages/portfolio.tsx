import EditorialWords from "@/components/v3/EditorialWords";
import { NativeDisclosure } from "@/components/v3/Disclosure";
import Image from "next/image";
import Link from "next/link";
import SEO from "@/components/seo/SEO";
import IdentityFrame from "@/components/layout/IdentityFrame";
import Contact from "@/components/sections/Contact";
import IdentityTriptych from "@/components/sections/IdentityTriptych";
import PersonalShelf from "@/components/sections/PersonalShelf";
import { profile } from "@/lib/profile";
import { roadmapItems } from "@/lib/roadmap";
import { certifications } from "@/lib/content/certifications";
import styles from "@/styles/identity.module.css";

const phases = [
  { name: "Foundations", id: "Previous Logs" },
  { name: "Practice", id: "Current Runtime" },
  { name: "In progress", id: "Next Protocol" },
];

export default function Portfolio() {
  return <>
    <SEO title="Identity | ByteProwler" description="Meet Joshua Ogo, a frontend developer focused on accessible interfaces, motion and frontend architecture." url="/portfolio" />
    <IdentityFrame>
      <section id="about" className={styles.opening} aria-labelledby="identity-name">
        <header className={styles.intro}>
          <p className={styles.eyebrow}>Identity / {profile.role}</p>
          <h1 data-editorial="parts" id="identity-name"><EditorialWords>{profile.realName}</EditorialWords></h1>
          <p>{profile.detailedBio}</p>
        </header>
        <IdentityTriptych />
      </section>

      <section id="roadmap" className={styles.section} aria-labelledby="journey-title">
        <p className={styles.eyebrow}>Development journey</p>
        <h2 data-editorial="parts" id="journey-title"><EditorialWords>Career chapters</EditorialWords></h2>
        <div className={styles.chapters}>
          {phases.map((phase, index) => <div key={phase.id}>
            <h3><span aria-hidden="true">0{index + 1} / </span>{phase.name}</h3>
            {roadmapItems.filter(item => item.phase === phase.id && item.isPublic !== false).map(item =>
              <NativeDisclosure className={styles.entry} name="career-chapter" key={item.id}
                title={<><small>{item.period}</small>{item.title}</>}>
                <div className={styles.entryBody}>
                  {item.organization && <p>{item.organizationUrl ? <a href={item.organizationUrl}>{item.organization}</a> : item.organization}{item.location && ` · ${item.location}`}</p>}
                  <p>{item.description}</p>
                  {!!item.skills.length && <p className={styles.eyebrow}>{item.skills.join(" / ")}</p>}
                </div>
              </NativeDisclosure>
            )}
          </div>)}
        </div>
      </section>

      <section id="tech" className={`${styles.section} ${styles.atlasTeaser}`} aria-labelledby="tech-title">
        <div><p className={styles.eyebrow}>Capabilities</p><h2 data-editorial="parts" id="tech-title"><EditorialWords>Tool atlas</EditorialWords></h2></div>
        <Link href="/tech-arsenal" data-route-focus="identity-teaser-atlas">Explore tools and the projects that use them <span aria-hidden="true">↗</span></Link>
      </section>

      <section id="certifications" className={styles.section} aria-labelledby="credentials-title">
        <p className={styles.eyebrow}>Archive</p><h2 data-editorial="heading" id="credentials-title"><span data-line=""><span data-word="">Credentials</span></span></h2>
        <div className={styles.credentials}>
          {certifications.map(item => <NativeDisclosure className={styles.entry} name="credential" key={item.id}
            title={<><small>{item.issuer} · {item.issuedAt}</small>{item.title}</>}>
            <div className={`${styles.entryBody} ${styles.credentialBody}`}>
              <div><p>{item.description}</p>
                {item.certificateFile && <a href={item.certificateFile} target="_blank" rel="noreferrer">Open certificate PDF ↗</a>}
                {item.credentialUrl && <p><a href={item.credentialUrl}>Verify credential ↗</a></p>}
              </div>
              {item.certificateImage && <a href={item.certificateImage} target="_blank" rel="noreferrer"><Image alt={`View ${item.title} certificate image`} src={item.certificateImage} width={330} height={230} sizes="(max-width: 720px) 90vw, 330px" /></a>}
            </div>
          </NativeDisclosure>)}
        </div>
      </section>

      <PersonalShelf />
      <Contact creative />
    </IdentityFrame>
  </>;
}

