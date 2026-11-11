import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import superjson from "superjson";
import { describe, expect, it } from "vitest";
import * as site from "../shared/site";
import type { HeadMeta, OgImage } from "../shared/site";
import type { NewsItem } from "../shared/cms";
import {
  buildStructuredData,
  type JsonLdGraph,
} from "../shared/structured-data";
import { buildHeadTags, composeHtml, escapeHtml, redirectForPath } from "./seo";

// Local, frozen audit fixtures only: no CMS, Resend, browser or HTTP imports/calls.
// Manifest v1 is embedded below so the test does not depend on the audit directory.
type Variant = "default" | "services" | "faq" | "news";
type Manifest = {
  version: number;
  checkpoint: string;
  assets: Array<{
    key: Variant;
    file: string;
    width: 1200;
    height: 630;
    bytes: number;
    sha256: string;
    destination: string;
    alt: string;
  }>;
  mapping: Array<{
    path: string;
    variant: Variant;
    image: string;
    ogTitle: string;
    ogDescription: string;
    ogUrl: string;
    ogType: "website" | "article";
  }>;
};
const manifest: Manifest = {
  "version": 1,
  "checkpoint": "39414859b4eddbbdcba89ee06a6e05ebbb4e4173",
  "assets": [
    {
      "key": "default",
      "file": "og-default-v1.png",
      "width": 1200,
      "height": 630,
      "bytes": 36401,
      "sha256": "1b10be3deea7cb2d5175111f170aae9c8d5d4c15e142e856437412e5166b73aa",
      "destination": "/og/og-default-v1.png",
      "alt": "リブプロモーション株式会社。セールスと集客ができれば、怖いものはない。"
    },
    {
      "key": "services",
      "file": "og-services-v1.png",
      "width": 1200,
      "height": 630,
      "bytes": 31982,
      "sha256": "581c5c4865525d6e88e9338198a3c2b2f67e2f148d7642da868994f1adf2c54d",
      "destination": "/og/og-services-v1.png",
      "alt": "リブプロモーション株式会社。売上と集客を支える、3つのサービス。"
    },
    {
      "key": "faq",
      "file": "og-faq-v1.png",
      "width": 1200,
      "height": 630,
      "bytes": 24939,
      "sha256": "8997ceeee27e6b51295bd9e3439a0ca6d52be8549726b4161f7c0d620c36a9c1",
      "destination": "/og/og-faq-v1.png",
      "alt": "リブプロモーション株式会社。よくある質問。サービス・採用・企業情報について。"
    },
    {
      "key": "news",
      "file": "og-news-v1.png",
      "width": 1200,
      "height": 630,
      "bytes": 24806,
      "sha256": "2e94f15041e5304a2821f9226955e13b6ae17103ea0596f647c34dafe5bf9589",
      "destination": "/og/og-news-v1.png",
      "alt": "リブプロモーション株式会社。お知らせ。ニュース・活動情報。"
    }
  ],
  "mapping": [
    {
      "path": "/",
      "variant": "default",
      "image": "https://livpromotion.com/og/og-default-v1.png",
      "ogTitle": "セールスと集客のプロフェッショナル | リブプロモーション株式会社",
      "ogDescription": "リブプロモーションは、セールスプロモーション・Web制作・人材育成の3つの軸で、企業の売上と集客を支援します。",
      "ogUrl": "https://livpromotion.com/",
      "ogType": "website"
    },
    {
      "path": "/services",
      "variant": "services",
      "image": "https://livpromotion.com/og/og-services-v1.png",
      "ogTitle": "サービス案内・料金 | リブプロモーション株式会社",
      "ogDescription": "セールスプロモーション、ホームページ制作・運用、人材育成の3つのサービスをご案内します。ホームページ制作は15万円〜、月額管理費1万円〜。表示価格は税抜きです。",
      "ogUrl": "https://livpromotion.com/services",
      "ogType": "website"
    },
    {
      "path": "/recruit",
      "variant": "default",
      "image": "https://livpromotion.com/og/og-default-v1.png",
      "ogTitle": "採用情報 | リブプロモーション株式会社",
      "ogDescription": "リブプロモーションの採用情報。働く環境や募集要項、副業・起業バックアップ制度などをご紹介します。",
      "ogUrl": "https://livpromotion.com/recruit",
      "ogType": "website"
    },
    {
      "path": "/company",
      "variant": "default",
      "image": "https://livpromotion.com/og/og-default-v1.png",
      "ogTitle": "企業情報 | リブプロモーション株式会社",
      "ogDescription": "リブプロモーション株式会社の使命・ビジョン・行動指針、会社概要、認証・認定、アクセスをご紹介します。",
      "ogUrl": "https://livpromotion.com/company",
      "ogType": "website"
    },
    {
      "path": "/csr",
      "variant": "default",
      "image": "https://livpromotion.com/og/og-default-v1.png",
      "ogTitle": "みらい創出活動 | リブプロモーション株式会社",
      "ogDescription": "リブプロモーションの社会活動をご紹介します。児童養護施設への書籍寄贈や活動報告など、未来の社会に向けた取り組みを掲載しています。",
      "ogUrl": "https://livpromotion.com/csr",
      "ogType": "website"
    },
    {
      "path": "/governance",
      "variant": "default",
      "image": "https://livpromotion.com/og/og-default-v1.png",
      "ogTitle": "ガバナンス・コンプライアンス | リブプロモーション株式会社",
      "ogDescription": "個人情報保護方針、情報セキュリティ基本方針、DX推進戦略、一般事業主行動計画に関する取り組みをご案内します。",
      "ogUrl": "https://livpromotion.com/governance",
      "ogType": "website"
    },
    {
      "path": "/faq",
      "variant": "faq",
      "image": "https://livpromotion.com/og/og-faq-v1.png",
      "ogTitle": "よくある質問 | リブプロモーション株式会社",
      "ogDescription": "サービスについて、採用情報について、企業情報について、各カテゴリ別によくいただくご質問と回答をまとめています。",
      "ogUrl": "https://livpromotion.com/faq",
      "ogType": "website"
    },
    {
      "path": "/contact",
      "variant": "default",
      "image": "https://livpromotion.com/og/og-default-v1.png",
      "ogTitle": "相談・見積りの依頼 | リブプロモーション株式会社",
      "ogDescription": "サービス内容・費用・対応範囲についてのご相談やお見積りはこちら。リブプロモーションの担当者より2営業日以内にご連絡します。",
      "ogUrl": "https://livpromotion.com/contact",
      "ogType": "website"
    },
    {
      "path": "/cases",
      "variant": "default",
      "image": "https://livpromotion.com/og/og-default-v1.png",
      "ogTitle": "導入事例 | リブプロモーション株式会社",
      "ogDescription": "リブプロモーションの導入事例をご紹介します。セールスプロモーション、ホームページ制作・運用、人材育成などの取り組みを掲載しています。",
      "ogUrl": "https://livpromotion.com/cases",
      "ogType": "website"
    },
    {
      "path": "/privacy-policy",
      "variant": "default",
      "image": "https://livpromotion.com/og/og-default-v1.png",
      "ogTitle": "個人情報保護方針 | リブプロモーション株式会社",
      "ogDescription": "リブプロモーション株式会社の個人情報保護方針。個人情報の利用目的、第三者提供、開示等の請求に関する対応をご案内します。",
      "ogUrl": "https://livpromotion.com/privacy-policy",
      "ogType": "website"
    },
    {
      "path": "/security-policy",
      "variant": "default",
      "image": "https://livpromotion.com/og/og-default-v1.png",
      "ogTitle": "情報セキュリティ基本方針 | リブプロモーション株式会社",
      "ogDescription": "リブプロモーション株式会社の情報セキュリティ基本方針。経営陣による主導、社内体制の構築、従業員の育成、法令・規約の遵守、リスク管理について定めています。",
      "ogUrl": "https://livpromotion.com/security-policy",
      "ogType": "website"
    },
    {
      "path": "/dx-strategy",
      "variant": "default",
      "image": "https://livpromotion.com/og/og-default-v1.png",
      "ogTitle": "DX推進戦略 | リブプロモーション株式会社",
      "ogDescription": "デジタルガバナンス・コードに基づくリブプロモーション株式会社のDX推進戦略。Google Workspaceを軸とした施策、人材育成、成果の指標と今後の展開を公開しています。",
      "ogUrl": "https://livpromotion.com/dx-strategy",
      "ogType": "website"
    },
    {
      "path": "/news",
      "variant": "news",
      "image": "https://livpromotion.com/og/og-news-v1.png",
      "ogTitle": "お知らせ | リブプロモーション株式会社",
      "ogDescription": "リブプロモーション株式会社のお知らせ一覧。公開済みのニュース、プレスリリース、認定や社会活動などの情報を掲載しています。",
      "ogUrl": "https://livpromotion.com/news",
      "ogType": "website"
    },
    {
      "path": "/news/atcp8eovh",
      "variant": "news",
      "image": "https://livpromotion.com/og/og-news-v1.png",
      "ogTitle": "マーケティングWEEK秋に出展しました。 | リブプロモーション株式会社",
      "ogDescription": "【出展報告】マーケティングWeek -秋 2026- に出展しました！ 2026年10月7日（水）～9日（金）、リブプロモーション株式会社は「マーケティングWeek -秋 2026-」に出展いたしました。 今回の出展では、当社が強みとする 対面型セールスのノウハウと、ニューロマーケティングを活用したセールス支援 につい",
      "ogUrl": "https://livpromotion.com/news/atcp8eovh",
      "ogType": "article"
    },
    {
      "path": "/news/me0n-vm6m",
      "variant": "news",
      "image": "https://livpromotion.com/og/og-news-v1.png",
      "ogTitle": "マーケティング世界会議2027が開催:2000人規模のイベントに弊社代表が登壇しました。 | リブプロモーション株式会社",
      "ogDescription": "プレスリリースはこちら https://prtimes.jp/main/html/rd/p/000000002.000188588.html",
      "ogUrl": "https://livpromotion.com/news/me0n-vm6m",
      "ogType": "article"
    },
    {
      "path": "/news/2qt4abxv5",
      "variant": "news",
      "image": "https://livpromotion.com/og/og-news-v1.png",
      "ogTitle": "令和8年度「ひろしま企業健康宣言 健康づくり優良事業所」に認定されました | リブプロモーション株式会社",
      "ogDescription": "令和8年度「ひろしま企業健康宣言 健康づくり優良事業所」に認定されました このたび、リブプロモーション株式会社は、令和8年度「ひろしま企業健康宣言 健康づくり優良事業所」として更新認定されました。 昨年度に引き続き、今年度も認定をいただくことができました。 「ひろしま企業健康宣言」は、従業員一人ひとりが心身ともに健康で",
      "ogUrl": "https://livpromotion.com/news/2qt4abxv5",
      "ogType": "article"
    },
    {
      "path": "/news/fr_c4pjju2",
      "variant": "news",
      "image": "https://livpromotion.com/og/og-news-v1.png",
      "ogTitle": "弊社プレスリリースが多数のWebニュースメディアに掲載されました | リブプロモーション株式会社",
      "ogDescription": "平素は格別のご愛顧を賜り、厚く御礼申し上げます。 このたび、弊社が配信いたしましたプレスリリース「 マーケティング世界会議2027」ゴールドスポンサーにリブプロモーション株式会社が決定 ─ 」が、毎日新聞や公式ニュースサイトをはじめとする、計30以上のWebニュースメディアにて紹介・転載されました。 今回の発表に対し、",
      "ogUrl": "https://livpromotion.com/news/fr_c4pjju2",
      "ogType": "article"
    },
    {
      "path": "/news/3eed6io8k7",
      "variant": "news",
      "image": "https://livpromotion.com/og/og-news-v1.png",
      "ogTitle": "「マーケティング世界会議2027」ゴールドスポンサーにリブプロモーション株式会社が決定 | リブプロモーション株式会社",
      "ogDescription": "プレスリリースは こちら から。",
      "ogUrl": "https://livpromotion.com/news/3eed6io8k7",
      "ogType": "article"
    },
    {
      "path": "/news/dszjo6nub7oi",
      "variant": "news",
      "image": "https://livpromotion.com/og/og-news-v1.png",
      "ogTitle": "広島県仕事と家庭の両立支援企業に登録されました。 | リブプロモーション株式会社",
      "ogDescription": "働きやすい環境への取り組みを引き続きして参ります。",
      "ogUrl": "https://livpromotion.com/news/dszjo6nub7oi",
      "ogType": "article"
    },
    {
      "path": "/news/lfavd7r3cz",
      "variant": "news",
      "image": "https://livpromotion.com/og/og-news-v1.png",
      "ogTitle": "「一般事業主行動計画」を策定しました | リブプロモーション株式会社",
      "ogDescription": "当社は、社員が仕事と子育てを両立させ、その能力を十分に発揮できる環境づくりに取り組むため、次世代育成支援対策推進法に基づき「一般事業主行動計画」を策定いたしました。 計画期間：令和8年8月1日〜令和11年7月31日",
      "ogUrl": "https://livpromotion.com/news/lfavd7r3cz",
      "ogType": "article"
    },
    {
      "path": "/news/ellklrz6oig",
      "variant": "news",
      "image": "https://livpromotion.com/og/og-news-v1.png",
      "ogTitle": "Googleサービスの導入のお知らせ | リブプロモーション株式会社",
      "ogDescription": "Google Workspaceは、Googleが世界中の企業や組織向けに提供しているクラウド型業務プラットフォームであり、メール、チャット、オンライン会議、ドキュメント共有などの機能を統合し、効率的で柔軟な働き方を実現するサービスです。 当社は、社内DX（デジタルトランスフォーメーション）推進の一環として、Googl",
      "ogUrl": "https://livpromotion.com/news/ellklrz6oig",
      "ogType": "article"
    },
    {
      "path": "/news/q11qu9rk-go",
      "variant": "news",
      "image": "https://livpromotion.com/og/og-news-v1.png",
      "ogTitle": "【令和7年度】ひろしま協会けんぽ「健康経営認定マーク」を取得しました | リブプロモーション株式会社",
      "ogDescription": "リブプロモーション株式会社は、このたび 全国健康保険協会（協会けんぽ）広島支部が実施する「ひろしま企業健康宣言」に基づく健康経営の取り組みが認められ、「健康経営認定マーク」を取得いたしました ことをご報告いたします。 本認定は、従業員の健康づくりに積極的に取り組む企業を対象に、健康経営の推進や職場環境の整備などの取り組",
      "ogUrl": "https://livpromotion.com/news/q11qu9rk-go",
      "ogType": "article"
    },
    {
      "path": "/news/ar6xh1vnmyb",
      "variant": "news",
      "image": "https://livpromotion.com/og/og-news-v1.png",
      "ogTitle": "福山ルンビニ園様より感謝状をいただきました | リブプロモーション株式会社",
      "ogDescription": "リブプロモーション株式会社は、このたび社会貢献活動への取り組みに対し、 児童養護施設「福山ルンビニ園」様より感謝状をいただきました ことをご報告いたします。 当社では、広島県内の児童養護施設で生活する子どもたちへ本を届ける支援活動を行っており、読書を通じて子どもたちの学びや成長の機会につながることを願い取り組んでおりま",
      "ogUrl": "https://livpromotion.com/news/ar6xh1vnmyb",
      "ogType": "article"
    },
    {
      "path": "/news/j3-nsdkv1rp",
      "variant": "news",
      "image": "https://livpromotion.com/og/og-news-v1.png",
      "ogTitle": "広島新生学園様より感謝状をいただきました【こども未来応援団】 | リブプロモーション株式会社",
      "ogDescription": "リブプロモーション株式会社は、このたび社会貢献活動への取り組みに対し、 児童養護施設「広島新生学園」様より感謝状をいただきました ことをご報告いたします。 当社では、広島県内の児童養護施設で生活する子どもたちに本を届ける取り組みを通じて、子どもたちの学びや成長の機会を応援する活動を行っております。 このたび、その取り組",
      "ogUrl": "https://livpromotion.com/news/j3-nsdkv1rp",
      "ogType": "article"
    },
    {
      "path": "/news/x_q-yi4xt",
      "variant": "news",
      "image": "https://livpromotion.com/og/og-news-v1.png",
      "ogTitle": "福山ルンビニ園様へ書籍を寄贈いたしました | リブプロモーション株式会社",
      "ogDescription": "リブプロモーション株式会社は、このたび社会貢献活動の一環として、 児童養護施設「福山ルンビニ園」様へ書籍を寄贈いたしました ことをご報告いたします。 本取り組みは、広島県内の児童養護施設で生活する子どもたちへ本を届ける活動の一環として実施したものです。読書を通じてさまざまな世界に触れ、子どもたちの興味や可能性を広げるき",
      "ogUrl": "https://livpromotion.com/news/x_q-yi4xt",
      "ogType": "article"
    },
    {
      "path": "/news/56t4o3rvpjp",
      "variant": "news",
      "image": "https://livpromotion.com/og/og-news-v1.png",
      "ogTitle": "仁風園様へ書籍を寄贈いたしました | リブプロモーション株式会社",
      "ogDescription": "リブプロモーション株式会社は、このたび社会貢献活動の一環として、 児童養護施設「仁風園」様へ書籍を寄贈いたしました ことをご報告いたします。 本取り組みは、広島県内の児童養護施設で生活する子どもたちへ本を届ける支援活動の一環として実施しているものです。読書を通じてさまざまな知識や価値観に触れ、子どもたちの興味や可能性を",
      "ogUrl": "https://livpromotion.com/news/56t4o3rvpjp",
      "ogType": "article"
    },
    {
      "path": "/news/qr232_-d_d4b",
      "variant": "news",
      "image": "https://livpromotion.com/og/og-news-v1.png",
      "ogTitle": "光の園摂理の家様、丸石こどもの家様へ書籍を寄贈いたしました | リブプロモーション株式会社",
      "ogDescription": "リブプロモーション株式会社は、このたび社会貢献活動の一環として、 児童養護施設「光の園摂理の家」様と「丸石こどもの家 」様 へ書籍を寄贈いたしました ことをご報告いたします。 本取り組みは、広島県内の児童養護施設で生活する子どもたちに本を届ける活動の一環として実施したものです。読書を通じて新しい知識や価値観に触れ、子ど",
      "ogUrl": "https://livpromotion.com/news/qr232_-d_d4b",
      "ogType": "article"
    },
    {
      "path": "/news/3o375ahqk52w",
      "variant": "news",
      "image": "https://livpromotion.com/og/og-news-v1.png",
      "ogTitle": "救世軍愛光園様および豊浜学園様へ書籍を寄贈いたしました | リブプロモーション株式会社",
      "ogDescription": "リブプロモーション株式会社は、このたび社会貢献活動の一環として、 児童養護施設「救世軍愛光園」様と「豊浜学園」様へ書籍を寄贈いたしました ことをご報告いたします。 本取り組みは、広島県内の児童養護施設で生活する子どもたちへ本を届ける支援活動の一環として実施したものです。子どもたちが本を通じて新しい知識や価値観に触れ、将",
      "ogUrl": "https://livpromotion.com/news/3o375ahqk52w",
      "ogType": "article"
    },
    {
      "path": "/news/4tv-asaldm",
      "variant": "news",
      "image": "https://livpromotion.com/og/og-news-v1.png",
      "ogTitle": "似島学園様へ書籍を寄贈いたしました | リブプロモーション株式会社",
      "ogDescription": "リブプロモーション株式会社は、このたび社会貢献活動の一環として、 児童養護施設「似島学園」様へ書籍を寄贈いたしました ことをご報告いたします。 本取り組みは、広島県内の児童養護施設で生活する子どもたちに本を届ける支援活動の一環として実施したものです。子どもたちが本を通じて新しい知識や価値観に触れ、将来の可能性を広げるき",
      "ogUrl": "https://livpromotion.com/news/4tv-asaldm",
      "ogType": "article"
    },
    {
      "path": "/news/eoe4do-7g2",
      "variant": "news",
      "image": "https://livpromotion.com/og/og-news-v1.png",
      "ogTitle": "広島修道院様へ書籍を寄贈いたしました | リブプロモーション株式会社",
      "ogDescription": "リブプロモーション株式会社は、このたび社会貢献活動の一環として、 児童養護施設「広島修道院」様へ書籍を寄贈いたしました ことをご報告いたします。 本取り組みは、広島県内の児童養護施設で生活する子どもたちへ本を届ける支援活動の一環として実施したものです。子どもたちが本を通じて新しい知識や価値観に触れ、将来の可能性を広げる",
      "ogUrl": "https://livpromotion.com/news/eoe4do-7g2",
      "ogType": "article"
    },
    {
      "path": "/news/dk7bfwrh4c",
      "variant": "news",
      "image": "https://livpromotion.com/og/og-news-v1.png",
      "ogTitle": "子供の家三美園様へ書籍を寄贈いたしました | リブプロモーション株式会社",
      "ogDescription": "リブプロモーション株式会社は、このたび社会貢献活動の一環として、 児童養護施設「子供の家三美園」様へ書籍を寄贈いたしました ことをご報告いたします。 本取り組みは、広島県内の児童養護施設で生活する子どもたちへ本を届ける支援活動の一環として実施したものです。子どもたちが本を通じて新しい知識や価値観に触れ、将来の可能性を広",
      "ogUrl": "https://livpromotion.com/news/dk7bfwrh4c",
      "ogType": "article"
    },
    {
      "path": "/news/a0g0j5lrr2b",
      "variant": "news",
      "image": "https://livpromotion.com/og/og-news-v1.png",
      "ogTitle": "こぶしヶ丘学園様へ書籍を寄贈いたしました | リブプロモーション株式会社",
      "ogDescription": "リブプロモーション株式会社は、このたび社会貢献活動の一環として、 児童養護施設「こぶしヶ丘学園」様へ書籍を寄贈いたしました ことをご報告いたします。 本取り組みは、広島県内の児童養護施設で生活する子どもたちへ本を届ける支援活動の一環として実施したものです。子どもたちが本を通じて新しい知識や価値観に触れ、将来の可能性を広",
      "ogUrl": "https://livpromotion.com/news/a0g0j5lrr2b",
      "ogType": "article"
    },
    {
      "path": "/news/3gsdcn475p",
      "variant": "news",
      "image": "https://livpromotion.com/og/og-news-v1.png",
      "ogTitle": "書籍寄贈プロジェクトにおいてフタバ図書様にご協力いただきました | リブプロモーション株式会社",
      "ogDescription": "「広島の子どもたちに本を届けようプロジェクト」において、地元企業である フタバ図書様 にご協力いただきましたことをご報告いたします。 本プロジェクトは、広島県内の児童養護施設で生活する子どもたちへ本を届けることを目的として実施した取り組みです。子どもたちが読書を通じて新しい世界や価値観に触れ、未来の可能性を広げるきっか",
      "ogUrl": "https://livpromotion.com/news/3gsdcn475p",
      "ogType": "article"
    },
    {
      "path": "/news/ylza9icj8mdp",
      "variant": "news",
      "image": "https://livpromotion.com/og/og-news-v1.png",
      "ogTitle": "広島の児童養護施設の子どもたちへ本を届ける支援プロジェクトを開始 | リブプロモーション株式会社",
      "ogDescription": "リブプロモーション株式会社（本社：広島県広島市、代表取締役：横山貴行）は、広島県内の児童養護施設で暮らす子どもたちに本を届けるクラウドファンディングプロジェクト「広島の子どもたちに本を届けようプロジェクト」を、2025年2月8日より開始しました。 プレスリリースはこちらから→ https://www.value-pre",
      "ogUrl": "https://livpromotion.com/news/ylza9icj8mdp",
      "ogType": "article"
    },
    {
      "path": "/news/bbfr2h-arlk1",
      "variant": "news",
      "image": "https://livpromotion.com/og/og-news-v1.png",
      "ogTitle": "プライバシーマーク（Pマーク）認定取得のお知らせ | リブプロモーション株式会社",
      "ogDescription": "リブプロモーション株式会社（本社：広島県広島市、代表取締役：横山貴行）は、2024年10月4日付で、一般財団法人日本情報経済社会推進協会（JIPDEC）より プライバシーマーク（Pマーク）認定 を取得いたしましたのでお知らせいたします。 プライバシーマーク制度について プライバシーマーク制度とは、日本産業規格 「JIS",
      "ogUrl": "https://livpromotion.com/news/bbfr2h-arlk1",
      "ogType": "article"
    },
    {
      "path": "/news/0l0_th_rp",
      "variant": "news",
      "image": "https://livpromotion.com/og/og-news-v1.png",
      "ogTitle": "令和6年度「ひろしま協会けんぽ健康経営認定マーク」を取得しました | リブプロモーション株式会社",
      "ogDescription": "リブプロモーション株式会社は、このたび 全国健康保険協会（協会けんぽ）広島支部が実施する「ひろしま企業健康宣言」に基づき、令和6年度の「健康経営認定マーク」を取得いたしました のでお知らせいたします。 本認定は、従業員の健康づくりや職場環境の改善など、健康経営の推進に積極的に取り組む企業を対象に付与されるものです。 当",
      "ogUrl": "https://livpromotion.com/news/0l0_th_rp",
      "ogType": "article"
    }
  ]
};

const ORIGIN = "https://livpromotion.com";
const NAME = "リブプロモーション株式会社";
const fixedPaths = [
  "/", "/services", "/recruit", "/company", "/csr", "/governance",
  "/faq", "/contact", "/cases", "/privacy-policy", "/security-policy",
  "/dx-strategy", "/news",
];
const imageNames = [
  "og:image", "og:image:type", "og:image:width", "og:image:height",
  "og:image:alt", "twitter:image", "twitter:image:alt",
];
const hostile = '</script><script>evil</script> 日本語😀 & < > " \' $& $$ $` $\' \u2028 \u2029';
const template = readFileSync(new URL("../client/index.html", import.meta.url), "utf8");

// Independent baseline escaping: expectations must not merely reuse the SUT.
function escaped(value: unknown): string {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function serialized(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}
function attrs(tag: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const match of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
    result[match[1]!] = match[2] ?? match[3]!;
  }
  return result;
}
function metaTags(html: string): Array<Record<string, string>> {
  return Array.from(html.matchAll(/<meta\b[^>]*>/gi), match => attrs(match[0]));
}
function expectMeta(html: string, name: string, value: unknown): void {
  const attribute = name.startsWith("og:") ? "property" : "name";
  const matching = metaTags(html).filter(tag => tag.name === name || tag.property === name);
  expect(matching, `exactly one ${name}`).toHaveLength(1);
  expect(matching[0]?.[attribute]).toBe(name);
  expect(matching[0]?.content).toBe(escaped(value));
}
function canonicalUrls(html: string): Array<string | undefined> {
  return Array.from(html.matchAll(/<link\b[^>]*>/gi), match => attrs(match[0]))
    .filter(tag => tag.rel === "canonical").map(tag => tag.href);
}
function expectNoDuplicateTags(html: string): void {
  const names = metaTags(html).map(tag => tag.name || tag.property).filter(Boolean);
  expect(new Set(names).size, "SSR meta duplicate count must be zero").toBe(names.length);
  expect(Array.from(html.matchAll(/<title\b[^>]*>/gi))).toHaveLength(1);
  expect(metaTags(html).some(tag => ["twitter:site", "twitter:creator", "author"]
    .includes(tag.name || tag.property || ""))).toBe(false);
}
function imageFor(variant: Variant): OgImage {
  const asset = manifest.assets.find(item => item.key === variant);
  if (!asset) throw new Error(`Missing fixture asset ${variant}`);
  return {
    url: ORIGIN + asset.destination, type: "image/png",
    width: asset.width, height: asset.height, alt: asset.alt,
  };
}
function expectImage(html: string, image: OgImage): void {
  expectMeta(html, "og:image", image.url);
  expectMeta(html, "og:image:type", image.type);
  expectMeta(html, "og:image:width", image.width);
  expectMeta(html, "og:image:height", image.height);
  expectMeta(html, "og:image:alt", image.alt);
  expectMeta(html, "twitter:image", image.url);
  expectMeta(html, "twitter:image:alt", image.alt);
  expectMeta(html, "twitter:card", "summary_large_image");
  expect(metaTags(html).filter(tag => imageNames.includes(tag.name || tag.property || "")))
    .toHaveLength(7);
}
function expectNoImage(html: string): void {
  expect(metaTags(html).filter(tag => /^(og:image|twitter:image)(:|$)/
    .test(tag.name || tag.property || ""))).toEqual([]);
  expectMeta(html, "twitter:card", "summary");
  expectNoDuplicateTags(html);
}
function articleFor(entry: Manifest["mapping"][number]): NewsItem | undefined {
  if (entry.ogType !== "article") return;
  return {
    id: entry.path.slice("/news/".length),
    title: entry.ogTitle.slice(0, -` | ${NAME}`.length),
    category: "お知らせ", body: `<p>${entry.ogDescription}</p>`,
    createdAt: "2025-01-01T00:00:00Z", publishedAt: "2026-01-31T16:30:00Z",
    updatedAt: "2026-02-02T00:10:11Z", revisedAt: "",
  };
}
function graphScripts(html: string): string[] {
  return Array.from(html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi))
    .filter(match => attrs(match[1]!).type === "application/ld+json")
    .map(match => match[2]!);
}

// These are runtime tests against the real exports. Missing implementation fails;
// there are no mocked implementations, stubs, skips or network-dependent probes.
describe("OGP preview: frozen manifest and exact public mapping", () => {
  it("has the original 4 assets, 13 fixed routes and 23 published article fixtures", () => {
    expect(manifest.version).toBe(1);
    expect(manifest.checkpoint).toBe("39414859b4eddbbdcba89ee06a6e05ebbb4e4173");
    expect(manifest.assets.map(asset => asset.key)).toEqual(["default", "services", "faq", "news"]);
    expect(manifest.mapping).toHaveLength(36);
    expect(new Set(manifest.mapping.map(entry => entry.path)).size).toBe(36);
    expect(manifest.mapping.filter(entry => entry.ogType === "website").map(entry => entry.path))
      .toEqual(fixedPaths);
    expect(manifest.mapping.filter(entry => entry.ogType === "article")).toHaveLength(23);
    expect(site.PAGE_ROUTES.filter(route => route.indexable && !route.path.includes(":"))
      .map(route => route.path)).toEqual(fixedPaths);
  });

  it("exports only the four exact image records from manifest v1", () => {
    expect(site).toHaveProperty("OG_IMAGES");
    expect(site.OG_IMAGES).toEqual({
      default: imageFor("default"), services: imageFor("services"),
      faq: imageFor("faq"), news: imageFor("news"),
    });
    expect(site.SITE_ORIGIN).toBe(ORIGIN);
    expect(site.SITE_NAME).toBe(NAME);
  });

  it.each(manifest.mapping)("preserves every pre-OGP metadata value for $path", entry => {
    const { ogImage: _image, ...existing } = site.metaForPath(entry.path, articleFor(entry));
    expect(existing).toEqual({
      title: entry.ogTitle, description: entry.ogDescription,
      canonicalPath: entry.path, ogType: entry.ogType, noindex: false,
    });
  });

  it.each(manifest.mapping)("keeps title/description/canonical/type and image exact for $path", entry => {
    const meta = site.metaForPath(entry.path, articleFor(entry));
    expect(meta).toEqual({
      title: entry.ogTitle, description: entry.ogDescription,
      canonicalPath: entry.path, ogType: entry.ogType, noindex: false,
      ogImage: imageFor(entry.variant),
    });
    const html = buildHeadTags(meta);
    expect(html).toContain(`<title>${escaped(entry.ogTitle)}</title>`);
    expectMeta(html, "description", entry.ogDescription);
    expectMeta(html, "og:title", entry.ogTitle);
    expectMeta(html, "og:description", entry.ogDescription);
    expectMeta(html, "og:url", entry.ogUrl);
    expectMeta(html, "og:type", entry.ogType);
    expectMeta(html, "og:locale", "ja_JP");
    expectMeta(html, "og:site_name", NAME);
    expectMeta(html, "twitter:title", entry.ogTitle);
    expectMeta(html, "twitter:description", entry.ogDescription);
    expectMeta(html, "robots", "index, follow");
    expect(canonicalUrls(html)).toEqual([escaped(entry.ogUrl)]);
    expectImage(html, imageFor(entry.variant));
    expectNoDuplicateTags(html);
  });

  it.each(manifest.mapping)("strips hostile query parameters without changing $path metadata", entry => {
    const clean = site.metaForPath(entry.path, articleFor(entry));
    const query = '?utm_source=日本語😀&q="</head><script>query-evil</script>&nested=x?y';
    const meta = site.metaForPath(entry.path + query, articleFor(entry));
    expect(meta).toEqual(clean);
    const head = buildHeadTags(meta);
    expect(canonicalUrls(head)).toEqual([entry.ogUrl]);
    expect(head).not.toContain("utm_source");
    expect(head).not.toContain("query-evil");
    expectImage(head, imageFor(entry.variant));
  });
});

describe("OGP preview: existing classification and excluded-page guards", () => {
  it.each([
    { path: "/media", title: `メディア・取材情報 | ${NAME}`, description: "リブプロモーションのメディア・取材関連情報。", canonicalPath: "/media" },
    { path: "/interview-topics/Known_ID-1", title: `取材テーマ | ${NAME}`, description: "リブプロモーションの取材テーマ詳細。", canonicalPath: "/interview-topics/Known_ID-1" },
  ])("keeps the existing non-indexable metadata without images for $path", entry => {
    const { path, ...expected } = entry;
    const meta = site.metaForPath(path);
    expect(meta).toEqual({ ...expected, ogType: "website", noindex: true });
    expect(meta.ogImage).toBeUndefined();
    expectNoImage(buildHeadTags(meta));
  });

  it.each([
    "/404", "/unknown-page", "/api", "/api/trpc/publicCms", "/llms.txt",
    "/og/og-default-v1.png", "/service", "/news/", "/news/a/b",
    "/news/%E6%97%A5%E6%9C%AC%E8%AA%9E", "/news/%ZZ", "/news/a%2Fb",
  ])("does not expand public scope or attach images for %s", path => {
    const meta = site.metaForPath(path);
    expect(meta).toEqual({
      title: `ページが見つかりません | ${NAME}`,
      description: "指定されたページは見つかりませんでした。",
      noindex: true, notFound: true,
    });
    expect(meta.ogImage).toBeUndefined();
    const html = buildHeadTags(meta);
    expectNoImage(html);
    expect(canonicalUrls(html)).toEqual([]);
    expectMeta(html, "robots", "noindex, follow");
  });

  it.each([...fixedPaths, "/news/published_ID-1"])("missing=true overrides public image selection for %s", path => {
    const meta = site.metaForPath(path, { title: "stale published DTO", body: "stale" }, true);
    expect(meta.noindex).toBe(true);
    expect(meta.notFound).toBe(true);
    expect(meta.canonicalPath).toBeUndefined();
    expect(meta.ogImage).toBeUndefined();
    expectNoImage(buildHeadTags(meta));
  });

  it.each([
    { label: "noindex", noindex: true, notFound: false },
    { label: "notFound", noindex: false, notFound: true },
    { label: "both", noindex: true, notFound: true },
  ])("rejects injected/stale ogImage when $label is true", ({ noindex, notFound }) => {
    const graph: JsonLdGraph = { "@context": "https://schema.org", "@graph": [] };
    const meta: HeadMeta = {
      ...site.metaForPath("/services"), noindex, notFound,
      ogImage: imageFor("services"), structuredData: graph,
    };
    expectNoImage(buildHeadTags(meta));
    const html = composeHtml(template, "<main>unchanged</main>", meta, {});
    expectNoImage(html);
    expect(graphScripts(html)).toEqual([]);
    expectMeta(html, "robots", "noindex, follow");
  });

  it("retains summary when an otherwise public HeadMeta has no image", () => {
    const meta: HeadMeta = { title: "既存title", description: "既存description", canonicalPath: "/company" };
    expectNoImage(buildHeadTags(meta));
    expect(canonicalUrls(buildHeadTags(meta))).toEqual([ORIGIN + "/company"]);
  });

  it("preserves legacy query redirect and encoded case-sensitive article IDs", () => {
    expect(redirectForPath("/service?utm=x?y&lang=日本語")).toBe("/services?utm=x?y&lang=日本語");
    const meta = site.metaForPath("/news/%50ublished_ID-1?tracking=yes", { title: "記事", body: "本文" });
    expect(meta.canonicalPath).toBe("/news/Published_ID-1");
    expect(meta.ogType).toBe("article");
    expect(meta.ogImage).toEqual(imageFor("news"));
  });
});

describe("OGP preview: Unicode, head escaping and existing article prose", () => {
  it("retains title trimming, body precedence, whitespace collapse and 160 Unicode code points", () => {
    const prose = "😀日本語".repeat(60);
    const meta = site.metaForPath("/news/Unicode_ID", {
      title: '  日本語😀 & "引用"  ', body: `<p>  ${prose}</p><p> 続き </p>`, description: "must not replace body",
    });
    expect(meta.title).toBe(`日本語😀 & "引用" | ${NAME}`);
    expect(meta.description).toBe(Array.from(prose + " 続き").slice(0, 160).join(""));
    expect(Array.from(meta.description)).toHaveLength(160);
    expect(meta.ogImage).toEqual(imageFor("news"));
    expectMeta(buildHeadTags(meta), "twitter:title", meta.title);
    const fallback = site.metaForPath("/news/fallback", { title: " ", body: "", description: " <p>説明\n  本文</p> " });
    expect(fallback.title).toBe(`お知らせ | ${NAME}`);
    expect(fallback.description).toBe("説明 本文");
  });

  it("escapes every image attribute, including stringified type/width/height", () => {
    // Deliberately violate the compile-time literals to exercise the HTML trust boundary.
    const image = {
      url: `https://livpromotion.com/og/test.png?q=${hostile}`,
      type: `image/png${hostile}`, width: `1200${hostile}`,
      height: `630${hostile}`, alt: hostile,
    } as unknown as OgImage;
    const meta: HeadMeta = {
      title: `title ${hostile}`, description: `description ${hostile}`,
      canonicalPath: `/news/ID?q=${hostile}`, ogType: "article", ogImage: image,
    };
    const html = buildHeadTags(meta);
    expectImage(html, image);
    expectMeta(html, "og:title", meta.title);
    expectMeta(html, "og:description", meta.description);
    expectMeta(html, "og:url", ORIGIN + meta.canonicalPath);
    expect(canonicalUrls(html)).toEqual([escaped(ORIGIN + meta.canonicalPath)]);
    expect(html).toContain(`<title>${escaped(meta.title)}</title>`);
    expect(html).not.toContain("<script>");
    expectNoDuplicateTags(html);
    expect(escapeHtml(hostile)).toBe(escaped(hostile));
  });
});

describe("OGP preview: real-template SSR and exact unchanged JSON-LD/state", () => {
  it.each(manifest.mapping)("composes one graph/state and zero duplicate SSR tags for $path", entry => {
    const article = articleFor(entry);
    const meta = site.metaForPath(entry.path, article);
    const { ogImage: _image, ...beforeImageMeta } = meta;
    const graph = buildStructuredData(entry.path, meta, article);
    expect(graph).toBeDefined();
    expect(graph).toEqual(buildStructuredData(entry.path, beforeImageMeta, article));
    const graphBefore = JSON.stringify(graph);
    const head: HeadMeta = { ...meta, structuredData: graph };
    const state = { article: article ?? null, hostile, amount: BigInt(1200), when: new Date("2026-02-02T00:00:00Z") };
    const body = "<main>既存本文 $$50 $&amp; $` $'</main>";
    const html = composeHtml(template, body, head, state);
    expectNoDuplicateTags(html);
    expect(html).toContain(body);
    expect(html).not.toContain("<!--app-head-->");
    expect(html).not.toContain("<!--app-html-->");
    expect(canonicalUrls(html)).toEqual([entry.ogUrl]);
    const scripts = graphScripts(html);
    expect(scripts).toHaveLength(1);
    expect(scripts[0]).toBe(serialized(graph));
    expect(JSON.parse(scripts[0]!)).toEqual(graph);
    expect(JSON.stringify(graph)).toBe(graphBefore);
    expect(Array.from(html.matchAll(/\bid=["']site-structured-data["']/g))).toHaveLength(1);
    const parsedGraph = JSON.parse(scripts[0]!) as JsonLdGraph;
    expect(parsedGraph["@graph"].filter(node => node["@type"] === "Organization")).toHaveLength(1);
    expect(parsedGraph["@graph"].filter(node => node["@type"] === "WebSite")).toHaveLength(1);
    expect(scripts[0]).not.toContain("/og/");
    expect(html.match(/window\.__RQ_STATE__=/g)).toHaveLength(1);
    const stateMatch = html.match(/<script>window\.__RQ_STATE__=([\s\S]*?);<\/script>/);
    expect(stateMatch).not.toBeNull();
    expect(stateMatch![1]).toBe(serialized(superjson.serialize(state)));
    expect(superjson.deserialize(JSON.parse(stateMatch![1]!))).toEqual(state);
    expect(stateMatch![1]).not.toMatch(/<|\u2028|\u2029/);
    expect(html).not.toContain("</script><script>evil");
    expect((html.match(/<script\b/gi) || []).length)
      .toBe((template.match(/<script\b/gi) || []).length + 2);
    expectImage(html, imageFor(entry.variant));
  });

  it("round-trips hostile graph strings byte-exactly without image information entering JSON-LD", () => {
    const graph: JsonLdGraph = {
      "@context": "https://schema.org",
      "@graph": [{ "@type": "WebPage", "@id": ORIGIN + "/#webpage", name: hostile }],
    };
    const before = JSON.stringify(graph);
    const meta: HeadMeta = { ...site.metaForPath("/"), structuredData: graph };
    const output = composeHtml(template, "<main>$& $$ $` $'</main>", meta, { hostile });
    expect(graphScripts(output)).toEqual([serialized(graph)]);
    expect(JSON.parse(graphScripts(output)[0]!)).toEqual(graph);
    expect(JSON.stringify(graph)).toBe(before);
    expect(graphScripts(output)[0]).not.toMatch(/<|\u2028|\u2029/);
    expectImage(output, imageFor("default"));
    expectNoDuplicateTags(output);
  });
});

describe("OGP preview: supplied PNG files on disk", () => {
  it.each(manifest.assets)("keeps exact bytes, SHA256, PNG signature and 1200x630 IHDR for $file", asset => {
    expect(asset.destination).toBe(`/og/${asset.file}`);
    const bytes = readFileSync(new URL(`../client/public${asset.destination}`, import.meta.url));
    expect(bytes.byteLength).toBe(asset.bytes);
    expect(createHash("sha256").update(bytes).digest("hex")).toBe(asset.sha256);
    expect(Array.from(bytes.subarray(0, 8))).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
    expect(bytes.readUInt32BE(8)).toBe(13);
    expect(bytes.toString("ascii", 12, 16)).toBe("IHDR");
    expect(bytes.readUInt32BE(16)).toBe(1200);
    expect(bytes.readUInt32BE(20)).toBe(630);
    expect(bytes.readUInt32BE(16)).toBe(asset.width);
    expect(bytes.readUInt32BE(20)).toBe(asset.height);
  });
});
