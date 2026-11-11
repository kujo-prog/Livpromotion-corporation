import type { Express } from "express";
import { PAGE_ROUTES, SITE_ORIGIN } from "../shared/site";
import { readPublicCms } from "./publicCms";
import type { MicroCMSListResponse, NewsItem } from "../shared/cms";
import { escapeHtml } from "./seo";

export type SitemapEntry = { path: string; lastmod?: string };
export function sitemapEntries(news: NewsItem[]): SitemapEntry[] {
  const fixed = PAGE_ROUTES.filter(r => r.indexable && !r.path.includes(":"))
    .map(r => ({ path: r.path }));
  const entries: SitemapEntry[] = [...fixed];
  for (const item of news) {
    if (!item.publishedAt || !/^[A-Za-z0-9_-]+$/.test(item.id)) continue;
    const updated = item.updatedAt || item.revisedAt;
    const stamp = updated && Number.isFinite(Date.parse(updated)) ? new Date(updated).toISOString() : undefined;
    entries.push({ path: "/news/" + encodeURIComponent(item.id), ...(stamp ? { lastmod: stamp } : {}) });
  }
  return entries;
}
export function buildSitemap(entries: SitemapEntry[]): string {
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries.map(e => `  <url><loc>${escapeHtml(SITE_ORIGIN + e.path)}</loc>${e.lastmod ? `<lastmod>${escapeHtml(e.lastmod)}</lastmod>` : ""}</url>`).join("\n") + '\n</urlset>\n';
}
export function registerSitemap(app: Express) {
  app.get("/sitemap.xml", async (_req, res) => {
    try {
      const news = await readPublicCms({ endpoint: "news", all: true }) as MicroCMSListResponse<NewsItem>;
      res.set("Cache-Control", "no-cache").type("application/xml").send(buildSitemap(sitemapEntries(news.contents)));
    } catch (error) {
      // Do not silently publish an incomplete sitemap during an upstream failure.
      console.error("[sitemap] Published content is temporarily unavailable");
      res.status(503).set("Retry-After", "30").type("text/plain").send("Sitemap temporarily unavailable\n");
    }
  });
}
