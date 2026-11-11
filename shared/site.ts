// Public navigation, SSR classification and sitemap share one explicit route registry.
import type { JsonLdGraph } from "./structured-data";
export const SITE_ORIGIN = "https://livpromotion.com";
export const SITE_NAME = "リブプロモーション株式会社";
export const SITE_DESCRIPTION = "リブプロモーションは、セールスプロモーション・Web制作・人材育成の3つの軸で、企業の売上と集客を支援します。";
export type OgImage = { url: string; type: "image/png"; width: 1200; height: 630; alt: string };
// Owner-approved, byte-identical static cards. Share URLs never expire or redirect.
export const OG_IMAGES: Record<"default" | "services" | "faq" | "news", OgImage> = {
  default: { url: `${SITE_ORIGIN}/og/og-default-v1.png`, type: "image/png", width: 1200, height: 630, alt: "リブプロモーション株式会社。セールスと集客ができれば、怖いものはない。" },
  services: { url: `${SITE_ORIGIN}/og/og-services-v1.png`, type: "image/png", width: 1200, height: 630, alt: "リブプロモーション株式会社。売上と集客を支える、3つのサービス。" },
  faq: { url: `${SITE_ORIGIN}/og/og-faq-v1.png`, type: "image/png", width: 1200, height: 630, alt: "リブプロモーション株式会社。よくある質問。サービス・採用・企業情報について。" },
  news: { url: `${SITE_ORIGIN}/og/og-news-v1.png`, type: "image/png", width: 1200, height: 630, alt: "リブプロモーション株式会社。お知らせ。ニュース・活動情報。" },
};
export const PAGE_ROUTES = [
  { path: "/", key: "home", label: "セールスと集客のプロフェッショナル", description: SITE_DESCRIPTION, indexable: true },
  { path: "/services", key: "services", label: "サービス案内・料金", description: "セールスプロモーション、ホームページ制作・運用、人材育成の3つのサービスをご案内します。ホームページ制作は15万円〜、月額管理費1万円〜。表示価格は税抜きです。", indexable: true },
  { path: "/recruit", key: "recruit", label: "採用情報", description: "リブプロモーションの採用情報。働く環境や募集要項、副業・起業バックアップ制度などをご紹介します。", indexable: true },
  { path: "/company", key: "company", label: "企業情報", description: "リブプロモーション株式会社の使命・ビジョン・行動指針、会社概要、認証・認定、アクセスをご紹介します。", indexable: true },
  { path: "/csr", key: "csr", label: "みらい創出活動", description: "リブプロモーションの社会活動をご紹介します。児童養護施設への書籍寄贈や活動報告など、未来の社会に向けた取り組みを掲載しています。", indexable: true },
  { path: "/governance", key: "governance", label: "ガバナンス・コンプライアンス", description: "個人情報保護方針、情報セキュリティ基本方針、DX推進戦略、一般事業主行動計画に関する取り組みをご案内します。", indexable: true },
  { path: "/faq", key: "faq", label: "よくある質問", description: "サービスについて、採用情報について、企業情報について、各カテゴリ別によくいただくご質問と回答をまとめています。", indexable: true },
  { path: "/contact", key: "contact", label: "相談・見積りの依頼", description: "サービス内容・費用・対応範囲についてのご相談やお見積りはこちら。リブプロモーションの担当者より2営業日以内にご連絡します。", indexable: true },
  { path: "/cases", key: "cases", label: "導入事例", description: "リブプロモーションの導入事例をご紹介します。セールスプロモーション、ホームページ制作・運用、人材育成などの取り組みを掲載しています。", indexable: true },
  { path: "/privacy-policy", key: "privacy", label: "個人情報保護方針", description: "リブプロモーション株式会社の個人情報保護方針。個人情報の利用目的、第三者提供、開示等の請求に関する対応をご案内します。", indexable: true },
  { path: "/security-policy", key: "security", label: "情報セキュリティ基本方針", description: "リブプロモーション株式会社の情報セキュリティ基本方針。経営陣による主導、社内体制の構築、従業員の育成、法令・規約の遵守、リスク管理について定めています。", indexable: true },
  { path: "/dx-strategy", key: "dx", label: "DX推進戦略", description: "デジタルガバナンス・コードに基づくリブプロモーション株式会社のDX推進戦略。Google Workspaceを軸とした施策、人材育成、成果の指標と今後の展開を公開しています。", indexable: true },
  // Confirmed by owner on 2026-11-11; only published news is indexable.
  { path: "/news", key: "news", label: "お知らせ", description: "リブプロモーション株式会社のお知らせ一覧。公開済みのニュース、プレスリリース、認定や社会活動などの情報を掲載しています。", indexable: true },
  { path: "/news/:id", key: "newsDetail", label: "お知らせ", description: "リブプロモーション株式会社からのお知らせ。", indexable: true },
  // Retain direct access without adding navigation or sitemap entries.
  { path: "/media", key: "media", label: "メディア・取材情報", description: "リブプロモーションのメディア・取材関連情報。", indexable: false },
  { path: "/interview-topics/:id", key: "interviewDetail", label: "取材テーマ", description: "リブプロモーションの取材テーマ詳細。", indexable: false },
  { path: "/404", key: "notFound", label: "ページが見つかりません", description: "指定されたページは見つかりませんでした。", indexable: false },
] as const;
export type PageKey = (typeof PAGE_ROUTES)[number]["key"];
export type PageRoute = (typeof PAGE_ROUTES)[number];

export function matchPageRoute(pathname: string): { route: PageRoute; id?: string } | undefined {
  let path = pathname.split("?")[0];
  try { path = decodeURI(path); } catch { return undefined; }
  for (const route of PAGE_ROUTES) {
    if (route.path.includes(":id")) {
      const prefix = route.path.replace(":id", "");
      if (path.startsWith(prefix)) {
        const id = path.slice(prefix.length);
        if (id && !id.includes("/") && /^[A-Za-z0-9_-]+$/.test(id)) return { route, id };
      }
    } else if (route.path === path) return { route };
  }
  return undefined;
}

export type HeadMeta = { title: string; description: string; canonicalPath?: string; ogType?: "website" | "article"; ogImage?: OgImage; noindex?: boolean; notFound?: boolean; structuredData?: JsonLdGraph };
export function metaForPath(path: string, article?: { title?: string; body?: string; description?: string } | null, missing = false): HeadMeta {
  const matched = matchPageRoute(path);
  if (!matched || matched.route.key === "notFound" || missing) {
    return { title: `ページが見つかりません | ${SITE_NAME}`, description: "指定されたページは見つかりませんでした。", noindex: true, notFound: true };
  }
  const { route, id } = matched;
  const canonicalPath = id ? route.path.replace(":id", encodeURIComponent(id)) : route.path;
  const descriptionText = article?.body || article?.description;
  // CMS body has already been sanitized by the public read layer. A browser
  // reads the same prose; metadata never contains markup or private fields.
  const excerpt = descriptionText?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return {
    title: `${article?.title?.trim() || route.label} | ${SITE_NAME}`,
    description: excerpt ? Array.from(excerpt).slice(0, 160).join("") : route.description,
    canonicalPath,
    ogType: route.key === "newsDetail" ? "article" : "website",
    ogImage: route.indexable ? OG_IMAGES[route.key === "services" ? "services" : route.key === "faq" ? "faq" : route.key === "news" || route.key === "newsDetail" ? "news" : "default"] : undefined,
    noindex: !route.indexable,
  };
}
