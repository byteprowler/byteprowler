import { describe, expect, it } from "vitest";
import { loadPublishedContent } from "@/lib/content/load";
import { localContent } from "@/lib/content/local";
import { parseSnapshot, serializeSnapshot, type ContentSnapshot } from "@/lib/content/snapshot";
import { projects } from "@/lib/content/projects";
import { certifications } from "@/lib/content/certifications";
import { profile } from "@/lib/content/profile";
import { techStack } from "@/lib/content/techStack";
import { buildPublicRoutes, publicRoutes } from "@/lib/crawl";

describe("published content foundation", () => {
  it("preserves the route, archive and exhibition baselines", () => {
    const { content } = loadPublishedContent();
    expect(content.projects.map(p => p.slug)).toEqual([
      "prowlerpos", "email-template", "ignis", "prowlx", "the-maybe-files", "byteprowler-portfolio", "giveroll",
      "quickgas-admin-portal", "A-slime-s-guide-to-Elysium", "mentorled-landing", "mentorled-admin",
      "mentorled-multi-step-form", "mentorled-product-showcase", "de-clothing", "jlpowertools",
    ]);
    expect(content.exhibition).toEqual(["de-clothing", "quickgas-admin-portal", "jlpowertools", "byteprowler-portfolio", "ignis"]);
    expect(content.projects.map(p => ({ title: p.title, overview: p.longDescription, details: p.caseStudy, featured: p.isFeatured, stack: p.stack }))).toEqual(
      projects.map(p => ({ title: p.title, overview: p.longDescription, details: p.caseStudy, featured: p.isFeatured, stack: p.stack })),
    );
    expect(buildPublicRoutes(content.projects, content.experiments)).toEqual(publicRoutes);
    expect(content.projects.find(p => p.slug === "ignis")?.mediaFit?.poster?.fit).toBe("contain");
    expect(content.projects.find(p => p.slug === "ignis")?.previewVideo?.sources[0].src).toBe("/projects/ignis/preview.webm");
  });

  it("preserves public profile, technology usage, credentials and available resume", () => {
    const { content } = loadPublishedContent();
    expect(content.profile.detailedBio).toBe(profile.detailedBio);
    expect(content.credentials).toEqual(certifications);
    expect(content.resumes.flatMap(r => r.file ?? [])).toEqual([profile.resumeUrl]);
    const key = (name: string) => name.toLowerCase().replace(/\s+/g, "");
    for (const tool of techStack) {
      expect(content.projects.filter(p => p.technologyIds.includes(tool.nodeId || key(tool.name))).map(p => p.slug)).toEqual(
        projects.filter(p => p.stack.some(name => key(name) === key(tool.name))).map(p => p.slug),
      );
    }
  });

  it("rejects private and operational fields from provider data", () => {
    const { content } = loadPublishedContent();
    expect(content.projects.every(p => !("githubOwner" in p) && !("githubRepo" in p))).toBe(true);
    expect(content.journey.every(item => !("isPublic" in item))).toBe(true);
    expect(() => loadPublishedContent(() => ({ ...localContent(), analytics: "fixture" }))).toThrow("outside the public contract");
    expect(() => loadPublishedContent(() => {
      const data = localContent();
      Object.assign(data.journey[0], { isPublic: false });
      return data;
    })).toThrow("outside the public contract");
  });

  it.each([
    ["duplicate ID", (data: ReturnType<typeof localContent>) => { data.projects[1].id = data.projects[0].id; }],
    ["duplicate slug", (data: ReturnType<typeof localContent>) => { data.projects[1].slug = data.projects[0].slug; }],
    ["case-insensitive slug", (data: ReturnType<typeof localContent>) => { data.projects[1].slug = data.projects[0].slug.toUpperCase(); }],
    ["missing project", (data: ReturnType<typeof localContent>) => { data.exhibition.push("missing"); }],
    ["missing tool", (data: ReturnType<typeof localContent>) => { data.projects[0].technologyIds.push("missing"); }],
    ["bad URL", (data: ReturnType<typeof localContent>) => { data.projects[0].liveUrl = "javascript:alert(1)"; }],
    ["bad status", (data: ReturnType<typeof localContent>) => { Object.assign(data.projects[0], { status: "DRAFT" }); }],
    ["invalid media fit", (data: ReturnType<typeof localContent>) => { data.projects[0].mediaFit = { aspectRatio: 0 }; }],
    ["angle in a radial gradient", (data: ReturnType<typeof localContent>) => { data.projects[0].mediaFit = { background: "radial-gradient(135deg, #fff, #000)" }; }],
    ["bad asset", (data: ReturnType<typeof localContent>) => { data.profile.resumeUrl = "/../private.pdf"; }],
    ["bad version", (data: ReturnType<typeof localContent>) => { Object.assign(data, { schemaVersion: 99 }); }],
  ] as const)("rejects %s", (_, corrupt) => {
    expect(() => loadPublishedContent(() => {
      const data = localContent();
      corrupt(data);
      return data;
    })).toThrow("Invalid public content");
  });

  it("accepts empty collections and wraps provider exceptions", () => {
    const result = loadPublishedContent(() => ({ ...localContent(), projects: [], exhibition: [], credentials: [] }));
    expect(result.content.projects).toEqual([]);
    expect(() => loadPublishedContent(() => { throw new Error("fixture failure"); })).toThrow("provider failed");
  });

  it("serializes a synthetic snapshot deterministically and validates it on read", () => {
    const snapshot: ContentSnapshot = {
      snapshotVersion: 1, generation: "v99", revision: "fixture", createdAt: "2026-01-01T00:00:00.000Z",
      assets: [], content: loadPublishedContent().content,
    };
    const json = serializeSnapshot(snapshot);
    expect(parseSnapshot(json)).toMatchObject(snapshot);
    expect(serializeSnapshot(parseSnapshot(json))).toBe(json);
    expect(() => parseSnapshot(json.replace('"snapshotVersion": 1', '"snapshotVersion": 9'))).toThrow("header");
    expect(() => parseSnapshot(JSON.stringify({ ...snapshot, assets: [{ path: "/private.zip", bytes: 2 }] }))).toThrow("manifest");
    snapshot.content.exhibition.push("missing");
    expect(() => serializeSnapshot(snapshot)).toThrow("unknown project");
  });
});
