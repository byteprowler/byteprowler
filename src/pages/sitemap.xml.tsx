import type { GetServerSideProps } from "next";
import { loadPublishedContent } from "../lib/content/load";
import { buildPublicRoutes, sitemapXml } from "../lib/crawl";
export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600");
  const { content } = loadPublishedContent();
  res.end(sitemapXml(buildPublicRoutes(content.projects, content.experiments)));
  return { props: {} };
};
export default function Sitemap() { return null; }
