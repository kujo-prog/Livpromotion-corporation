import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useState, useEffect } from "react";
import { fetchNewsByCategory, type NewsItem } from "@/lib/microcms";
import { Link } from "wouter";
import { ArrowRight, Calendar, ExternalLink } from "lucide-react";

const CSR_HERO_IMAGE = "/manus-storage/csr-classroom_2bb5ab11.jpg";
const CSR_FUTABA_IMAGE = "/manus-storage/csr-futaba_950f6e4f.jpg";
const CSR_THANKYOU_IMAGE = "/manus-storage/csr-thankyou_5f31bf1e.jpg";

export default function Csr() {
  const [articles, setArticles] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNewsByCategory("社会活動", 20)
      .then((res) => setArticles(res.contents))
      .catch(() => setArticles([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pt-[72px]">

        {/* ===== ファーストビュー：フルブリードヒーロー ===== */}
        <div className="relative w-full h-[60vh] min-h-[400px] max-h-[640px] overflow-hidden">
          {/* 背景画像 */}
          <img
            src={CSR_HERO_IMAGE}
            alt="みらい創出活動 — 教室での活動風景"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          {/* グラデーションオーバーレイ */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
          {/* テキストコンテンツ */}
          <div className="relative z-10 h-full flex flex-col justify-end pb-12 px-8 lg:px-16 max-w-[1280px] mx-auto w-full">
            <p className="text-[11px] font-bold tracking-[0.25em] text-[#C8102E] mb-3 uppercase">
              Social Contribution
            </p>
            <h1 className="text-[36px] md:text-[52px] font-black text-white leading-tight mb-4">
              みらい創出活動
            </h1>
            <p className="text-[14px] md:text-[16px] text-white/80 max-w-[520px] leading-relaxed">
              リブプロモーションは、事業活動を通じた<br className="hidden md:block" />
              未来の社会に向けた活動を重要な経営方針の一つとして位置づけています。
            </p>
          </div>
        </div>

        {/* ===== 活動紹介カード ===== */}
        <div className="bg-[#F7F7F7] py-16">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

              {/* カード1：書籍寄贈 */}
              <div className="bg-white border border-[#E0E0E0] overflow-hidden hover:shadow-xl transition-shadow group">
                <div className="relative overflow-hidden aspect-[16/9]">
                  <img
                    src={CSR_FUTABA_IMAGE}
                    alt="地元本屋さんの協力で書籍を選定"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-[#C8102E] text-white text-[10px] font-bold px-3 py-1 tracking-[0.1em]">
                    CHARITY
                  </div>
                </div>
                <div className="p-7">
                  <h3 className="text-[18px] font-bold text-[#1A1A1A] mb-3">児童養護施設への書籍寄贈</h3>
                  <p className="text-[13px] text-[#666] leading-relaxed mb-4">
                    「こども未来応援団」の一環として、広島県内の児童養護施設に書籍を寄贈しています。地元書店フタバ図書さんのご協力のもと、プロの目で選んだ本を子どもたちへお届けしています。
                  </p>
                  <div className="bg-[#F7F7F7] px-4 py-3 border-l-2 border-[#C8102E]">
                    <p className="text-[11px] text-[#999] mb-0.5">感謝状受領</p>
                    <p className="text-[13px] text-[#3D3D3D] font-medium">施設より感謝状を受領しています</p>
                  </div>
                </div>
              </div>

              {/* カード2：ありがとうの声 */}
              <div className="bg-white border border-[#E0E0E0] overflow-hidden hover:shadow-xl transition-shadow group">
                <div className="relative overflow-hidden aspect-[16/9]">
                  <img
                    src={CSR_THANKYOU_IMAGE}
                    alt="たくさんのありがとうをもらいました"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-[#3D3D3D] text-white text-[10px] font-bold px-3 py-1 tracking-[0.1em]">
                    VOICES
                  </div>
                </div>
                <div className="p-7">
                  <h3 className="text-[18px] font-bold text-[#1A1A1A] mb-3">たくさんの「ありがとう」をもらいました</h3>
                  <p className="text-[13px] text-[#666] leading-relaxed mb-4">
                    皆さんからいただいたご支援のおかげで、子供たちから後日たくさんの感謝の手作りの手紙が届きました。子どもたちの笑顔が私たちの活動の原動力です。
                  </p>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* ===== プレスリリースバナー ===== */}
        <div className="border-y border-[#E0E0E0] bg-white">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-8">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-8">
              <div className="shrink-0">
                <span className="inline-block bg-[#1A1A1A] text-white text-[10px] font-bold px-3 py-1 tracking-[0.15em] uppercase">
                  Press Release
                </span>
              </div>
              <div className="flex-1">
                <p className="text-[11px] text-[#999] mb-1">2025年2月8日 — Value Press</p>
                <p className="text-[14px] font-bold text-[#1A1A1A] leading-snug">
                  広島の児童養護施設の子どもたちに"自分だけの本"を<br className="hidden md:block" />
                  <span className="font-normal text-[12px] text-[#666]">～600人の子どもたちの夢を広げる読書支援プロジェクト始動～</span>
                </p>
              </div>
              <a
                href="https://www.value-press.com/pressrelease/351210"
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 flex items-center gap-1.5 text-[12px] font-bold text-[#C8102E] hover:underline"
              >
                プレスリリースを読む <ExternalLink size={12} />
              </a>
            </div>
          </div>
        </div>

        {/* ===== microCMS「社会活動」カテゴリ記事一覧 ===== */}
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16">
          <div className="flex items-center justify-between mb-6 border-b border-[#E8E8E8] pb-4">
            <h2 className="text-[20px] font-bold text-[#1A1A1A] tracking-tight">
              活動報告
            </h2>
            <Link href="/news">
              <span className="text-[12px] text-[#C8102E] font-bold flex items-center gap-1 hover:gap-2 transition-all">
                お知らせ一覧 <ArrowRight size={12} />
              </span>
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-[#F0F0F0] animate-pulse" />
              ))}
            </div>
          ) : articles.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-[#E0E0E0]">
              <p className="text-[13px] text-[#999]">現在、社会活動の活動報告はありません。</p>
              <p className="text-[12px] text-[#BBB] mt-1">
                microCMSのお知らせにカテゴリ「社会活動」で記事を投稿すると、ここに自動表示されます。
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E8E8E8] border-t border-b border-[#E8E8E8]">
              {articles.map((article) => (
                <Link key={article.id} href={`/news/${article.id}`}>
                  <div className="flex items-center gap-4 py-4 hover:bg-[#F7F7F7] px-2 -mx-2 transition-colors cursor-pointer group">
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Calendar size={12} className="text-[#999]" />
                      <span className="text-[12px] text-[#999] w-[90px]">
                        {new Date(article.publishedAt).toLocaleDateString("ja-JP", {
                          year: "numeric",
                          month: "2-digit",
                          day: "2-digit",
                        })}
                      </span>
                    </div>
                    <span className="inline-block bg-[#C8102E] text-white text-[10px] font-bold px-2 py-0.5 shrink-0">
                      社会活動
                    </span>
                    <span className="text-[13px] text-[#333] group-hover:text-[#C8102E] transition-colors flex-1 truncate">
                      {article.title}
                    </span>
                    <ArrowRight size={12} className="text-[#CCC] group-hover:text-[#C8102E] shrink-0 transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

      </main>
      <Footer />
    </div>
  );
}
