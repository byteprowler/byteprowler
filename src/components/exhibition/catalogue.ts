import type { Project } from "../../lib/content/projects";

export const exhibitionOrder = ["de-clothing", "quickgas-admin-portal", "jlpowertools", "byteprowler-portfolio", "ignis"];
export const statusText = { COMPLETE: "Complete", PROTOTYPE: "Prototype", ACTIVE_DEV: "In development" };

export function mediaName(project: Project) {
  return `exhibit-${project.slug.toLowerCase()}`;
}

export function projectImage(project: Project) {
  return project.previewVideo?.poster ?? project.coverImage ?? project.image;
}

export function projectHref(project: Project) {
  return `/projects/${encodeURIComponent(project.slug)}`;
}
