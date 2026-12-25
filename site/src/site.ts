// サイト全体で使う基本情報。構造化データ・フッター・会社概要はここを参照する。
export const SITE = {
  url: 'https://livpromotion.com',
  name: 'リブプロモーション株式会社',
  nameEn: 'Liv Promotion Co., Ltd.',
  shortName: 'リブプロモーション',
  tagline: '展示会営業の研究と支援',
  description:
    'リブプロモーション株式会社は、展示会営業を研究し、出展企業に、商談と受注につながる営業方法を提供する会社です。出展前の準備、会期中のブース対応、会期後のフォローまでを一つの流れとして支援します。',
  founded: '2020-04-01',
  ceo: '横山 貴行',
  capital: '10,000,000円',
  postalCode: '730-0051',
  region: '広島県',
  locality: '広島市中区',
  street: '大手町一丁目7番21号 THE CUBE OTEMACHI 302号室',
  addressLine: '〒730-0051 広島県広島市中区大手町一丁目7番21号 THE CUBE OTEMACHI 302号室',
  ogImage: '/og/og-default.png',
};

export const abs = (path: string) => SITE.url + (path === '/' ? '/' : path);

const address = {
  '@type': 'PostalAddress',
  postalCode: SITE.postalCode,
  addressCountry: 'JP',
  addressRegion: SITE.region,
  addressLocality: SITE.locality,
  streetAddress: SITE.street,
};

export const orgLd = {
  '@type': 'Organization',
  '@id': SITE.url + '/#organization',
  name: SITE.name,
  alternateName: [SITE.nameEn, SITE.shortName],
  url: SITE.url + '/',
  logo: SITE.url + '/assets/logo.png',
  description: SITE.description,
  foundingDate: SITE.founded,
  founder: { '@type': 'Person', name: SITE.ceo, jobTitle: '代表取締役' },
  address,
  knowsAbout: ['展示会営業', '展示会出展', 'ブース対応', '展示会後のフォロー', 'リード獲得', '商談化'],
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer service',
    url: SITE.url + '/contact',
    availableLanguage: 'ja',
  },
};

export const websiteLd = {
  '@type': 'WebSite',
  '@id': SITE.url + '/#website',
  url: SITE.url + '/',
  name: SITE.name,
  inLanguage: 'ja',
  publisher: { '@id': SITE.url + '/#organization' },
};

export const serviceLd = {
  '@type': 'Service',
  '@id': SITE.url + '/services#service',
  name: '展示会営業の支援',
  serviceType: '展示会営業支援',
  description:
    '出展前の準備、会期中のブース対応、会期後のフォローまでを一つの流れとして設計し、名刺の枚数ではなく商談と受注で成果を確かめる、出展企業向けの支援です。',
  provider: { '@id': SITE.url + '/#organization' },
  url: SITE.url + '/services',
};

export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: it.name,
    item: abs(it.path),
  })),
});

export const faqLd = (faqs: { q: string; a: string }[]) => ({
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
});
