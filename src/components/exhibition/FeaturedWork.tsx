import EditorialWords from "@/components/v3/EditorialWords";
import Link from "next/link";
import { exhibitionOrder, projectImage, statusText } from "./catalogue";
import { getProjectBySlug } from "../../lib/content/projects";
import ProjectMedia from "./ProjectMedia";
import CaseLink from "./CaseLink";
import styles from "../../styles/exhibition.module.css";

export default function FeaturedWork() {
  return (
    <section className={`${styles.exhibition} ${styles.featured}`} aria-label="Featured projects">
      {exhibitionOrder.map((slug, index) => {
        const project = getProjectBySlug(slug);
        if (!project) return null;
        return (
          <article key={slug} className={styles.feature} data-room={index} aria-labelledby={`feature-${slug}`}>
            <header className={styles.featureLabel}>
              <span className={styles.indexNumber}>{String(index + 1).padStart(2, "0")}</span>
              <span>{project.type} <span aria-hidden="true">/</span> {project.year}</span>
              <span>{statusText[project.status]}</span>
            </header>
            <div className={styles.featureCopy}>
              <h3 id={`feature-${slug}`} data-editorial="parts">
                <EditorialWords>{project.title}</EditorialWords>
              </h3>
              <p>{project.description}</p>
              <CaseLink project={project} className={styles.textLink}>Read case study <span aria-hidden="true">↗</span></CaseLink>
            </div>
            {projectImage(project)
              ? <ProjectMedia project={project} editorial />
              : <ol className={styles.featureHighlights}>{project.highlights.slice(0, 3).map((highlight) => <li key={highlight}>{highlight}</li>)}</ol>}
          </article>
        );
      })}
      <Link className={`${styles.textLink} ${styles.featureEnd}`} href="/projects" data-route-focus="exhibition-archive">
        Browse all projects <span aria-hidden="true">↗</span>
      </Link>
    </section>
  );
}
