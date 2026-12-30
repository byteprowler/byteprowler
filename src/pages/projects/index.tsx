import EditorialWords from "@/components/v3/EditorialWords";
import { Button, Feedback } from "@/components/v3/Controls";
import PortfolioIndex from "@/components/layout/PortfolioIndex";
import Link from "next/link";
import { useRouter } from "next/router";
import { useRef, useState } from "react";
import SEO from "../../components/seo/SEO";
import CaseLink from "../../components/exhibition/CaseLink";
import ProjectMedia from "../../components/exhibition/ProjectMedia";
import { projectImage, statusText } from "../../components/exhibition/catalogue";
import type { GetStaticProps } from "next";
import type { Project } from "../../lib/projects";
import type { PublishedProject } from "../../lib/content/domain";
import { loadPublishedContent } from "../../lib/content/load";
import styles from "../../styles/exhibition.module.css";
type ArchiveFilter =
  | "ALL"
  | "FEATURED"
  | "CLIENT"
  | "FREELANCE"
  | "LEARNING"
  | "FUN"
  | "LAB"
  | "FORK"
  | "FRONTEND"
  | "FULLSTACK";

const filters: ArchiveFilter[] = [
  "ALL",
  "FEATURED",
  "CLIENT",
  "FREELANCE",
  "LEARNING",
  "FUN",
  "LAB",
  "FORK",
  "FRONTEND",
  "FULLSTACK",
];

function projectMatchesFilter(project: Project, filter: ArchiveFilter) {
  const category = project.category?.toUpperCase();
  const searchable = [project.type, project.role, ...project.stack].join(" ").toUpperCase();

  if (filter === "ALL") return true;
  if (filter === "FEATURED") return project.isFeatured === true;
  if (filter === "FRONTEND") return searchable.includes("FRONTEND") || searchable.includes("REACT");
  if (filter === "FULLSTACK") {
    return ["FULLSTACK", "BACKEND", "NODE", "EXPRESS", "POSTGRES", "SUPABASE", "SQL", "API"].some((term) =>
      searchable.includes(term),
    );
  }
  return category === filter;
}


type ArchiveProps = { projects: PublishedProject[] };

export const getStaticProps: GetStaticProps<ArchiveProps> = () => ({
  props: { projects: loadPublishedContent().content.projects },
});

export default function ProjectArchivePage({ projects }: ArchiveProps) {
  const router = useRouter();
  const filter = filters.find((item) => item === router.query.filter) ?? "ALL";
  const filtered = projects.filter((project) => projectMatchesFilter(project, filter));
  const [chosen, setChosen] = useState<string>();
  const project = filtered.find(({ slug }) => slug === chosen) ?? filtered.find(projectImage) ?? filtered[0];
  const previewTitle = useRef<HTMLHeadingElement>(null);

  function preview(slug: string) {
    setChosen(slug);
    if (matchMedia("(max-width: 760px)").matches) {
      requestAnimationFrame(() => previewTitle.current?.focus());
    }
  }

  return (
    <>
      <SEO title="Project Archive | ByteProwler" description="Explore Joshua Ogo’s complete project exhibition." url="/projects" />
      <main className={styles.exhibition}>
        <header className={styles.routeLine}>
          <Link href="/#projects">← Selected work</Link>
          <PortfolioIndex />
        </header>
        <div className={styles.container}>
          <header className={styles.archiveTitle}>
            <h1 id="archive-title" data-editorial="parts"><EditorialWords>Project archive</EditorialWords></h1>
            <span>{filtered.length} / {projects.length} projects</span>
          </header>
          <div className={styles.filters} role="group" aria-label="Project archive filters">
            {filters.map((item) => (
              <Button key={item} aria-pressed={filter === item}
                onClick={() => void router.replace({
                  pathname: "/projects", query: item === "ALL" ? {} : { filter: item },
                }, undefined, { shallow: true, scroll: false })}>{item}</Button>
            ))}
          </div>
          {project ? (
            <div className={styles.indexLayout}>
              <ol className={styles.projectList} aria-label="Projects">
                {filtered.map((item) => (
                  <li key={item.slug} data-active={item.slug === project.slug}
                    onPointerEnter={event => {
                      if (event.pointerType === "mouse" && matchMedia("(hover: hover)").matches) setChosen(item.slug);
                    }}
                    onFocus={event => {
                      if (event.target.matches(":focus-visible")) setChosen(item.slug);
                    }}>
                    <span className={styles.rowNumber} aria-hidden="true">{String(projects.indexOf(item) + 1).padStart(2, "0")}</span>
                    <CaseLink project={item} className={styles.rowLink}>{item.title}</CaseLink>
                    <button type="button" className={styles.previewButton} aria-label={`Preview ${item.title}`}
                      aria-pressed={item.slug === project.slug} aria-controls="project-view"
                      onClick={() => preview(item.slug)}>Preview</button>
                  </li>
                ))}
              </ol>
              <aside className={styles.viewer} id="project-view" aria-label="Project preview">
                <div className={styles.viewerHeader}><span>{project.type}</span><span>{project.year}</span></div>
                <h2 tabIndex={-1} ref={previewTitle}>{project.title}</h2>
                {projectImage(project) ? (
                  <div key={project.slug} className={styles.viewerReveal}><ProjectMedia project={project} sizes="(max-width: 760px) 92vw, 48vw" /></div>
                ) : <p className={styles.viewerStatement}>{project.highlights[0]}</p>}
                <div className={styles.viewerDetails}>
                  <p>{project.description}</p>
                  <span>{statusText[project.status]} · {project.stack.slice(0, 4).join(" / ")}</span>
                  <CaseLink project={project} className={styles.textLink} label={`Read ${project.title} from preview`}>
                    Read case study <span aria-hidden="true">↗</span>
                  </CaseLink>
                </div>
              </aside>
            </div>
          ) : <Feedback tone="empty" className={styles.empty}>No projects match this filter.</Feedback>}
        </div>
      </main>
    </>
  );
}
