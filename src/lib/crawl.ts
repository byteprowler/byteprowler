import { projects } from "./projects";
import { canonicalUrl } from "./site";
import { experiments } from "./lab";

export function buildPublicRoutes(projectRows = projects as readonly { slug: string }[], labRows = experiments as readonly { slug: string }[]) {
  return ["/", "/projects", "/portfolio", "/tech-arsenal", "/privacy", "/lab",
    ...labRows.map(item => `/lab/${item.slug}`), ...projectRows.map(item => `/projects/${item.slug}`)];
}
export const publicRoutes = buildPublicRoutes();
export function sitemapXml(routes: readonly string[] = publicRoutes) {
  const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map(path => `<url><loc>${escape(canonicalUrl(path))}</loc></url>`).join("")}</urlset>`;
}
export function robotsText() { return `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${canonicalUrl("/sitemap.xml")}\n`; }
