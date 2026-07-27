import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";
import { useState, useEffect } from "react";
import { fetchNewsByCategory, type NewsItem } from "@/lib/microcms";
import { Link } from "wouter";
import { ArrowRight, Calendar } from "lucide-react";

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
        <div className="bg-[#F7F7F7] py-16">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <SectionHeading en="SOCIAL CONTRIBUTION" ja="みらい創出活動" />
            <p className="mt-4 text-[14px] text-[#666] max-w-[700px] leading-relaxed">
              リブプロモーションは、事業活動を通じた未来の社会にむけた活動を重要な経営方針の一つとして位置づけています。
            </p>
          </div>
        </div>

        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16">
          {/* 固定コンテンツカード */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="border border-[#E0E0E0] overflow-hidden hover:shadow-lg transition-shadow">
              <div className="bg-[#C8102E] px-6 py-4">
                <span className="text-[11px] font-bold tracking-[0.15em] text-white">CHARITY</span>
              </div>
              <div className="p-8">
                <h3 className="text-[18px] font-bold text-[#3D3D3D] mb-4">児童養護施設への書籍寄贈</h3>
                <p className="text-[14px] text-[#666] leading-relaxed mb-4">
                  「こども未来応援団」の一環として、広島県内の児童養護施設に書籍を寄贈しています。子どもたちの学びと夢を応援するため、継続的に実施しています。
                </p>
                <div className="bg-[#F7F7F7] p-4 mt-4">
                  <p className="text-[12px] text-[#999] mb-1">感謝状受領</p>
                  <p className="text-[13px] text-[#3D3D3D] font-medium">施設より感謝状を受領しています</p>
                </div>
              </div>
            </div>
            <div className="border border-[#E0E0E0] overflow-hidden hover:shadow-lg transition-shadow">
              <div className="bg-[#3D3D3D] px-6 py-4">
                <span className="text-[11px] font-bold tracking-[0.15em] text-white">HEALTH MANAGEMENT</span>
              </div>
              <div className="p-8">
                <h3 className="text-[18px] font-bold text-[#3D3D3D] mb-4">ひろしま健康経営への取り組み</h3>
                <p className="text-[14px] text-[#666] leading-relaxed mb-4">
                  協会けんぽ「ひろしま健康経営」健康づくり優良事業所として認定されています。従業員の心身の健康を守り、活き活きと働ける職場環境の実現に取り組んでいます。
                </p>
                <div className="bg-[#F7F7F7] p-4 mt-4">
                  <p className="text-[12px] text-[#999] mb-1">認定</p>
                  <p className="text-[13px] text-[#3D3D3D] font-medium">ひろしま健康経営 健康づくり優良事業所（令和7年度）</p>
                </div>
              </div>
            </div>
          </div>

          {/* microCMS「社会活動」カテゴリ記事一覧 */}
          <div className="mt-16">
            <div className="flex items-center justify-between mb-6 border-b border-[#E8E8E8] pb-4">
              <h2 className="text-[18px] font-bold text-[#1A1A1A] tracking-tight">
                活動報告
                <span className="ml-3 text-[11px] font-normal text-[#999] tracking-normal">microCMS「社会活動」カテゴリより自動取得</span>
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
                <p className="text-[13px] text-[#999]">
                  現在、社会活動の活動報告はありません。
                </p>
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
        </div>
      </main>
      <Footer />
    </div>
  );
}
