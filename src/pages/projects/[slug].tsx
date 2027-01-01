import EditorialWords from "@/components/v3/EditorialWords";
import PortfolioIndex from "@/components/layout/PortfolioIndex";
import type { GetStaticPaths, GetStaticProps } from "next";
import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { loadPublishedContent } from "../../lib/content/load";
import { getProjectBySlug, projects } from "../../lib/projects";
import { fetchGithubRepoMetadata } from "../../lib/github";
import SEO from "../../components/seo/SEO";
import { trackProjectLink } from "../../lib/posthog";
import { canonicalUrl, absoluteImage, DEFAULT_OG_IMAGE } from "../../lib/site";
import CaseLink from "../../components/exhibition/CaseLink";
import ProjectMedia from "../../components/exhibition/ProjectMedia";
import { exhibitionOrder, projectHref, projectImage, statusText } from "../../components/exhibition/catalogue";
import styles from "../../styles/exhibition.module.css";

interface ProjectDetailProps {
  slug?: string;
  onBack?: () => void;
}

export default function ProjectDetail({ slug, onBack }: ProjectDetailProps) {
  const project = slug ? getProjectBySlug(slug) : undefined;
  const canFetchGithub = project?.repoVisibility === "public" && project.useGithubMetadata === true
    && Boolean(project.githubOwner && project.githubRepo);
  const { data: signal } = useQuery({
    queryKey: ["githubRepo", project?.githubOwner, project?.githubRepo],
    queryFn: () => fetchGithubRepoMetadata(project?.githubOwner || "", project?.githubRepo || ""),
    enabled: canFetchGithub,
    staleTime: 1000 * 60 * 60,
  });

  if (!project) return <main className={styles.exhibition}><h1>Project unavailable</h1>
    {onBack ? <button type="button" onClick={onBack}>Return to portfolio</button> : <Link href="/projects">Project archive</Link>}
  </main>;

  const position = projects.indexOf(project);
  const previous = projects[(position - 1 + projects.length) % projects.length];
  const next = projects[(position + 1) % projects.length];
  const source = project.repoVisibility === "public" ? signal?.repo?.url || project.githubUrl : undefined;
  const url = projectHref(project);
  const media = projectImage(project);
  const image = project.ogImage || media?.src || DEFAULT_OG_IMAGE;
  const hasMedia = Boolean(media);
  return (
    <>
      <SEO title={`${project.title} | ByteProwler`} description={project.description} image={image} imageAlt={image === media?.src ? media.alt : undefined} url={url}
        type="article" structuredData={{
          "@context": "https://schema.org", "@graph": [
            { "@type": "CreativeWork", name: project.title, description: project.description, url: canonicalUrl(url), image: absoluteImage(image) },
            { "@type": "BreadcrumbList", itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: canonicalUrl("/") },
              { "@type": "ListItem", position: 2, name: "Projects", item: canonicalUrl("/projects") },
              { "@type": "ListItem", position: 3, name: project.title, item: canonicalUrl(url) },
            ] },
          ],
        }} />
      <main className={styles.exhibition}>
        <header className={styles.routeLine}>
          <Link href="/projects" data-route-focus="back-to-archive">← Project archive</Link>
          <PortfolioIndex />
        </header>
        <article className={styles.caseFile} data-room={exhibitionOrder.indexOf(project.slug)} data-media={hasMedia}>
          <header className={styles.caseIntro}>
            <span className={styles.caseNo}>{String(position + 1).padStart(2, "0")} / {projects.length}</span>
            <div><p>{project.type} · {project.year}</p><h1 id="case-title" data-editorial="parts"><EditorialWords>{project.title}</EditorialWords></h1></div>
            <p className={styles.caseDeck}>{project.description}</p>
          </header>
          {hasMedia && <div className={styles.caseMedia}>
            <ProjectMedia key={project.slug} project={project} editorial eager sizes="(max-width: 760px) 92vw, 92vw" />
          </div>}
          <div className={styles.caseBody}>
            <div className={styles.caseStory}>
              <section aria-labelledby="overview"><h2 data-editorial="label" id="overview"><span data-line=""><span data-word="">Project overview</span></span></h2><p>{project.longDescription}</p></section>
              {project.caseStudy?.objective && <section aria-labelledby="objective"><h2 data-editorial="label" id="objective"><span data-line=""><span data-word="">Objective</span></span></h2><p>{project.caseStudy.objective}</p></section>}
              {(project.highlights.length > 0 || project.caseStudy?.approach) && <section aria-labelledby="development"><h2 data-editorial="label" id="development"><span data-line=""><span data-word="">Development approach</span></span></h2>
                {project.caseStudy?.approach && <p>{project.caseStudy.approach}</p>}
                {project.highlights.length > 0 && <ol>{project.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ol>}
              </section>}
              {project.caseStudy?.challenges?.length ? <section aria-labelledby="challenges"><h2 data-editorial="label" id="challenges"><span data-line=""><span data-word="">Challenges and solutions</span></span></h2>
                {project.caseStudy.challenges.map(({ challenge, solution }) => <div key={challenge} className={styles.version}><h3>{challenge}</h3><p>{solution}</p></div>)}
              </section> : null}
              {project.versions?.length ? <section aria-labelledby="versions"><h2 data-editorial="label" id="versions"><span data-line=""><span data-word="">Versions</span></span></h2>
                {project.versions.map((version) => <div key={version.label} className={styles.version}>
                  <p>{version.label} · {version.status}</p><h3>{version.title}</h3><p>{version.description}</p>
                  {version.liveUrl && <a href={version.liveUrl} onClick={() => trackProjectLink("live", project, version.liveUrl!)}>Open version ↗</a>}
                </div>)}
              </section> : null}
            </div>
            <aside className={styles.caseFacts} aria-label="Project details">
              <dl>
                <div><dt>Role</dt><dd>{project.role}</dd></div>
                <div><dt>Status</dt><dd>{statusText[project.status]}</dd></div>
                <div><dt>Stack</dt><dd>{project.stack.join(" / ")}</dd></div>
                {project.currentVersion && <div><dt>Current version</dt><dd>{project.currentVersion}</dd></div>}
                {signal?.repo?.language && <div><dt>Repository language</dt><dd>{signal.repo.language}</dd></div>}
              </dl>
              {project.liveUrl && <a className={styles.textLink} href={project.liveUrl} onClick={() => trackProjectLink("live", project, project.liveUrl!)}>Visit project ↗</a>}
              {source && <a className={styles.textLink} href={source} onClick={() => trackProjectLink("github", project, source)}>View repository ↗</a>}
            </aside>
          </div>
          {project.galleryMedia?.length ? <section className={styles.caseGallery} aria-label="Project gallery">
            {project.galleryMedia.map((item) => <div key={item.src}><Image src={item.src} alt={item.alt} fill sizes="(max-width: 760px) 92vw, 48vw" /></div>)}
          </section> : null}
        </article>
        <nav className={styles.caseNeighbours} aria-label="More projects">
          <CaseLink project={previous}><span>← Previous project</span>{previous.title}</CaseLink>
          <CaseLink project={next}><span>Next project →</span>{next.title}</CaseLink>
        </nav>
      </main>
    </>
  );
}

export const getStaticPaths: GetStaticPaths = () => ({
  paths: loadPublishedContent().content.projects.map(({ slug }) => ({ params: { slug } })),
  fallback: false,
});

export const getStaticProps: GetStaticProps<ProjectDetailProps> = ({ params }) => {
  const slug = typeof params?.slug === "string" ? params.slug : "";
  return getProjectBySlug(slug) ? { props: { slug } } : { notFound: true };
};
