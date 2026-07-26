/**
 * NewsDetail Page — ニュース記事詳細
 */
import { useEffect, useState } from "react";
import { Link, useParams } from "wouter";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { type NewsItem } from "@/lib/microcms";
import { ArrowLeft, ChevronRight } from "lucide-react";

const SERVICE_DOMAIN = import.meta.env.VITE_MICROCMS_SERVICE_DOMAIN as string;
const API_KEY = import.meta.env.VITE_MICROCMS_API_KEY as string;

async function fetchNewsById(id: string): Promise<NewsItem> {
  const res = await fetch(
    `https://${SERVICE_DOMAIN}.microcms.io/api/v1/news/${id}`,
    { headers: { "X-MICROCMS-API-KEY": API_KEY } }
  );
  if (!res.ok) throw new Error(`${res.status}`);
  return res.json();
}

export default function NewsDetail() {
  const params = useParams<{ id: string }>();
  const [article, setArticle] = useState<NewsItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!params.id) return;
    fetchNewsById(params.id)
      .then((data) => setArticle(data))
      .catch((err) => {
        if (err.message === "404") setNotFound(true);
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  return (
    <div className="min-h-screen flex flex-col bg-white font-['Noto_Sans_JP',sans-serif]">
      <Header />
      <main className="flex-1 pt-[72px]">
        {loading ? (
          <div className="py-32 text-center text-[14px] text-[#999]">読み込み中...</div>
        ) : notFound || !article ? (
          <div className="py-32 text-center">
            <p className="text-[16px] text-[#666] mb-6">記事が見つかりませんでした。</p>
            <Link href="/news">
              <span className="inline-flex items-center gap-2 text-[13px] font-bold text-[#C8102E] hover:underline">
                <ArrowLeft size={14} /> お知らせ一覧に戻る
              </span>
            </Link>
          </div>
        ) : (
          <>
            {/* パンくずリスト */}
            <div className="border-b border-[#E0E0E0]">
              <div className="max-w-[900px] mx-auto px-6 lg:px-10 py-3 flex items-center gap-2 text-[12px] text-[#999]">
                <Link href="/"><span className="hover:text-[#C8102E] transition-colors cursor-pointer">TOP</span></Link>
                <ChevronRight size={12} />
                <Link href="/news"><span className="hover:text-[#C8102E] transition-colors cursor-pointer">お知らせ</span></Link>
                <ChevronRight size={12} />
                <span className="text-[#666] truncate max-w-[300px]">{article.title}</span>
              </div>
            </div>

            {/* 記事ヘッダー */}
            <section className="py-12 border-b border-[#E0E0E0]">
              <div className="max-w-[900px] mx-auto px-6 lg:px-10">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-[12px] text-[#999] font-mono">
                    {article.publishedAt
                      ? new Date(article.publishedAt).toLocaleDateString("ja-JP", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })
                      : ""}
                  </span>
                  {article.category && (
                    <span className="text-[11px] font-bold text-[#C8102E] border border-[#C8102E] px-2 py-0.5">
                      {article.category}
                    </span>
                  )}
                </div>
                <h1 className="text-[24px] lg:text-[32px] font-black text-[#1A1A1A] leading-snug">
                  {article.title}
                </h1>
              </div>
            </section>

            {/* 記事本文 */}
            <section className="py-12">
              <div className="max-w-[900px] mx-auto px-6 lg:px-10">
                {article.body ? (
                  <div
                    className="prose prose-lg max-w-none text-[#333] leading-[2]
                      prose-headings:font-black prose-headings:text-[#1A1A1A]
                      prose-a:text-[#C8102E] prose-a:no-underline hover:prose-a:underline
                      prose-strong:text-[#1A1A1A]
                      prose-img:rounded prose-img:shadow-md"
                    dangerouslySetInnerHTML={{ __html: article.body }}
                  />
                ) : (
                  <p className="text-[14px] text-[#666]">本文がありません。</p>
                )}
              </div>
            </section>

            {/* 戻るリンク */}
            <div className="border-t border-[#E0E0E0] py-10">
              <div className="max-w-[900px] mx-auto px-6 lg:px-10">
                <Link href="/news">
                  <span className="inline-flex items-center gap-2 text-[13px] font-bold text-[#C8102E] hover:underline cursor-pointer">
                    <ArrowLeft size={14} /> お知らせ一覧に戻る
                  </span>
                </Link>
              </div>
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

