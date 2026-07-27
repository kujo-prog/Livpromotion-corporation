/**
 * InterviewTopicDetail Page — 取材テーマ詳細
 */
import { useEffect, useState } from "react";
import { Link, useParams } from "wouter";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { fetchInterviewTopicById, type InterviewTopicItem } from "@/lib/microcms";
import { ArrowLeft, ChevronRight, Mic } from "lucide-react";

export default function InterviewTopicDetail() {
  const params = useParams<{ id: string }>();
  const [topic, setTopic] = useState<InterviewTopicItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!params.id) return;
    fetchInterviewTopicById(params.id)
      .then((data) => setTopic(data))
      .catch((err: Error) => {
        if (err.message.includes("404")) setNotFound(true);
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  return (
    <div className="min-h-screen flex flex-col bg-white font-['Noto_Sans_JP',sans-serif]">
      <Header />
      <main className="flex-1 pt-[72px]">
        {loading ? (
          <div className="py-32 text-center text-[14px] text-[#999]">読み込み中...</div>
        ) : notFound || !topic ? (
          <div className="py-32 text-center">
            <p className="text-[16px] text-[#666] mb-6">取材テーマが見つかりませんでした。</p>
            <Link href="/media">
              <span className="inline-flex items-center gap-2 text-[13px] font-bold text-[#C8102E] hover:underline">
                <ArrowLeft size={14} /> メディア向けページに戻る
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
                <Link href="/media"><span className="hover:text-[#C8102E] transition-colors cursor-pointer">メディア向けページ</span></Link>
                <ChevronRight size={12} />
                <span className="text-[#666] truncate max-w-[300px]">{topic.title}</span>
              </div>
            </div>

            {/* ページヘッダー */}
            <section className="py-12 border-b border-[#E0E0E0]">
              <div className="max-w-[900px] mx-auto px-6 lg:px-10">
                <div className="flex items-center gap-3 mb-4">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#C8102E] border border-[#C8102E] px-2 py-0.5">
                    <Mic size={11} />
                    取材テーマ
                  </span>
                </div>
                <h1 className="text-[24px] lg:text-[32px] font-black text-[#1A1A1A] leading-snug">
                  {topic.title}
                </h1>
              </div>
            </section>

            {/* 詳細本文 */}
            <section className="py-12">
              <div className="max-w-[900px] mx-auto px-6 lg:px-10">
                {topic.description ? (
                  <div className="text-[15px] text-[#333] leading-[2] whitespace-pre-wrap">
                    {topic.description}
                  </div>
                ) : (
                  <p className="text-[14px] text-[#666]">詳細情報がありません。</p>
                )}
              </div>
            </section>

            {/* 取材お問い合わせCTA */}
            <section className="bg-[#F8F8F8] border-t border-[#E0E0E0] py-12">
              <div className="max-w-[900px] mx-auto px-6 lg:px-10 text-center">
                <p className="text-[14px] text-[#666] mb-6">
                  このテーマについての取材・講演依頼はお気軽にお問い合わせください。
                </p>
                <Link href="/contact">
                  <span className="inline-block bg-[#C8102E] text-white text-[13px] font-bold px-8 py-3 hover:bg-[#a50d25] transition-colors cursor-pointer">
                    取材・講演依頼のお問い合わせ
                  </span>
                </Link>
              </div>
            </section>

            {/* 戻るリンク */}
            <div className="border-t border-[#E0E0E0] py-10">
              <div className="max-w-[900px] mx-auto px-6 lg:px-10">
                <Link href="/media">
                  <span className="inline-flex items-center gap-2 text-[13px] font-bold text-[#C8102E] hover:underline cursor-pointer">
                    <ArrowLeft size={14} /> メディア向けページに戻る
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
