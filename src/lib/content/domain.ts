import type { Project } from "./projects";
import type { ProfileContent } from "./profile";
import type { RoadmapItem } from "./roadmap";
import type { Certification } from "./certifications";
import type { ResumeProfile } from "./resumeProfiles";
import type { TechCategory, TechItem } from "./techStack";
import type { Experiment } from "../lab";

export const CONTENT_SCHEMA_VERSION = 1;

export type PublishedProject = Omit<Project, "githubOwner" | "githubRepo" | "useGithubMetadata" | "preferGithubDescription"> & {
  id: string;
  technologyIds: string[];
};

export interface PortfolioContent {
  schemaVersion: typeof CONTENT_SCHEMA_VERSION;
  projects: PublishedProject[];
  exhibition: string[];
  profile: Pick<ProfileContent, "brandName" | "realName" | "role" | "shortBio" | "detailedBio" | "resumeUrl" | "avatarImage">;
  links: { email: string; githubUrl: string; linkedinUrl: string };
  journey: Omit<RoadmapItem, "isPublic">[];
  credentials: Certification[];
  resumes: (Omit<ResumeProfile, "file"> & { file?: string })[];
  technologies: (TechItem & { id: string })[];
  technologyCategories: TechCategory[];
  experiments: (Omit<Experiment, "name" | "description" | "medium"> & { name: string; description: string; medium: string })[];
}

export type ContentProvider = () => unknown;
