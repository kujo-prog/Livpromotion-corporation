import { describe, expect, it } from "vitest";
import { PAGE_ROUTES, matchPageRoute, metaForPath } from "../shared/site";
import { buildHeadTags, composeHtml, redirectForPath, isAssetPath } from "./seo";
import { buildSitemap, sitemapEntries } from "./sitemap";
import type { NewsItem } from "../shared/cms";

describe("SSR routing and initial metadata", () => {
  it("covers each declared fixed public page with self canonical and distinct title", () => {
    const pages = PAGE_ROUTES.filter(r => r.indexable && !r.path.includes(":"));
    const titles = pages.map(r => metaForPath(r.path).title);
    expect(new Set(titles).size).toBe(pages.length);
    for (const page of pages) {
      const meta = metaForPath(page.path);
      expect(meta.canonicalPath).toBe(page.path);
      expect(meta.description.length).toBeGreaterThan(15);
      expect(meta.notFound).not.toBeTruthy();
    }
  });
  it("keeps media/topic direct routes non-indexable without declaring them public", () => {
    expect(metaForPath("/media").noindex).toBe(true);
    expect(metaForPath("/interview-topics/known").noindex).toBe(true);
    expect(matchPageRoute("/news/known")?.route.indexable).toBe(true);
  });
  it("unknown pages and genuine missing CMS records are 404/noindex", () => {
    expect(metaForPath("/aio-check-nonexistent").notFound).toBe(true);
    expect(metaForPath("/news/missing", null, true).notFound).toBe(true);
    expect(metaForPath("/news/missing", null, true).canonicalPath).toBeUndefined();
  });
  it("uses published article title and body prose, not root canonical", () => {
    const meta = metaForPath("/news/test", { title: "公開記事", body: "<p>本文の説明です。</p>" });
    expect(meta.title).toContain("公開記事");
    expect(meta.description).toBe("本文の説明です。");
    expect(meta.canonicalPath).toBe("/news/test");
    expect(meta.ogType).toBe("article");
  });
  it("escapes all head values and serializes script terminators safely", () => {
    const template = '<html><head><!--app-head--></head><body><div id="root"><!--app-html--></div></body></html>';
    const head = { title: '</title><script>alert("x")</script>', description: '$& "><script>x</script>', canonicalPath: "/news/test" };
    const html = composeHtml(template, '<main>$$50 $&amp;</main>', head, { data: '</script><script>malicious</script>', token: "$`" });
    expect(html).toContain('<main>$$50 $&amp;</main>');
    expect(html).toContain('&lt;/title&gt;');
    expect(html).not.toContain('</script><script>malicious');
    expect(html).toContain('\\u003c/script>');
    expect((buildHeadTags(head).match(/<title>/g) || []).length).toBe(1);
  });
});
describe("legacy redirects and nonpage handling", () => {
  it("301 targets retain query strings and normalize known static spelling", () => {
    expect(redirectForPath("/service?utm=x?y")).toBe("/services?utm=x?y");
    expect(redirectForPath("/services/")).toBe("/services");
    expect(redirectForPath("/NEWS/Mixed_ID?x=y")).toBe("/news/Mixed_ID?x=y");
    expect(redirectForPath("//evil.example/")).toBe("/evil.example");
    expect(redirectForPath("/index.html")).toBe("/");
    expect(redirectForPath("/services")).toBeUndefined();
  });
  it("missing assets and llms.txt never become HTML pages", () => {
    for (const p of ["/assets/missing.js", "/src/missing.tsx", "/llms.txt", "/ogp.png"]) expect(isAssetPath(p)).toBe(true);
    expect(isAssetPath("/services")).toBe(false);
  });
});
describe("sitemap only represents actual public pages", () => {
  it("uses CMS update timestamps only and excludes unpublished or hidden routes", () => {
    const published = { id: "published", title: "記事", category: "お知らせ", body: "本文", createdAt: "", publishedAt: "2026-01-01T00:00:00Z", updatedAt: "2026-02-01T12:00:00Z", revisedAt: "" };
    const noUpdate = { ...published, id: "no-date", updatedAt: "" };
    const draft = { ...published, id: "draft", publishedAt: "" };
    const entries = sitemapEntries([published, noUpdate, draft] as NewsItem[]);
    expect(entries.find(e => e.path === "/news/published")?.lastmod).toBe("2026-02-01T12:00:00.000Z");
    expect(entries.find(e => e.path === "/news/no-date")?.lastmod).toBeUndefined();
    expect(entries.find(e => e.path === "/news/draft")).toBeUndefined();
    expect(entries.some(e => e.path.startsWith("/media") || e.path.startsWith("/interview-topics") || e.path.startsWith("/api"))).toBe(false);
    expect(entries.some(e => e.path === "/service")).toBe(false);
    const xml = buildSitemap(entries);
    expect(xml).toContain("https://livpromotion.com/services");
    expect(xml).not.toContain("<priority>");
  });
});
