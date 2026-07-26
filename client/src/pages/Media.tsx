/**
 * Media Page — Precision White design
 * メディア向け：プレスリリース・取材・JV・SNS連携
 * AEO: NewsArticle, Organization sameAs
 */
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";
import { ExternalLink, Download, Mail, Youtube, FileText, Mic, BookOpen, Twitter, Instagram } from "lucide-react";
import { Link } from "wouter";

const pressReleases = [
  { date: "2026.07.01", title: "展示会営業支援サービス「ブース集客パッケージ」の提供開始について", source: "PR TIMES", url: "#" },
  { date: "2026.05.15", title: "健康経営優良法人2026に認定されました", source: "PR TIMES", url: "#" },
  { date: "2026.03.10", title: "広島市内の児童養護施設へ学習教材を寄贈しました", source: "PR TIMES", url: "#" },
  { date: "2025.12.01", title: "プライバシーマーク（Pマーク）を取得しました", source: "PR TIMES", url: "#" },
];

const mediaAppearances = [
  { date: "2026.06.20", title: "「展示会で成果を出す営業術」中国新聞 掲載", type: "新聞" },
  { date: "2026.04.05", title: "ビジネスメディア『Sales Hack』インタビュー掲載", type: "Webメディア" },
  { date: "2026.02.18", title: "広島FM「ビジネスの時間」出演", type: "ラジオ" },
];

const snsPlatforms = [
  { name: "YouTube", handle: "@livpromotion", url: "https://www.youtube.com/@livpromotion", icon: Youtube, desc: "営業ノウハウ・展示会支援の解説動画を配信" },
  { name: "note", handle: "livpromotion", url: "https://note.com/livpromotion", icon: BookOpen, desc: "代表コラム・営業思考・事業の裏側を発信" },
  { name: "Voicy", handle: "リブプロモーション", url: "https://voicy.jp/channel/livpromotion", icon: Mic, desc: "毎朝5分の営業ラジオ" },
  { name: "X (Twitter)", handle: "@livpromotion", url: "https://twitter.com/livpromotion", icon: Twitter, desc: "日々の気づき・営業ヒントをリアルタイム発信" },
  { name: "Instagram", handle: "@livpromotion", url: "https://www.instagram.com/livpromotion", icon: Instagram, desc: "社内の様子・イベントレポートを発信" },
];

export default function Media() {
  return (
    <div className="min-h-screen bg-white font-['Noto_Sans_JP',sans-serif]">
      <Header />

      {/* Hero */}
      <section className="pt-[72px] bg-[#F7F7F7] border-b border-[#E0E0E0]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16 lg:py-24">
          <p className="text-[11px] font-bold tracking-[0.2em] text-[#C8102E] mb-3">MEDIA & PRESS</p>
          <h1 className="text-[32px] lg:text-[48px] font-bold text-[#1A1A1A] leading-tight mb-4">
            メディア・取材の方へ
          </h1>
          <p className="text-[15px] text-[#555] max-w-2xl leading-relaxed">
            取材・掲載・登壇のご依頼、業務提携のご相談はこちらからお気軽にお問い合わせください。
            プレスキットのダウンロードもご利用いただけます。
          </p>
        </div>
      </section>

      {/* Press Kit Download */}
      <section className="py-16 lg:py-20 border-b border-[#E0E0E0]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
          <SectionHeading en="PRESS KIT" ja="プレスキット" />
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { title: "会社概要PDF", desc: "会社情報・事業内容・代表プロフィールをまとめたPDF", icon: FileText },
              { title: "ロゴ素材", desc: "各種フォーマット（PNG/SVG）のロゴデータ一式", icon: Download },
              { title: "代表プロフィール", desc: "代表者の経歴・プロフィール写真・略歴テキスト", icon: FileText },
            ].map((item) => (
              <div key={item.title} className="border border-[#E0E0E0] p-6 hover:border-[#C8102E] transition-colors group cursor-pointer">
                <item.icon size={24} className="text-[#C8102E] mb-4" />
                <h3 className="text-[16px] font-bold text-[#1A1A1A] mb-2">{item.title}</h3>
                <p className="text-[13px] text-[#666] leading-relaxed mb-4">{item.desc}</p>
                <span className="text-[12px] font-bold text-[#C8102E] tracking-widest flex items-center gap-1 group-hover:gap-2 transition-all">
                  ダウンロード <Download size={12} />
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Press Releases */}
      <section className="py-16 lg:py-20 bg-[#F7F7F7] border-b border-[#E0E0E0]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
          <SectionHeading en="PRESS RELEASE" ja="プレスリリース" />
          <div className="mt-10 space-y-0">
            {pressReleases.map((pr, i) => (
              <a
                key={i}
                href={pr.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-6 py-5 border-b border-[#E0E0E0] hover:bg-white transition-colors px-2 group"
              >
                <span className="text-[12px] text-[#888] font-mono whitespace-nowrap pt-0.5">{pr.date}</span>
                <span className="text-[11px] font-bold tracking-widest text-[#C8102E] bg-[#FFF0F0] px-2 py-0.5 whitespace-nowrap">{pr.source}</span>
                <span className="text-[14px] text-[#1A1A1A] group-hover:text-[#C8102E] transition-colors flex-1">{pr.title}</span>
                <ExternalLink size={14} className="text-[#999] mt-0.5 shrink-0" />
              </a>
            ))}
          </div>
          <div className="mt-8">
            <a href="https://prtimes.jp" target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[13px] font-bold text-[#C8102E] hover:underline">
              PR TIMESで全リリースを見る <ExternalLink size={12} />
            </a>
          </div>
        </div>
      </section>

      {/* Media Appearances */}
      <section className="py-16 lg:py-20 border-b border-[#E0E0E0]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
          <SectionHeading en="MEDIA APPEARANCES" ja="メディア掲載・出演実績" />
          <div className="mt-10 space-y-0">
            {mediaAppearances.map((m, i) => (
              <div key={i} className="flex items-start gap-6 py-5 border-b border-[#E0E0E0]">
                <span className="text-[12px] text-[#888] font-mono whitespace-nowrap pt-0.5">{m.date}</span>
                <span className="text-[11px] font-bold tracking-widest text-[#555] bg-[#F0F0F0] px-2 py-0.5 whitespace-nowrap">{m.type}</span>
                <span className="text-[14px] text-[#1A1A1A] flex-1">{m.title}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SNS Platforms */}
      <section className="py-16 lg:py-20 bg-[#F7F7F7] border-b border-[#E0E0E0]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
          <SectionHeading en="SOCIAL MEDIA" ja="SNS・メディア発信" />
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {snsPlatforms.map((sns) => (
              <a
                key={sns.name}
                href={sns.url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white border border-[#E0E0E0] p-6 hover:border-[#C8102E] hover:shadow-sm transition-all group"
              >
                <div className="flex items-center gap-3 mb-3">
                  <sns.icon size={20} className="text-[#C8102E]" />
                  <span className="text-[15px] font-bold text-[#1A1A1A]">{sns.name}</span>
                </div>
                <p className="text-[12px] text-[#888] mb-1">{sns.handle}</p>
                <p className="text-[13px] text-[#555] leading-relaxed">{sns.desc}</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* JV / Partnership */}
      <section className="py-16 lg:py-20 border-b border-[#E0E0E0]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
          <SectionHeading en="JOINT VENTURE" ja="業務提携・JVのご相談" />
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <div>
              <p className="text-[15px] text-[#444] leading-[2] mb-6">
                リブプロモーションは、展示会営業支援・セールスプロモーション・人材育成の領域において、
                共に市場を開拓するパートナー企業・個人事業主を募集しています。
              </p>
              <h3 className="text-[14px] font-bold text-[#1A1A1A] mb-4">求めるパートナー像</h3>
              <ul className="space-y-3">
                {[
                  "展示会・イベント運営の実績を持つ企業・個人",
                  "営業研修・人材育成事業を展開している企業",
                  "地方中小企業の販路開拓を支援したい企業",
                  "当社サービスを代理販売・紹介したい方",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[14px] text-[#444]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C8102E] mt-2 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-[#F7F7F7] p-8 border-l-4 border-[#C8102E]">
              <p className="text-[13px] font-bold tracking-[0.1em] text-[#C8102E] mb-2">JV・業務提携のお問い合わせ</p>
              <p className="text-[14px] text-[#444] leading-relaxed mb-6">
                まずはお気軽にご連絡ください。秘密保持契約（NDA）の締結後、詳細をご説明いたします。
              </p>
              <Link href="/contact">
                <button className="bg-[#C8102E] text-white text-[13px] font-bold tracking-[0.08em] px-8 py-3 hover:bg-[#A00D24] active:scale-[0.97] transition-all duration-200 flex items-center gap-2">
                  <Mail size={14} />
                  業務提携について相談する
                </button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Contact for Media */}
      <section className="py-16 lg:py-20 bg-[#1A1A1A]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 text-center">
          <p className="text-[11px] font-bold tracking-[0.2em] text-[#C8102E] mb-3">PRESS INQUIRY</p>
          <h2 className="text-[28px] lg:text-[36px] font-bold text-white mb-4">取材・掲載のご依頼</h2>
          <p className="text-[14px] text-[#aaa] mb-8 max-w-lg mx-auto leading-relaxed">
            インタビュー・コメント提供・登壇・寄稿など、メディア関連のご依頼はお問い合わせフォームの
            「取材・メディア掲載」よりご連絡ください。
          </p>
          <Link href="/contact">
            <button className="border border-white text-white text-[13px] font-bold tracking-[0.08em] px-10 py-3.5 hover:bg-white hover:text-[#1A1A1A] active:scale-[0.97] transition-all duration-200">
              取材のお問い合わせはこちら
            </button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
