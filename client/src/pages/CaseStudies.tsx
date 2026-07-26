import Header from "@/components/Header";
import { useState, useEffect } from "react";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";
import { fetchCases, type CaseItem } from "@/lib/microcms";
import { ArrowRight, Building2, TrendingUp, Tag } from "lucide-react";
import { Link } from "wouter";

/** カテゴリに対応するカラーを返す */
function getCategoryColor(category?: string): string {
  const map: Record<string, string> = {
    "セールスプロモーション": "bg-[#C8102E] text-white",
    "イベント・キャンペーン": "bg-[#1A4B8C] text-white",
    "店頭販促": "bg-[#2D7D46] text-white",
    "デジタルマーケティング": "bg-[#7B3FA0] text-white",
  };
  return map[category ?? ""] ?? "bg-[#3D3D3D] text-white";
}

/** 静的フォールバックデータ */
const fallbackCases = [
  {
    id: "1",
    title: "来店促進イベントの企画・運営",
    client: "携帯キャリアショップ A社",
    category: "セールスプロモーション",
    industry: "通信・キャリア",
    result: "来店数150%増",
    summary: "週末イベントの企画・運営を担当。スタッフ育成と販促施策の組み合わせにより、来店数と契約率を大幅に改善しました。",
  },
  {
    id: "2",
    title: "ホームページ制作・SEO対策",
    client: "地域サービス業 B社",
    category: "デジタルマーケティング",
    industry: "サービス業",
    result: "問い合わせ数9倍",
    summary: "SEO対策を施したホームページを制作0円でご提供。継続的なコンテンツ更新により検索順位が向上し、問い合わせ数が大幅に増加しました。",
  },
  {
    id: "3",
    title: "VMD指導・売場改善プロジェクト",
    client: "小売チェーン C社",
    category: "店頭販促",
    industry: "小売業",
    result: "売上前年比120%",
    summary: "VMD（ビジュアルマーチャンダイジング）の観点から売場レイアウトを改善。スタッフへの接客研修も実施し、売上向上に貢献しました。",
  },
];

type DisplayCase = {
  id: string;
  title: string;
  client: string;
  category?: string;
  industry?: string;
  result?: string;
  summary: string;
  image?: { url: string; width: number; height: number };
};

function CaseCard({ c, index }: { c: DisplayCase; index: number }) {
  return (
    <div
      className="group bg-white border border-[#E8E8E8] hover:border-[#C8102E] hover:shadow-xl transition-all duration-300 flex flex-col"
      style={{
        opacity: 1,
        animationDelay: `${index * 80}ms`,
      }}
    >
      {/* サムネイル画像 */}
      {c.image ? (
        <div className="relative overflow-hidden aspect-[16/9] bg-[#F0F0F0]">
          <img
            src={`${c.image.url}?w=640&q=80`}
            alt={c.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          {/* カテゴリバッジをオーバーレイ */}
          {c.category && (
            <div className={`absolute top-3 left-3 px-3 py-1 flex items-center gap-1.5 ${getCategoryColor(c.category)}`}>
              <Tag size={10} className="opacity-80" />
              <span className="text-[10px] font-bold tracking-[0.1em]">{c.category}</span>
            </div>
          )}
          {c.industry && (
            <div className="absolute top-3 right-3 bg-black/50 text-white px-2 py-1">
              <span className="text-[10px] font-medium">{c.industry}</span>
            </div>
          )}
        </div>
      ) : (
        /* 画像なし時はカテゴリバッジのみ */
        <div className={`px-5 py-3 flex items-center justify-between ${getCategoryColor(c.category)}`}>
          <div className="flex items-center gap-2">
            <Tag size={11} className="opacity-80" />
            <span className="text-[11px] font-bold tracking-[0.12em] uppercase">
              {c.category ?? "導入事例"}
            </span>
          </div>
          {c.industry && (
            <span className="text-[10px] opacity-75 font-medium">{c.industry}</span>
          )}
        </div>
      )}

      {/* 成果数値（あれば大きく表示） */}
      {c.result && (
        <div className="px-6 pt-5 pb-2 border-b border-[#F0F0F0]">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp size={14} className="text-[#C8102E]" />
            <span className="text-[10px] font-bold text-[#C8102E] tracking-[0.1em] uppercase">RESULT</span>
          </div>
          <p className="text-[28px] font-black text-[#1A1A1A] leading-tight tracking-tight">
            {c.result}
          </p>
        </div>
      )}

      {/* 本文 */}
      <div className="px-6 py-5 flex-1 flex flex-col gap-3">
        <div className="flex items-start gap-2">
          <Building2 size={13} className="text-[#999] mt-0.5 shrink-0" />
          <span className="text-[12px] text-[#888] font-medium">{c.client}</span>
        </div>
        <h3 className="text-[15px] font-bold text-[#1A1A1A] leading-snug group-hover:text-[#C8102E] transition-colors">
          {c.title}
        </h3>
        <p className="text-[13px] text-[#666] leading-relaxed line-clamp-3 flex-1">
          {c.summary}
        </p>
      </div>

      {/* フッター */}
      <div className="px-6 pb-5">
        <Link href="/contact">
          <span className="inline-flex items-center gap-1 text-[12px] font-bold text-[#C8102E] hover:gap-2 transition-all duration-200">
            詳細を問い合わせる <ArrowRight size={12} />
          </span>
        </Link>
      </div>
    </div>
  );
}

export default function CaseStudies() {
  const [cmsCases, setCmsCases] = useState<CaseItem[]>([]);
  const [casesLoading, setCasesLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>("すべて");

  useEffect(() => {
    fetchCases(20)
      .then((res) => setCmsCases(res.contents))
      .catch(() => setCmsCases([]))
      .finally(() => setCasesLoading(false));
  }, []);

  const displayCases: DisplayCase[] = cmsCases.length > 0 ? cmsCases : fallbackCases;

  const categories = ["すべて", ...Array.from(new Set(displayCases.map((c) => c.category).filter(Boolean) as string[]))];

  const filtered = activeCategory === "すべて"
    ? displayCases
    : displayCases.filter((c) => c.category === activeCategory);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pt-[72px]">
        {/* ヒーロー */}
        <div className="bg-[#F7F7F7] py-16 border-b border-[#E8E8E8]">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <SectionHeading en="CASE STUDIES" ja="導入事例・お客様の声" />
            <p className="mt-4 text-[14px] text-[#666] max-w-[560px] leading-relaxed">
              リブプロモーションのサービスを導入いただいたお客様の実績をご紹介します。
              数字で見える成果をお届けします。
            </p>
          </div>
        </div>

        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-12">
          {/* カテゴリフィルター */}
          {!casesLoading && categories.length > 1 && (
            <div className="flex flex-wrap gap-2 mb-10">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 text-[12px] font-bold tracking-[0.08em] border transition-all duration-200 ${
                    activeCategory === cat
                      ? "bg-[#C8102E] text-white border-[#C8102E]"
                      : "bg-white text-[#666] border-[#E0E0E0] hover:border-[#C8102E] hover:text-[#C8102E]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {/* カードグリッド */}
          {casesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-[#F7F7F7] animate-pulse h-64 rounded" />
              ))}
            </div>
          ) : filtered.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((c, i) => (
                <CaseCard key={c.id} c={c} index={i} />
              ))}
            </div>
          ) : (
            <div className="py-16 text-center text-[14px] text-[#999]">
              該当する事例がありません
            </div>
          )}

          {/* CTA */}
          <div className="mt-16 bg-[#1A1A1A] p-10 text-center">
            <p className="text-[13px] text-white/60 mb-2 tracking-[0.05em]">CONTACT</p>
            <p className="text-[18px] font-bold text-white mb-6">
              詳細な事例・お客様インタビューはお問い合わせにてご案内しています
            </p>
            <Link href="/contact">
              <button className="inline-flex items-center gap-2 bg-[#C8102E] text-white text-[13px] font-bold px-8 py-3 tracking-[0.08em] hover:bg-[#A00D24] transition-colors">
                事例の詳細を問い合わせる <ArrowRight size={14} />
              </button>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
