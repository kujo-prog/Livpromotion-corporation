import Header from "@/components/Header";
import { useState, useEffect } from "react";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";
import { fetchCases, type CaseItem } from "@/lib/microcms";

const cases = [
  {
    client: "携帯キャリアショップ A社",
    category: "セールスプロモーション",
    result: "イベント実施後3ヶ月で来店数150%増",
    desc: "週末イベントの企画・運営を担当。スタッフ育成と販促施策の組み合わせにより、来店数と契約率を大幅に改善しました。",
  },
  {
    client: "地域サービス業 B社",
    category: "ホームページ制作・運用代行",
    result: "問い合わせ数が月平均2件→18件に増加",
    desc: "SEO対策を施したホームページを制作0円でご提供。継続的なコンテンツ更新により検索順位が向上し、問い合わせ数が大幅に増加しました。",
  },
  {
    client: "小売チェーン C社",
    category: "VMD指導・人材育成",
    result: "売場改善後の売上前年比120%達成",
    desc: "VMD（ビジュアルマーチャンダイジング）の観点から売場レイアウトを改善。スタッフへの接客研修も実施し、売上向上に貢献しました。",
  },
];

export default function CaseStudies() {
  const [cmsCases, setCmsCases] = useState<CaseItem[]>([]);
  const [casesLoading, setCasesLoading] = useState(true);

  useEffect(() => {
    fetchCases(20)
      .then((res) => setCmsCases(res.contents))
      .catch(() => setCmsCases([]))
      .finally(() => setCasesLoading(false));
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pt-[72px]">
        <div className="bg-[#F7F7F7] py-16">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <SectionHeading en="CASE STUDIES" ja="導入事例・お客様の声" />
            <p className="mt-4 text-[14px] text-[#666]">リブプロモーションのサービスを導入いただいたお客様の実績をご紹介します。</p>
          </div>
        </div>
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {casesLoading ? (
              <div className="col-span-3 py-8 text-center text-[13px] text-[#999]">読み込み中...</div>
            ) : cmsCases.length > 0 ? (
              cmsCases.map((c) => (
                <div key={c.id} className="border border-[#E0E0E0] hover:shadow-lg transition-shadow duration-300 group">
                  <div className="bg-[#C8102E] px-6 py-4">
                    <span className="text-[11px] font-bold tracking-[0.15em] text-white/80">{c.title}</span>
                  </div>
                  <div className="p-6">
                    <p className="text-[13px] text-[#999] mb-2">{c.client}</p>
                    <p className="text-[13px] text-[#666] leading-relaxed">{c.summary}</p>
                  </div>
                </div>
              ))
            ) : (
              cases.map((c) => (
                <div key={c.client} className="border border-[#E0E0E0] hover:shadow-lg transition-shadow duration-300 group">
                  <div className="bg-[#C8102E] px-6 py-4">
                    <span className="text-[11px] font-bold tracking-[0.15em] text-white/80">{c.category}</span>
                  </div>
                  <div className="p-6">
                    <p className="text-[13px] text-[#999] mb-2">{c.client}</p>
                    <div className="text-[20px] font-bold text-[#C8102E] mb-4 leading-tight">{c.result}</div>
                    <p className="text-[13px] text-[#666] leading-relaxed">{c.desc}</p>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="mt-16 bg-[#F7F7F7] p-10 text-center">
            <p className="text-[14px] text-[#666] mb-2">詳細な事例・お客様インタビューはお問い合わせにてご案内しています</p>
            <a href="/contact">
              <button className="mt-4 bg-[#C8102E] text-white text-[13px] font-bold px-8 py-3 tracking-[0.08em] hover:bg-[#A00D24] transition-colors">
                事例の詳細を問い合わせる
              </button>
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
