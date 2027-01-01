import { exhibitionOrder } from "../../components/exhibition/catalogue";
import { experiments } from "../lab";
import { certifications } from "./certifications";
import { CONTENT_SCHEMA_VERSION, type PortfolioContent } from "./domain";
import { profile } from "./profile";
import { projects } from "./projects";
import { resumeProfiles } from "./resumeProfiles";
import { roadmapItems } from "./roadmap";
import { siteSettings } from "./siteSettings";
import { techCategories, techStack } from "./techStack";

const toolKey = (name: string) => name.toLowerCase().replace(/\s+/g, "");

export function localContent(): PortfolioContent {
  const technologies = techStack.map(tool => ({ ...tool, id: tool.nodeId || toolKey(tool.name) }));
  const byName = new Map(technologies.map(tool => [toolKey(tool.name), tool.id]));
  const { brandName, realName, role, shortBio, detailedBio, resumeUrl, avatarImage } = profile;
  const { email, githubUrl, linkedinUrl } = siteSettings;
  return {
    schemaVersion: CONTENT_SCHEMA_VERSION,
    projects: projects.map(project => {
      const {
        slug, title, description, longDescription, stack, type, status, role, year, image, previewVideo, mediaFit,
        galleryMedia, caseStudy, coverImage, ogImage, githubUrl, liveUrl, repoVisibility, category,
        isFeatured, showOnHome, highlights, currentVersion, versions,
      } = project;
      return {
        id: slug, slug, title, description, longDescription, stack, type, status, role, year, image, previewVideo, mediaFit,
        galleryMedia, caseStudy, coverImage, ogImage, githubUrl: repoVisibility === "private" ? undefined : githubUrl,
        liveUrl, repoVisibility, category, isFeatured, showOnHome, highlights, currentVersion, versions,
        technologyIds: [...new Set(stack.flatMap(name => byName.get(toolKey(name)) ?? []))],
      };
    }),
    exhibition: [...exhibitionOrder],
    profile: { brandName, realName, role, shortBio, detailedBio, resumeUrl, avatarImage },
    links: { email, githubUrl, linkedinUrl },
    journey: roadmapItems.filter(item => item.isPublic !== false).map(item => {
      const { id, phase, title, period, status, description, skills, type, startDate, endDate,
        organization, organizationUrl, role, location, showUptime, showDuration } = item;
      return { id, phase, title, period, status, description, skills, type, startDate, endDate,
        organization, organizationUrl: organizationUrl || undefined, role, location, showUptime, showDuration };
    }),
    credentials: certifications,
    resumes: resumeProfiles.map(({ file, ...resume }) => ({
      ...resume, file: resume.status === "READY" && file === resumeUrl ? file : undefined,
    })),
    technologies,
    technologyCategories: techCategories,
    experiments: [...experiments],
  };
}
