// 構造化データ（JSON-LD）の組み立て。検索エンジンとAIの双方が会社・記事・FAQを正しく読めるようにする。
import { COMPANY, MVV, SITE } from '../consts';

type Json = Record<string, unknown>;
const abs = (site: URL | string, path: string) => new URL(path, site).href;

export function organization(site: URL | string): Json {
  return {
    '@type': 'Organization',
    '@id': abs(site, '/#organization'),
    name: SITE.name,
    alternateName: [SITE.nameEn, SITE.short],
    url: abs(site, '/'),
    logo: abs(site, '/logo.png'),
    description: SITE.description,
    slogan: MVV.mission,
    foundingDate: COMPANY.founded,
    address: {
      '@type': 'PostalAddress',
      postalCode: COMPANY.postalCode,
      addressRegion: COMPANY.region,
      addressLocality: COMPANY.locality,
      streetAddress: COMPANY.street,
      addressCountry: 'JP',
    },
  };
}

export function website(site: URL | string): Json {
  return {
    '@type': 'WebSite',
    '@id': abs(site, '/#website'),
    url: abs(site, '/'),
    name: SITE.name,
    description: SITE.description,
    inLanguage: 'ja',
    publisher: { '@id': abs(site, '/#organization') },
  };
}

export function webPage(site: URL | string, o: { path: string; title: string; description: string; type?: string }): Json {
  return {
    '@type': o.type ?? 'WebPage',
    '@id': abs(site, o.path) + '#webpage',
    url: abs(site, o.path),
    name: o.title,
    description: o.description,
    inLanguage: 'ja',
    isPartOf: { '@id': abs(site, '/#website') },
    about: { '@id': abs(site, '/#organization') },
  };
}

export function breadcrumb(site: URL | string, items: { name: string; path: string }[]): Json {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: abs(site, it.path),
    })),
  };
}

export function faqPage(site: URL | string, path: string, qa: { question: string; answer: string }[]): Json {
  return {
    '@type': 'FAQPage',
    '@id': abs(site, path) + '#faq',
    mainEntity: qa.map((x) => ({
      '@type': 'Question',
      name: x.question,
      acceptedAnswer: { '@type': 'Answer', text: x.answer },
    })),
  };
}

export function blogPosting(
  site: URL | string,
  o: { path: string; title: string; description: string; publishedAt: Date; updatedAt?: Date; image?: string },
): Json {
  return {
    '@type': 'BlogPosting',
    '@id': abs(site, o.path) + '#article',
    mainEntityOfPage: abs(site, o.path),
    headline: o.title,
    description: o.description,
    datePublished: o.publishedAt.toISOString(),
    dateModified: (o.updatedAt ?? o.publishedAt).toISOString(),
    inLanguage: 'ja',
    image: o.image ?? abs(site, SITE.ogImage),
    author: { '@id': abs(site, '/#organization') },
    publisher: { '@id': abs(site, '/#organization') },
  };
}

export function service(site: URL | string, o: { name: string; description: string }): Json {
  return {
    '@type': 'Service',
    name: o.name,
    description: o.description,
    provider: { '@id': abs(site, '/#organization') },
    areaServed: 'JP',
  };
}

export const graph = (...nodes: Json[]) => ({ '@context': 'https://schema.org', '@graph': nodes });

/** Markdown 本文を、構造化データや llms.txt 用のプレーンテキストにする。 */
export function plain(md: string): string {
  return md
    .replace(/^#+\s*/gm, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\[(.+?)\]\((.+?)\)/g, '$1')
    .replace(/\n{2,}/g, '\n')
    .trim();
}
