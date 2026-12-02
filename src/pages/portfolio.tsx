import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import SEO from "@/components/seo/SEO";
import IdentityFrame from "@/components/layout/IdentityFrame";
import Contact from "@/components/sections/Contact";
import PersonalShelf from "@/components/sections/PersonalShelf";
import { profile } from "@/lib/profile";
import { roadmapItems } from "@/lib/roadmap";
import { certifications } from "@/lib/content/certifications";
import styles from "@/styles/identity.module.css";

const threads = [
  { name: "Practice", note: "Interaction, motion and frontend architecture", href: "/tech-arsenal", link: "Explore the tool atlas", color: "#263eac", path: "M65 201 C146 201 129 89 218 89 H348" },
  { name: "Journey", note: "From frontend foundations to fullstack expansion", href: "#roadmap", link: "Read the chapters", color: "#9f341e", path: "M65 201 H350" },
  { name: "Interests", note: "Anime, listening and activity outside the portfolio", href: "#anime", link: "Open the personal shelf", color: "#4a622c", path: "M65 201 C146 201 129 312 218 312 H348" },
];
const phases = [
  { name: "Foundations", id: "Previous Logs" },
  { name: "Practice", id: "Current Runtime" },
  { name: "In progress", id: "Next Protocol" },
];

export default function Portfolio() {
  const [active, setActive] = useState(0);
  const thread = threads[active];

  return <>
    <SEO title="Identity | ByteProwler" description="Meet Joshua Ogo, a frontend developer focused on accessible interfaces, motion and frontend architecture." url="/portfolio" />
    <IdentityFrame>
      <section id="about" className={styles.opening} aria-labelledby="identity-name">
        <header className={styles.intro}>
          <p className={styles.eyebrow}>Identity / {profile.role}</p>
          <h1 id="identity-name">{profile.realName}</h1>
          <p>{profile.detailedBio}</p>
        </header>
        <div className={styles.map}>
          <div className={styles.mapVisual}>
            <svg viewBox="0 0 400 400" preserveAspectRatio="none" aria-hidden="true">
              <circle cx="65" cy="201" r="37" fill="none" stroke="currentColor" opacity=".25" />
              <circle cx="65" cy="201" r="22" fill="none" stroke="currentColor" opacity=".4" />
              {threads.map(({ path, color, name }, index) => <path key={name} d={path} pathLength="1" fill="none" stroke={color} className={index === active ? styles.selectedTrace : styles.trace} />)}
              <circle cx="65" cy="201" r="5" fill="currentColor" />
            </svg>
            <div className={styles.threadChoices} role="group" aria-label="Identity threads">
              {threads.map(({ name }, index) => <button key={name} type="button" aria-pressed={index === active} aria-controls="thread-description" onClick={() => setActive(index)}><span aria-hidden="true">0{index + 1}</span>{name}</button>)}
            </div>
          </div>
          <div id="thread-description" className={styles.mapCaption}>
            <p aria-live="polite">{thread.note}</p>
            <Link href={thread.href} data-route-focus="identity-thread-link">{thread.link} <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      </section>

      <section id="roadmap" className={styles.section} aria-labelledby="journey-title">
        <p className={styles.eyebrow}>Development journey</p>
        <h2 id="journey-title">Career chapters</h2>
        <div className={styles.chapters}>
          {phases.map((phase, index) => <div key={phase.id}>
            <h3><span aria-hidden="true">0{index + 1} / </span>{phase.name}</h3>
            {roadmapItems.filter(item => item.phase === phase.id && item.isPublic !== false).map(item =>
              <details className={styles.entry} name="career-chapter" key={item.id}>
                <summary><small>{item.period}</small>{item.title}</summary>
                <div>
                  {item.organization && <p>{item.organizationUrl ? <a href={item.organizationUrl}>{item.organization}</a> : item.organization}{item.location && ` · ${item.location}`}</p>}
                  <p>{item.description}</p>
                  {!!item.skills.length && <p className={styles.eyebrow}>{item.skills.join(" / ")}</p>}
                </div>
              </details>
            )}
          </div>)}
        </div>
      </section>

      <section id="tech" className={`${styles.section} ${styles.atlasTeaser}`} aria-labelledby="tech-title">
        <div><p className={styles.eyebrow}>Capabilities</p><h2 id="tech-title">Tool atlas</h2></div>
        <Link href="/tech-arsenal" data-route-focus="identity-teaser-atlas">Explore tools and the projects that use them <span aria-hidden="true">↗</span></Link>
      </section>

      <section id="certifications" className={styles.section} aria-labelledby="credentials-title">
        <p className={styles.eyebrow}>Archive</p><h2 id="credentials-title">Credentials</h2>
        <div className={styles.credentials}>
          {certifications.map(item => <details className={styles.entry} name="credential" key={item.id}>
            <summary><small>{item.issuer} · {item.issuedAt}</small>{item.title}</summary>
            <div className={styles.credentialBody}>
              <div><p>{item.description}</p>
                {item.certificateFile && <a href={item.certificateFile} target="_blank" rel="noreferrer">Open certificate PDF ↗</a>}
                {item.credentialUrl && <p><a href={item.credentialUrl}>Verify credential ↗</a></p>}
              </div>
              {item.certificateImage && <a href={item.certificateImage} target="_blank" rel="noreferrer"><Image alt={`View ${item.title} certificate image`} src={item.certificateImage} width={330} height={230} sizes="(max-width: 720px) 90vw, 330px" /></a>}
            </div>
          </details>)}
        </div>
      </section>

      <PersonalShelf />
      <Contact creative />
    </IdentityFrame>
  </>;
}

