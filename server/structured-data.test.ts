import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { NewsItem } from "../shared/cms";
import { faqs } from "../shared/faq-content";
import { pricing, services } from "../shared/service-content";
import {
  metaForPath,
  PAGE_ROUTES,
  SITE_NAME,
  SITE_ORIGIN,
  type HeadMeta,
} from "../shared/site";
import {
  articleImageUrls,
  buildStructuredData,
  displayedNewsDate,
  ORGANIZATION_ID,
  serializeStructuredData,
  WEBSITE_ID,
  type JsonLdGraph,
  type JsonLdNode,
} from "../shared/structured-data";
import { buildHeadTags, composeHtml } from "./seo";

// All fixtures are local public DTOs. These tests never read the CMS or issue requests.
const fixedPages = PAGE_ROUTES.filter(
  route => route.indexable && !route.path.includes(":")
);
const lowerPages = fixedPages.filter(route => route.path !== "/");
const pageTypes = ["WebPage", "CollectionPage", "FAQPage"];
const originalOrganization = {
  "@type": "Organization",
  name: "リブプロモーション株式会社",
  alternateName: "Liv Promotion Co., Ltd.",
  url: "https://livpromotion.com",
  logo: "https://livpromotion.com/manus-storage/logo_65a155b4.png",
  description:
    "セールスプロモーション・Web制作・人材育成の3つの軸で、企業の売上と集客を支援します。",
  address: {
    "@type": "PostalAddress",
    streetAddress: "大手町一丁目7番21号 THE CUBE OTEMACHI 302号室",
    addressLocality: "広島市中区",
    addressRegion: "広島県",
    postalCode: "730-0051",
    addressCountry: "JP",
  },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    availableLanguage: "Japanese",
    url: "https://livpromotion.com/contact",
  },
  areaServed: "JP",
  foundingDate: "2020-04-01",
};

function news(overrides: Partial<NewsItem> = {}): NewsItem {
  return {
    id: "published_ID-1",
    title: "公開済みの記事名",
    category: "お知らせ",
    body: "<p>公開済みの本文です。</p>",
    createdAt: "2020-01-01T00:00:00Z",
    publishedAt: "2026-01-31T16:30:00Z",
    updatedAt: "2026-02-02T09:10:11+09:00",
    revisedAt: "",
    ...overrides,
  };
}

function requiredGraph(
  path: string,
  article?: NewsItem,
  meta: HeadMeta = metaForPath(path, article)
): JsonLdGraph {
  const graph = buildStructuredData(path, meta, article);
  expect(graph).toBeDefined();
  if (!graph) throw new Error(`Expected a public graph for ${path}`);
  return graph;
}

function nodesOfType(graph: JsonLdGraph, type: string): JsonLdNode[] {
  return graph["@graph"].filter(node => node["@type"] === type);
}

function onlyNode(graph: JsonLdGraph, type: string): JsonLdNode {
  const nodes = nodesOfType(graph, type);
  expect(nodes).toHaveLength(1);
  return nodes[0]!;
}

function pageNode(graph: JsonLdGraph): JsonLdNode {
  const pages = graph["@graph"].filter(node =>
    pageTypes.includes(node["@type"])
  );
  expect(pages).toHaveLength(1);
  return pages[0]!;
}

function articleNode(article: NewsItem): JsonLdNode {
  return onlyNode(requiredGraph(`/news/${article.id}`, article), "Article");
}

function expectNoKeys(value: unknown, forbidden: readonly string[]): void {
  if (!value || typeof value !== "object") return;
  if (Array.isArray(value)) {
    for (const child of value) expectNoKeys(child, forbidden);
    return;
  }
  for (const [key, child] of Object.entries(value)) {
    expect(forbidden, `Unexpected inferred property: ${key}`).not.toContain(
      key
    );
    expectNoKeys(child, forbidden);
  }
}

function jsonLdScripts(html: string): string[] {
  return Array.from(
    html.matchAll(
      /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script\s*>/gi
    ),
    match => match[1]!
  );
}

const hostileText =
  '<script>alert("x")</script></script><script>evil</script> $& $$ $` $\' < > & " \\ \u2028 \u2029 日本語\n改行';

describe("structured data: all fixed public routes", () => {
  it("explicitly covers the 13 fixed public routes, including 12 lower pages", () => {
    expect(fixedPages).toHaveLength(13);
    expect(lowerPages).toHaveLength(12);
    expect(fixedPages.map(route => route.path)).toEqual([
      "/",
      "/services",
      "/recruit",
      "/company",
      "/csr",
      "/governance",
      "/faq",
      "/contact",
      "/cases",
      "/privacy-policy",
      "/security-policy",
      "/dx-strategy",
      "/news",
    ]);
  });

  it.each(fixedPages)(
    "emits the correct page subtype and canonical metadata for $path",
    route => {
      const meta = metaForPath(route.path);
      const graph = requiredGraph(route.path, undefined, meta);
      const expectedType =
        route.key === "faq"
          ? "FAQPage"
          : ["news", "cases"].includes(route.key)
            ? "CollectionPage"
            : "WebPage";
      expect(graph["@context"]).toBe("https://schema.org");
      expect(pageNode(graph)).toMatchObject({
        "@type": expectedType,
        "@id": `${SITE_ORIGIN}${meta.canonicalPath}#webpage`,
        url: `${SITE_ORIGIN}${meta.canonicalPath}`,
        name: route.label,
        inLanguage: "ja",
        isPartOf: { "@id": WEBSITE_ID },
        publisher: { "@id": ORGANIZATION_ID },
      });
      const ids = graph["@graph"].map(node => node["@id"]);
      expect(new Set(ids).size).toBe(ids.length);
    }
  );

  it.each(fixedPages)(
    "defines exactly one stable Organization and WebSite on $path",
    route => {
      const graph = requiredGraph(route.path);
      const organization = onlyNode(graph, "Organization");
      const { "@id": organizationId, ...facts } = organization;
      expect(ORGANIZATION_ID).toBe(`${SITE_ORIGIN}/#organization`);
      expect(WEBSITE_ID).toBe(`${SITE_ORIGIN}/#website`);
      expect(organizationId).toBe(ORGANIZATION_ID);
      expect(facts).toEqual(originalOrganization);
      expect(onlyNode(graph, "WebSite")).toEqual({
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: `${SITE_ORIGIN}/`,
        name: SITE_NAME,
        inLanguage: "ja",
        publisher: { "@id": ORGANIZATION_ID },
      });
      expectNoKeys(graph, [
        "sameAs",
        "author",
        "review",
        "reviews",
        "rating",
        "ratings",
        "aggregateRating",
      ]);
    }
  );

  it("keeps the same organization/site IDs on a published news detail", () => {
    const article = news();
    const graph = requiredGraph(`/news/${article.id}`, article);
    expect(onlyNode(graph, "Organization")["@id"]).toBe(ORGANIZATION_ID);
    expect(onlyNode(graph, "WebSite")["@id"]).toBe(WEBSITE_ID);
    expectNoKeys(graph, [
      "sameAs",
      "author",
      "review",
      "reviews",
      "rating",
      "ratings",
      "aggregateRating",
    ]);
  });
});

describe("structured data: breadcrumb contract", () => {
  it("does not invent a breadcrumb on TOP", () => {
    const graph = requiredGraph("/");
    expect(nodesOfType(graph, "BreadcrumbList")).toHaveLength(0);
    expect(pageNode(graph)).not.toHaveProperty("breadcrumb");
  });

  it.each(lowerPages)(
    "uses TOP followed by the fixed page and its canonical URL on $path",
    route => {
      const meta = metaForPath(route.path);
      const graph = requiredGraph(route.path, undefined, meta);
      const breadcrumb = onlyNode(graph, "BreadcrumbList");
      expect(breadcrumb.itemListElement).toEqual([
        {
          "@type": "ListItem",
          position: 1,
          name: "TOP",
          item: `${SITE_ORIGIN}/`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: route.label,
          item: `${SITE_ORIGIN}${meta.canonicalPath}`,
        },
      ]);
      expect(breadcrumb["@id"]).toBe(
        `${SITE_ORIGIN}${meta.canonicalPath}#breadcrumb`
      );
      expect(pageNode(graph).breadcrumb).toEqual({ "@id": breadcrumb["@id"] });
    }
  );

  it("uses TOP -> お知らせ -> article title with the final canonical URL, without the query", () => {
    const article = news();
    const path = `/news/${article.id}?utm_source=test`;
    const meta = metaForPath(path, article);
    const graph = requiredGraph(path, article, meta);
    const url = `${SITE_ORIGIN}/news/${article.id}`;
    expect(onlyNode(graph, "BreadcrumbList").itemListElement).toEqual([
      {
        "@type": "ListItem",
        position: 1,
        name: "TOP",
        item: `${SITE_ORIGIN}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "お知らせ",
        item: `${SITE_ORIGIN}/news`,
      },
      { "@type": "ListItem", position: 3, name: article.title, item: url },
    ]);
    expect(pageNode(graph)).toMatchObject({
      url,
      name: article.title,
      isPartOf: { "@id": WEBSITE_ID },
    });
  });
});

describe("structured data: original services, offers and FAQ", () => {
  it("uses exactly the three original services and four offers only on /services", () => {
    const graph = requiredGraph("/services");
    const serviceNodes = nodesOfType(graph, "Service");
    const offerNodes = nodesOfType(graph, "Offer");
    expect(services).toHaveLength(3);
    expect(pricing).toHaveLength(4);
    expect(serviceNodes).toHaveLength(3);
    expect(offerNodes).toHaveLength(4);
    serviceNodes.forEach((node, index) => {
      expect(node.name).toBe(services[index]!.title);
      expect(node.description).toBe(services[index]!.desc);
      expect(node.provider).toEqual({ "@id": ORGANIZATION_ID });
      expect(node.url).toBe(`${SITE_ORIGIN}/services`);
    });
    expect(pageNode(graph).mainEntity).toEqual(
      serviceNodes.map(node => ({ "@id": node["@id"] }))
    );
    expectNoKeys(graph, [
      "price",
      "priceCurrency",
      "priceSpecification",
      "lowPrice",
      "highPrice",
      "availability",
      "rating",
      "ratings",
      "aggregateRating",
      "review",
      "reviews",
    ]);
    for (const route of fixedPages.filter(route => route.key !== "services")) {
      const other = requiredGraph(route.path);
      expect(nodesOfType(other, "Service")).toHaveLength(0);
      expect(nodesOfType(other, "Offer")).toHaveLength(0);
    }
  });

  it.each(
    pricing.map((row, index) => ({
      ...row,
      index,
      serviceIndex: [1, 1, 0, 2][index]!,
    }))
  )(
    "preserves the original price qualifiers and links $service to its actual Service",
    row => {
      const graph = requiredGraph("/services");
      const serviceNodes = nodesOfType(graph, "Service");
      const offer = nodesOfType(graph, "Offer")[row.index]!;
      const service = serviceNodes[row.serviceIndex]!;
      expect(offer.name).toBe(row.service);
      expect(offer.description).toBe(
        `税抜き。初期費用${row.initial}、月額費用${row.monthly}。${row.note}。詳細はお問い合わせください。`
      );
      expect(offer.itemOffered).toEqual({ "@id": service["@id"] });
      expect(service.name).toBe(services[row.serviceIndex]!.title);
      expect(service.offers).toEqual(
        nodesOfType(graph, "Offer")
          .filter(
            node =>
              (node.itemOffered as { "@id": string })["@id"] === service["@id"]
          )
          .map(node => ({ "@id": node["@id"] }))
      );
    }
  );

  it("preserves all 29 FAQ strings and original 25 paragraph breaks, including the four exact approved single-paragraph additions", () => {
    const graph = requiredGraph("/faq");
    const expected = faqs.flatMap(section =>
      section.items.map(item => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      }))
    );
    const approvedAdditions = [
      {
        q: "セールスプロモーションの新規依頼は受け付けていますか？",
        a: "セールスプロモーションは、現在、ご紹介によるご依頼のみ対応しています。具体的な対応の可否や費用は、業務内容・地域・日程・必要人数などを確認したうえでご案内します。",
      },
      {
        q: "ホームページ制作・運用の料金はいくらですか？",
        a: "ホームページ制作は、3ページまでの構成で初期費用150,000円〜、月額費用10,000円〜です（いずれも税抜き）。具体的な制作内容と費用は、サービス案内の料金を目安に、ご相談内容に応じて個別にお見積もりします。",
      },
      {
        q: "LP（ランディングページ）制作の料金はいくらですか？",
        a: "LP（ランディングページ）制作は、1ページ集中型で初期費用88,000円〜、月額費用8,000円〜です（いずれも税抜き）。具体的な制作内容と費用は、ご相談内容に応じて個別にお見積もりします。",
      },
      {
        q: "人材育成サービスの料金はいくらですか？",
        a: "人材育成サービスは、初期費用550,000円〜、月額費用10,000円〜です（いずれも税抜き）。費用は訪問回数・内容により異なるため、ご希望を確認したうえで個別にお見積もりします。",
      },
    ];
    expect(faqs.map(section => section.items.length)).toEqual([12, 10, 7]);
    expect(expected).toHaveLength(29);
    expect(new Set(expected.map(item => item.name)).size).toBe(29);
    expect(faqs[0]!.items.slice(8)).toEqual(approvedAdditions);
    expect(expected.slice(8, 12)).toEqual(
      approvedAdditions.map(item => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      }))
    );
    expect(faqs[0]!.items[4]!.a).toBe(
      "料金は、サービス案内に掲載した料金を目安に、ご依頼内容に応じて個別にお見積もりします。初回のご相談とお見積もりは無料です。\n\n費用は、業務内容、必要人数、稼働日数、稼働時間、実施地域、スタッフに求められる経験やスキル、事前研修の内容などによって変わります。\n\nご契約前に、業務範囲と費用の内訳をご説明します。具体的な依頼内容が決まっていない段階でも、お気軽にご相談ください。"
    );
    expect(onlyNode(graph, "FAQPage").mainEntity).toEqual(expected);
    expect(
      JSON.parse(serializeStructuredData(graph))["@graph"].find(
        (node: JsonLdNode) => node["@type"] === "FAQPage"
      ).mainEntity
    ).toEqual(expected);
    const originalItems = [...expected.slice(0, 8), ...expected.slice(12)];
    expect(originalItems).toHaveLength(25);
    expect(
      originalItems.every(item => item.acceptedAnswer.text.includes("\n\n"))
    ).toBe(true);
    for (const item of expected.slice(8, 12)) {
      expect(item.acceptedAnswer.text).not.toMatch(/[\r\n]/);
    }
  });
});

describe("structured data: news dates and Article", () => {
  it.each([
    { value: "2026-01-31T14:59:59Z", expected: "2026-01-31" },
    { value: "2026-01-31T15:00:00Z", expected: "2026-02-01" },
    { value: "2026-12-31T16:30:00Z", expected: "2027-01-01" },
    { value: "2026-02-01T00:30:00+09:00", expected: "2026-02-01" },
    { value: "2026-02-01", expected: "2026-02-01" },
    { value: "not-a-date", expected: undefined },
    { value: "", expected: undefined },
    { value: undefined, expected: undefined },
  ])(
    "formats $value using the Asia/Tokyo displayed calendar date",
    ({ value, expected }) => {
      expect(displayedNewsDate(value)).toBe(expected);
    }
  );

  it("uses publishedAt, the actual displayed field, rather than createdAt", () => {
    const article = news();
    const graph = requiredGraph(`/news/${article.id}`, article);
    const node = onlyNode(graph, "Article");
    const url = `${SITE_ORIGIN}/news/${article.id}`;
    expect(node).toMatchObject({
      "@id": `${url}#article`,
      url,
      headline: article.title,
      mainEntityOfPage: { "@id": `${url}#webpage` },
      publisher: { "@id": ORGANIZATION_ID },
      datePublished: "2026-02-01",
    });
    expect(pageNode(graph).mainEntity).toEqual({ "@id": `${url}#article` });
    expect(node.datePublished).not.toBe(displayedNewsDate(article.createdAt));
    expect(
      articleNode({ ...article, createdAt: "2030-12-31T00:00:00Z" })
        .datePublished
    ).toBe(node.datePublished);
    expectNoKeys(node, [
      "author",
      "createdAt",
      "updatedAt",
      "revisedAt",
      "sameAs",
      "review",
      "aggregateRating",
    ]);
  });

  it.each(["", "not-a-date"])(
    "does not substitute createdAt when publishedAt is %j",
    publishedAt => {
      expect(articleNode(news({ publishedAt }))).not.toHaveProperty(
        "datePublished"
      );
    }
  );

  it("uses only the actual valid updatedAt timestamp as dateModified", () => {
    const article = news({ revisedAt: "2030-12-31T00:00:00Z" });
    expect(articleNode(article).dateModified).toBe("2026-02-02T00:10:11.000Z");
    expect(
      articleNode(news({ updatedAt: "2026-03-01T23:10:00Z" })).dateModified
    ).toBe("2026-03-01T23:10:00.000Z");
  });

  it.each(["", "invalid", "2026-02-30Tnot-a-time", "2026-02-02"])(
    "omits dateModified for missing or invalid updatedAt %j when there is no revision",
    updatedAt =>
      expect(
        articleNode(news({ updatedAt, revisedAt: "" }))
      ).not.toHaveProperty("dateModified")
  );

  // The requested contract says updatedAt only: revisedAt must not rescue it.
  it.each(["", "invalid"])(
    "does not invent dateModified from revisedAt when updatedAt is %j",
    updatedAt => {
      expect(
        articleNode(news({ updatedAt, revisedAt: "2030-12-31T00:00:00Z" }))
      ).not.toHaveProperty("dateModified");
    }
  );

  it("emits only article body image URLs, not a logo, thumbnail, CSS background or invented author", () => {
    const article = news({
      body: '<p>本文</p><img src="/uploads/body.jpg"><img src="photos/second.png"><a href="/uploads/link.jpg">リンク</a><div style="background:url(/uploads/bg.jpg)"></div>',
    });
    expect(articleNode(article).image).toEqual([
      `${SITE_ORIGIN}/uploads/body.jpg`,
      `${SITE_ORIGIN}/news/photos/second.png`,
    ]);
    expect(articleNode(article)).not.toHaveProperty("author");
    expect(articleNode(news())).not.toHaveProperty("image");
  });
});

describe("structured data: body image URL extraction", () => {
  it("absolutizes img src URLs, decodes ampersands, supports both quotes and deduplicates", () => {
    const body =
      '<IMG alt="本文" SRC="/uploads/a.jpg?x=1&amp;y=2"><img src=\'../b.png\'><img src="//images.example/c.jpg"><img src="https://images.example/d.webp"><img src="http://images.example/e.jpg"><img src="/uploads/a.jpg?x=1&amp;y=2">';
    expect(articleImageUrls(body, `${SITE_ORIGIN}/news/item`)).toEqual([
      `${SITE_ORIGIN}/uploads/a.jpg?x=1&y=2`,
      `${SITE_ORIGIN}/b.png`,
      "https://images.example/c.jpg",
      "https://images.example/d.webp",
      "http://images.example/e.jpg",
    ]);
  });

  it("uses the site root when pageUrl is omitted", () => {
    expect(articleImageUrls('<img src="uploads/a.jpg">')).toEqual([
      `${SITE_ORIGIN}/uploads/a.jpg`,
    ]);
  });

  it("ignores non-image markup and unsupported or malformed protocols", () => {
    const body =
      '<a href="/link.jpg">画像リンク</a><video src="/movie.jpg"></video><source src="/source.jpg"><div style="background:url(/background.jpg)"></div><img src="javascript:alert(1)"><img src="data:image/png;base64,AA"><img src="blob:https://livpromotion.com/id"><img src="ftp://example.com/a.jpg"><img src="http://[invalid">';
    expect(articleImageUrls(body)).toEqual([]);
    expect(articleImageUrls("<p>画像なし</p>")).toEqual([]);
  });

  it("does not treat a data-src lazy-loading attribute as an actual img src", () => {
    expect(
      articleImageUrls('<img data-src="/not-displayed.jpg" alt="srcなし">')
    ).toEqual([]);
    expect(
      articleImageUrls(
        '<img data-src="/not-displayed.jpg" src="/displayed.jpg">'
      )
    ).toEqual([`${SITE_ORIGIN}/displayed.jpg`]);
  });

  it("omits empty img src values without throwing or using the page URL as an image", () => {
    expect(articleImageUrls("<img src=\"\"><img src=''>")).toEqual([]);
  });
});

describe("structured data: excluded and missing routes", () => {
  it.each([
    "/unknown-page",
    "/404",
    "/media",
    "/interview-topics/known",
    "/api",
    "/api/trpc/publicCms",
    "/llms.txt",
    "/llms-full.txt",
  ])("does not produce a graph for %s", path => {
    expect(
      buildStructuredData(path, metaForPath(path), news())
    ).toBeUndefined();
  });

  it("does not let arbitrary canonical metadata make an unknown/API path indexable", () => {
    const meta = metaForPath("/");
    expect(buildStructuredData("/api/news", meta, news())).toBeUndefined();
    expect(buildStructuredData("/unknown-page", meta)).toBeUndefined();
  });

  it.each([undefined, null])(
    "requires an actual news detail record (%j is missing)",
    article => {
      expect(
        buildStructuredData(
          "/news/missing",
          metaForPath("/news/missing"),
          article
        )
      ).toBeUndefined();
    }
  );

  it("omits genuine CMS 404 records even if a stale article DTO is supplied", () => {
    const article = news();
    const path = `/news/${article.id}`;
    expect(
      buildStructuredData(path, metaForPath(path, null, true), article)
    ).toBeUndefined();
  });

  it.each([
    { label: "noindex", patch: { noindex: true } },
    { label: "notFound", patch: { notFound: true } },
    { label: "missing canonical", patch: { canonicalPath: undefined } },
  ])("honors $label metadata even on a fixed public route", ({ patch }) => {
    expect(
      buildStructuredData("/services", {
        ...metaForPath("/services"),
        ...patch,
      })
    ).toBeUndefined();
  });
});

describe("structured data: safe serialization and head integration", () => {
  it("escapes script boundaries and JS separators but round-trips all original strings and replacement patterns", () => {
    const graph = requiredGraph(
      `/news/${news().id}`,
      news({ title: hostileText })
    );
    const original = JSON.stringify(graph);
    const serialized = serializeStructuredData(graph);
    expect(serialized).not.toContain("<");
    expect(serialized).not.toContain("</script>");
    expect(serialized).not.toContain("\u2028");
    expect(serialized).not.toContain("\u2029");
    expect(serialized).toContain("\\u003cscript>");
    expect(serialized).toContain("\\u2028");
    expect(serialized).toContain("\\u2029");
    expect(serialized).toContain("$&");
    expect(JSON.parse(serialized)).toEqual(graph);
    expect(JSON.stringify(graph)).toBe(original);
  });

  it("escapes nested Question/Answer strings, not just article headlines", () => {
    const graph: JsonLdGraph = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "FAQPage",
          "@id": `${SITE_ORIGIN}/faq#webpage`,
          mainEntity: [
            {
              "@type": "Question",
              name: hostileText,
              acceptedAnswer: { "@type": "Answer", text: hostileText },
            },
          ],
        },
      ],
    };
    const serialized = serializeStructuredData(graph);
    expect(serialized).not.toMatch(/<|\u2028|\u2029/);
    expect(JSON.parse(serialized)).toEqual(graph);
  });

  it("buildHeadTags emits exactly one parseable JSON-LD script from meta.structuredData", () => {
    const article = news({ title: hostileText });
    const path = `/news/${article.id}`;
    const graph = requiredGraph(path, article);
    // Compatible with the parent's planned optional HeadMeta.structuredData field.
    const head: HeadMeta & { structuredData?: JsonLdGraph } = {
      ...metaForPath(path, article),
      structuredData: graph,
    };
    const tags = buildHeadTags(head);
    const scripts = jsonLdScripts(tags);
    expect(scripts).toHaveLength(1);
    expect(scripts[0]).toBe(serializeStructuredData(graph));
    expect(JSON.parse(scripts[0]!)).toEqual(graph);
    expect(tags).not.toContain("</script><script>evil");
  });

  it("composeHtml preserves hostile dollar patterns and has one Organization/WebSite definition in the actual template", () => {
    const template = readFileSync(
      new URL("../client/index.html", import.meta.url),
      "utf8"
    );
    const article = news({ title: hostileText });
    const path = `/news/${article.id}`;
    const graph = requiredGraph(path, article);
    const head: HeadMeta & { structuredData?: JsonLdGraph } = {
      ...metaForPath(path, article),
      structuredData: graph,
    };
    const html = composeHtml(template, "<main>$$50 $&amp;</main>", head, {
      article,
    });
    const scripts = jsonLdScripts(html);
    expect(scripts).toHaveLength(1);
    expect(JSON.parse(scripts[0]!)).toEqual(graph);
    expect(html).toContain("<main>$$50 $&amp;</main>");
    expect(html).not.toContain("</script><script>evil");
    const rendered = JSON.parse(scripts[0]!) as JsonLdGraph;
    expect(nodesOfType(rendered, "Organization")).toHaveLength(1);
    expect(nodesOfType(rendered, "WebSite")).toHaveLength(1);
  });

  it("does not emit JSON-LD without meta.structuredData, including excluded routes in the actual template", () => {
    const template = readFileSync(
      new URL("../client/index.html", import.meta.url),
      "utf8"
    );
    for (const path of [
      "/",
      "/unknown-page",
      "/404",
      "/media",
      "/interview-topics/known",
      "/api/news",
      "/llms.txt",
    ]) {
      const meta = metaForPath(path);
      expect(jsonLdScripts(buildHeadTags(meta))).toEqual([]);
      expect(
        jsonLdScripts(composeHtml(template, "<main>本文</main>", meta, null))
      ).toEqual([]);
    }
  });
});
