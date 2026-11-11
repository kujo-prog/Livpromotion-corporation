import { SITE_NAME, SITE_ORIGIN, matchPageRoute, type HeadMeta } from "./site";
import type { NewsItem } from "./cms";
import { faqs } from "./faq-content";
import { services, pricing } from "./service-content";

export const ORGANIZATION_ID = `${SITE_ORIGIN}/#organization`;
export const WEBSITE_ID = `${SITE_ORIGIN}/#website`;
export type JsonLdNode = { "@type": string; "@id": string; [key: string]: unknown };
export type JsonLdGraph = { "@context": "https://schema.org"; "@graph": JsonLdNode[] };
const ref = (id: string) => ({ "@id": id });

// Existing Organization facts, checked against the Company page. No inferred
// social profiles, qualifications, phone/email, reviews, or additional people.
const organization: JsonLdNode = {
  "@type": "Organization", "@id": ORGANIZATION_ID,
  name: SITE_NAME, alternateName: "Liv Promotion Co., Ltd.", url: SITE_ORIGIN,
  logo: `${SITE_ORIGIN}/manus-storage/logo_65a155b4.png`,
  description: "セールスプロモーション・Web制作・人材育成の3つの軸で、企業の売上と集客を支援します。",
  address: {
    "@type": "PostalAddress", streetAddress: "大手町一丁目7番21号 THE CUBE OTEMACHI 302号室",
    addressLocality: "広島市中区", addressRegion: "広島県", postalCode: "730-0051", addressCountry: "JP",
  },
  contactPoint: { "@type": "ContactPoint", contactType: "customer service", availableLanguage: "Japanese", url: `${SITE_ORIGIN}/contact` },
  areaServed: "JP", foundingDate: "2020-04-01",
};
const website: JsonLdNode = {
  "@type": "WebSite", "@id": WEBSITE_ID, url: `${SITE_ORIGIN}/`, name: SITE_NAME,
  inLanguage: "ja", publisher: ref(ORGANIZATION_ID),
};

/** Date-only ISO value from the exact field/timezone used by NewsDetail's UI.
 * Never substitute the CMS createdAt date or manufacture a publication time. */
export function displayedNewsDate(value?: string): string | undefined {
  if (!value) return;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return;
  const parts = new Intl.DateTimeFormat("en", { timeZone: "Asia/Tokyo", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const part = (type: string) => parts.find(p => p.type === type)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}
function actualModifiedDate(article: NewsItem): string | undefined {
  // Use only the confirmed CMS updatedAt field, never creation/revision/build time.
  const value = article.updatedAt;
  if (!value || !/^\d{4}-\d{2}-\d{2}T/.test(value)) return;
  const date = new Date(value);
  if (Number.isFinite(date.getTime())) return date.toISOString();
}
export function articleImageUrls(body: string, pageUrl = `${SITE_ORIGIN}/`): string[] {
  // Only image src values actually present in the already-sanitized article.
  const urls: string[] = [];
  for (const match of Array.from(body.matchAll(/<img\b[^>]*\ssrc\s*=\s*(?:"([^"]*)"|'([^']*)')/gi))) {
    const source = (match[1] || match[2] || "").replace(/&amp;/g, "&").trim();
    if (!source) continue;
    try {
      const url = new URL(source, pageUrl);
      if (url.protocol === "https:" || url.protocol === "http:") urls.push(url.href);
    } catch { /* Invalid values are omitted, never replaced with a stock/logo image. */ }
  }
  return Array.from(new Set(urls));
}

function serviceNodes(pageUrl: string): JsonLdNode[] {
  const ids = ["sales-promotion", "web-production", "hr-development"];
  const offerIds = ["website", "landing-page", "sales-promotion", "hr-development"];
  // The original pricing table row order is preserved. Map its four rows to
  // the actual three business services, without inventing a fourth business.
  const offeredService = [1, 1, 0, 2];
  const offers: JsonLdNode[] = pricing.map((row, index) => ({
    "@type": "Offer", "@id": `${pageUrl}#offer-${offerIds[index]}`,
    name: row.service, url: pageUrl,
    description: `税抜き。初期費用${row.initial}、月額費用${row.monthly}。${row.note}。詳細はお問い合わせください。`,
    itemOffered: ref(`${pageUrl}#${ids[offeredService[index]]}`),
  }));
  const businesses: JsonLdNode[] = services.map((service, index) => ({
    "@type": "Service", "@id": `${pageUrl}#${ids[index]}`,
    name: service.title, serviceType: service.title.replace(/^売れる/, ""),
    description: service.desc, url: pageUrl, provider: ref(ORGANIZATION_ID),
    offers: offers.filter((_, offerIndex) => offeredService[offerIndex] === index).map(offer => ref(offer["@id"])),
  }));
  return [...businesses, ...offers];
}

/** Only canonical, indexable public pages get new graph data. Each page has
 * one Organization/WebSite definition, one page node, and its own relevant nodes. */
export function buildStructuredData(path: string, meta: HeadMeta, article?: NewsItem | null): JsonLdGraph | undefined {
  const matched = matchPageRoute(path);
  if (!matched?.route.indexable || meta.noindex || meta.notFound || !meta.canonicalPath) return;
  if (matched.route.key === "newsDetail" && !article) return;
  const pageUrl = SITE_ORIGIN + meta.canonicalPath;
  const pageId = `${pageUrl}#webpage`;
  const pageName = matched.route.key === "newsDetail" && article ? article.title : matched.route.label;
  const page: JsonLdNode = {
    "@type": matched.route.key === "faq" ? "FAQPage" : ["news", "cases"].includes(matched.route.key) ? "CollectionPage" : "WebPage",
    "@id": pageId, url: pageUrl, name: pageName, inLanguage: "ja", isPartOf: ref(WEBSITE_ID), publisher: ref(ORGANIZATION_ID),
  };
  const graph: JsonLdNode[] = [organization, website, page];
  if (matched.route.key !== "home") {
    const trail = [{ name: "TOP", item: `${SITE_ORIGIN}/` }];
    if (matched.route.key === "newsDetail") trail.push({ name: "お知らせ", item: `${SITE_ORIGIN}/news` });
    trail.push({ name: pageName, item: pageUrl });
    const breadcrumbId = `${pageUrl}#breadcrumb`;
    graph.push({ "@type": "BreadcrumbList", "@id": breadcrumbId, itemListElement: trail.map((entry, index) => ({ "@type": "ListItem", position: index + 1, ...entry })) });
    page.breadcrumb = ref(breadcrumbId);
  }
  if (matched.route.key === "services") {
    const nodes = serviceNodes(pageUrl);
    graph.push(...nodes);
    page.mainEntity = nodes.filter(node => node["@type"] === "Service").map(node => ref(node["@id"]));
  }
  if (matched.route.key === "faq") {
    page.mainEntity = faqs.flatMap(section => section.items.map(item => ({
      "@type": "Question", name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })));
  }
  if (matched.route.key === "newsDetail" && article) {
    const published = displayedNewsDate(article.publishedAt);
    const modified = actualModifiedDate(article);
    const images = articleImageUrls(article.body, pageUrl);
    const articleNode: JsonLdNode = {
      "@type": "Article", "@id": `${pageUrl}#article`, url: pageUrl,
      headline: article.title, mainEntityOfPage: ref(pageId), publisher: ref(ORGANIZATION_ID),
      ...(published ? { datePublished: published } : {}),
      ...(modified ? { dateModified: modified } : {}),
      ...(images.length ? { image: images } : {}),
    };
    // No visible author field exists. Publisher must not be reused as author.
    graph.push(articleNode);
    page.mainEntity = ref(articleNode["@id"]);
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

/** Protect the HTML script boundary after JSON.stringify, including CMS/FAQ
 * text containing </script>, dollar replacement patterns, or JS separators. */
export function serializeStructuredData(graph: JsonLdGraph): string {
  return JSON.stringify(graph).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}
