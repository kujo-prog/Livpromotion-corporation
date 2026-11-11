import type { HeadMeta } from "../shared/site";
import { SITE_NAME, SITE_ORIGIN } from "../shared/site";
import { serializeStructuredData } from "../shared/structured-data";
import superjson from "superjson";

export function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
export function buildHeadTags(meta: HeadMeta): string {
  const title = escapeHtml(meta.title);
  const description = escapeHtml(meta.description);
  const url = meta.canonicalPath ? SITE_ORIGIN + meta.canonicalPath : undefined;
  const image = !meta.noindex && !meta.notFound ? meta.ogImage : undefined;
  const tags = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:type" content="${meta.ogType || "website"}" />`,
    `<meta property="og:locale" content="ja_JP" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta name="twitter:card" content="${image ? "summary_large_image" : "summary"}" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="robots" content="${meta.noindex || meta.notFound ? "noindex, follow" : "index, follow"}" />`,
  ];
  if (image) tags.push(
    `<meta property="og:image" content="${escapeHtml(String(image.url))}" />`,
    `<meta property="og:image:type" content="${escapeHtml(String(image.type))}" />`,
    `<meta property="og:image:width" content="${escapeHtml(String(image.width))}" />`,
    `<meta property="og:image:height" content="${escapeHtml(String(image.height))}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(String(image.alt))}" />`,
    `<meta name="twitter:image" content="${escapeHtml(String(image.url))}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtml(String(image.alt))}" />`,
  );
  if (url) tags.push(`<link rel="canonical" href="${escapeHtml(url)}" />`, `<meta property="og:url" content="${escapeHtml(url)}" />`);
  if (meta.structuredData && !meta.noindex && !meta.notFound) {
    tags.push(`<script type="application/ld+json" id="site-structured-data">${serializeStructuredData(meta.structuredData)}</script>`);
  }
  return tags.join("\n");
}
export function composeHtml(template: string, html: string, head: HeadMeta, state: unknown): string {
  // The serialized state contains only the explicit published CMS DTO allowlist.
  // Escape script terminators and JS separators; never use dynamic string replacement values.
  const json = JSON.stringify(superjson.serialize(state)).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  return template
    .replace("</body>", () => `<script>window.__RQ_STATE__=${json};</script></body>`)
    .replace("<!--app-head-->", () => buildHeadTags(head))
    .replace("<!--app-html-->", () => html);
}

export function redirectForPath(originalUrl: string): string | undefined {
  const qi = originalUrl.indexOf("?");
  const pathname = qi < 0 ? originalUrl : originalUrl.slice(0, qi);
  const query = qi < 0 ? "" : originalUrl.slice(qi);
  if (pathname === "/index.html") return "/" + query;
  const trimmed = (pathname.replace(/\/+$/, "") || "/").replace(/^\/{2,}/, "/");
  // Normalize only known route spelling; never lowercase dynamic CMS IDs.
  const normalized = trimmed.replace(/^\/(service|services)(?=\/|$)/i, "/services");
  const staticSegments = ["recruit", "company", "csr", "governance", "faq", "contact", "cases", "privacy-policy", "security-policy", "dx-strategy", "news", "media", "interview-topics", "404"];
  const firstSegment = normalized.split("/")[1];
  const canonicalSegment = staticSegments.find(s => s.toLowerCase() === firstSegment?.toLowerCase());
  const finalPath = canonicalSegment ? normalized.replace(/^\/[^/]+/, "/" + canonicalSegment) : normalized;
  // Prevent protocol-relative open redirects and leave API/storage paths alone in caller.
  if (finalPath !== pathname) return finalPath + query;
  return undefined;
}

export function isAssetPath(pathname: string): boolean {
  return /^\/(assets|src|node_modules|@vite|@fs|@id)(\/|$)/.test(pathname) || /\.[A-Za-z0-9]{1,10}$/.test(pathname);
}
