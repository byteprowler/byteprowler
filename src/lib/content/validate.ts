import { CONTENT_SCHEMA_VERSION, type PortfolioContent } from "./domain";

type Check = (value: unknown, path: string) => void;

function isValidCssGradient(value: string): boolean {
  const trimmed = value.trim();
  const match = trimmed.match(
    /^(?:repeating-)?(?:linear|radial|conic)-gradient\((.+)\)$/i
  );
  if (!match) return false;

  // An angle can direct a linear gradient, but a radial gradient needs a shape or origin.
  if (/^(?:repeating-)?radial-gradient\(\s*[+-]?[\d.]+(?:deg|turn|rad|grad)\b/i.test(trimmed)) return false;
  // Ensure every opening "(" has a matching close ")" and never drops below 0
  let depth = 0;
  for (const char of match[1]) {
    if (char === "(") depth++;
    if (char === ")") {
      depth--;
      if (depth < 0) return false;
    }
  }
  return depth === 0;
}
const fail = (path: string, reason: string): never => { throw new Error(`Invalid public content at ${path}: ${reason}`); };
const text: Check = (v, p) => { if (typeof v !== "string" || !v.trim()) fail(p, "expected nonempty text"); };
const bool: Check = (v, p) => { if (typeof v !== "boolean") fail(p, "expected a boolean"); };
const optional = (check: Check): Check => (v, p) => { if (v !== undefined) check(v, p); };
const oneOf = (...values: unknown[]): Check => (v, p) => { if (!values.includes(v)) fail(p, "unsupported value"); };
const list = (check: Check): Check => (v, p) => {
  if (!Array.isArray(v)) return fail(p, "expected an array");
  for (let i = 0; i < v.length; i++) check(v[i], `${p}[${i}]`);
};
const shape = (fields: Record<string, Check>): Check => (v, p) => {
  if (!v || typeof v !== "object" || ![Object.prototype, null].includes(Object.getPrototypeOf(v))) return fail(p, "expected a plain object");
  const row = v as Record<string, unknown>;
  for (const key of Object.keys(row)) if (!Object.hasOwn(fields, key)) fail(`${p}.${key}`, "field is outside the public contract");
  for (const [key, check] of Object.entries(fields)) check(Object.hasOwn(row, key) ? row[key] : undefined, `${p}.${key}`);
};
const url: Check = (v, p) => {
  text(v, p);
  const parsed = URL.parse(v as string);
  if (!parsed || parsed.protocol !== "https:" || parsed.username || parsed.password) fail(p, "expected a public HTTPS URL");
};
const asset = (extensions: string): Check => (v, p) => {
  text(v, p);
  const path = v as string;
  if (!/^\/(?:[\w&@+. -]+\/)*[\w&@+. -]+$/.test(path) || path.split("/").some(part => part === ".." || part === ".")
      || !new RegExp(`\\.(?:${extensions})$`, "i").test(path)) {
    fail(p, "expected a local public asset path of the approved type");
  }
};
const imagePath = asset("png|jpe?g|webp|svg|avif|gif");
const image = shape({ src: imagePath, alt: text });
const optionalText = optional((v, p) => { if (typeof v !== "string") fail(p, "expected text"); });
const strings = list(text);
const category = oneOf("ALL_SYSTEMS", "FRONTEND_CORE", "FRAMEWORKS", "STYLING_AND_MOTION", "THREE_AND_WEBGL", "BACKEND_AND_DATA",
  "SCRIPTING", "DEVELOPMENT_TOOLS", "ALL", "CORE", "STYLING", "BACKEND", "TOOLS");
const framePaint = optional((v, p) => {
  if (typeof v !== "string") {
    fail(p, "expected a hex color or css gradient");
    return;
  }
  const trimmed = v.trim();
  const isHex = /^#(?:[0-9a-f]{3}){1,2}$/i.test(trimmed);
  if (!isHex && !isValidCssGradient(trimmed)) {
    fail(p, "expected a hex color or CSS gradient");
  }
});
const mediaLayer = optional(shape({
  fit: optional(oneOf("contain", "cover")),
  position: optional(oneOf("center", "top", "right", "bottom", "left",
    "top left", "top right", "bottom left", "bottom right")),
}));
const project = shape({
  id: text, slug: (v, p) => { if (typeof v !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(v)) fail(p, "invalid route slug"); },
  title: text, description: text, longDescription: text, stack: strings, technologyIds: strings,
  type: text, role: text, year: text, status: oneOf("COMPLETE", "PROTOTYPE", "ACTIVE_DEV", "IN_DEVELOPMENT", "ARCHIVED", "PAUSED_PROTOTYPE" ),
  image: optional(image), coverImage: optional(image), galleryMedia: optional(list(image)), ogImage: optional(imagePath),
  githubUrl: optional(url), liveUrl: optional(url), repoVisibility: optional(oneOf("public", "private", "unavailable")),
  category: optional(oneOf("featured", "client", "freelance", "learning", "fun", "lab", "fork")),
  isFeatured: optional(bool), showOnHome: optional(bool), highlights: strings, currentVersion: optionalText,
  versions: optional(list(shape({ label: text, title: text, description: text, liveUrl: optional(url), host: optionalText, status: text }))),
  caseStudy: optional(shape({ objective: optionalText, approach: optionalText,
    challenges: optional(list(shape({ challenge: text, solution: text }))) })),
  mediaFit: optional(shape({
    poster: mediaLayer,
    video: mediaLayer,
    aspectRatio: optional((v, p) => {
      if (typeof v !== "number" || !Number.isFinite(v) || v <= 0) fail(p, "expected a positive finite frame ratio");
    }),
    background: framePaint,
    videoBackground: framePaint,
  })),
  previewVideo: optional(shape({
    sources: list(shape({ src: asset("webm|mp4"), type: oneOf("video/webm", "video/mp4") })),
    poster: optional(image), loop: optional(bool),
    captions: optional(list(shape({ src: asset("vtt"), lang: (v, p) => {
      text(v, p);
      try { Intl.getCanonicalLocales(v as string); } catch { fail(p, "invalid language tag"); }
    }, label: text }))),
  })),
});

const contract = shape({
  schemaVersion: oneOf(CONTENT_SCHEMA_VERSION), projects: list(project), exhibition: strings,
  profile: shape({ brandName: text, realName: text, role: text, shortBio: text, detailedBio: text,
    resumeUrl: asset("pdf"), avatarImage: imagePath }),
  links: shape({ email: (v, p) => {
    if (typeof v !== "string" || !/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(v)) fail(p, "invalid public contact address");
  }, githubUrl: url, linkedinUrl: url }),
  journey: list(shape({ id: text, phase: oneOf("Previous Logs", "Current Runtime", "Next Protocol"), title: text,
    period: text, status: oneOf("COMPLETED", "ACTIVE", "QUEUED", "UPGRADING"), description: text, skills: strings,
    type: oneOf("learning", "work", "apprenticeship", "internship", "freelance", "project", "growth"),
    startDate: optionalText, endDate: optionalText, organization: optionalText, organizationUrl: optional(url),
    role: optionalText, location: optionalText, showUptime: optional(bool), showDuration: optional(bool) })),
  credentials: list(shape({ id: text, title: text, issuer: text, issuedAt: text, category: text,
    status: oneOf("VERIFIED", "COMPLETED", "PENDING"), skills: strings, credentialUrl: optional(url),
    certificateFile: optional(asset("pdf")), certificateImage: optional(imagePath), description: optionalText })),
  resumes: list(shape({ id: text, label: text, roleTags: strings, focusAreas: strings, bestFor: text,
    description: text, status: oneOf("READY", "DRAFT", "ARCHIVED"), file: optional(asset("pdf")) })),
  technologies: list(shape({ id: text, name: text, category, status: oneOf("CORE", "ACTIVE", "LEARNING"),
    level: optionalText, description: optionalText, icon: optionalText, nodeId: optionalText,
    highlights: optional(strings), documentationUrl: optional(url) })),
  technologyCategories: list(shape({ id: category, label: text })),
  experiments: list(shape({ slug: oneOf("artefact", "type-gravity", "material-studies"), name: text, description: text, medium: text })),
});

function unique(values: readonly string[], path: string) {
  const keys = new Set<string>();
  for (const value of values) {
    const key = value.toLowerCase();
    if (keys.has(key)) fail(path, `duplicate identifier ${value}`);
    keys.add(key);
  }
}

export function validateContent(value: unknown): { content: PortfolioContent; warnings: string[] } {
  contract(value, "content");
  const content = value as PortfolioContent;
  const warnings: string[] = [];
  for (const group of ["projects", "journey", "credentials", "resumes", "technologies", "technologyCategories"] as const) {
    unique(content[group].map(entry => entry.id), group);
  }
  unique(content.projects.map(entry => entry.slug), "projects.slug");
  unique(content.experiments.map(entry => entry.slug), "experiments.slug");
  unique(content.exhibition, "exhibition");
  const projects = new Set(content.projects.map(entry => entry.id));
  const technologies = new Set(content.technologies.map(entry => entry.id));
  const categories = new Set<string>(content.technologyCategories.map(entry => entry.id));
  for (const id of content.exhibition) if (!projects.has(id)) fail("exhibition", `unknown project ${id}`);
  for (const tool of content.technologies) if (!categories.has(tool.category)) fail("technologies.category", tool.category);
  for (const entry of content.projects) {
    const path = `projects.${entry.id}`;
    unique(entry.technologyIds, `${path}.technologyIds`);
    for (const id of entry.technologyIds) if (!technologies.has(id)) fail(path, `unknown technology ${id}`);
    if (entry.repoVisibility === "private" && entry.githubUrl) fail(path, "private repository link");
    if (entry.previewVideo && (!entry.previewVideo.sources.length || entry.previewVideo.sources.some(source =>
      !source.src.toLowerCase().endsWith(`.${source.type.split("/")[1]}`)))) fail(path, "video sources do not match their declared format");
  }
  for (const resume of content.resumes) {
    if (resume.file && resume.status !== "READY") fail(`resumes.${resume.id}`, "unavailable resume has a public file");
    if (!resume.file && resume.status === "READY") warnings.push(`Resume ${resume.id} is marked READY in source but has no approved public file.`);
  }
  const knownNames = new Set(content.technologies.map(tool => tool.name.toLowerCase().replace(/\s+/g, "")));
  const unmapped = [...new Set(content.projects.flatMap(entry => entry.stack))]
    .filter(name => !knownNames.has(name.toLowerCase().replace(/\s+/g, "")));
  if (unmapped.length) warnings.push(`Unmapped stack labels retained: ${unmapped.join(", ")}`);
  return { content: JSON.parse(JSON.stringify(content)) as PortfolioContent, warnings };
}
