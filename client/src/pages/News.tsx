/**
 * News Page — ニュース一覧
 */
import { useEffect, useState } from "react";
import { Link } from "wouter";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";
import { fetchNews, type NewsItem } from "@/lib/microcms";
import { ArrowRight, ChevronRight } from "lucide-react";

export default function News() {
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetchNews(50)
      .then((res) => setNewsItems(res.contents))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white font-['Noto_Sans_JP',sans-serif]">
      <Header />
      <main className="flex-1 pt-[72px]">
        {/* ヒーロー */}
        <section className="bg-[#F7F7F7] py-14">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <p className="text-[11px] font-bold tracking-[0.2em] text-[#C8102E] mb-3">NEWS</p>
            <h1 className="text-[32px] lg:text-[44px] font-black text-[#1A1A1A] leading-tight">
              お知らせ
            </h1>
          </div>
        </section>

        {/* ニュース一覧 */}
        <section className="py-16">
          <div className="max-w-[900px] mx-auto px-6 lg:px-10">
            {loading ? (
              <div className="py-16 text-center text-[14px] text-[#999]">読み込み中...</div>
            ) : error ? (
              <div className="py-16 text-center text-[14px] text-[#999]">
                コンテンツを読み込めませんでした。しばらくしてから再度お試しください。
              </div>
            ) : newsItems.length === 0 ? (
              <div className="py-16 text-center text-[14px] text-[#999]">
                現在、お知らせはありません。
              </div>
            ) : (
              <div className="divide-y divide-[#E0E0E0]">
                {newsItems.map((news) => (
                  <Link key={news.id} href={`/news/${news.id}`}>
                    <div className="flex items-start gap-4 py-5 hover:bg-[#F7F7F7] transition-colors px-3 -mx-3 cursor-pointer group">
                      <div className="shrink-0 mt-0.5">
                        <span className="text-[12px] text-[#999] font-mono">
                          {news.publishedAt
                            ? new Date(news.publishedAt).toLocaleDateString("ja-JP", {
                                year: "numeric",
                                month: "2-digit",
                                day: "2-digit",
                              }).replace(/\//g, ".")
                            : ""}
                        </span>
                      </div>
                      {news.category && (
                        <span className="text-[11px] font-bold text-[#C8102E] border border-[#C8102E] px-2 py-0.5 shrink-0 whitespace-nowrap">
                          {news.category}
                        </span>
                      )}
                      <span className="text-[15px] text-[#1A1A1A] flex-1 leading-relaxed group-hover:text-[#C8102E] transition-colors">
                        {news.title}
                      </span>
                      <ChevronRight size={16} className="text-[#C8102E] shrink-0 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
