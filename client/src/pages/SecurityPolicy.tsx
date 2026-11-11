import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";

const policies = [
  {
    num: "01",
    title: "経営陣による主導",
    body: "当社の経営陣は、情報セキュリティの重要性を深く認識し、自らが主導して組織的かつ継続的な体制の強化・改善に努める。",
  },
  {
    num: "02",
    title: "確固たる社内体制の構築",
    body: "セキュリティ対策を単なる努力目標に留めず、明確な社内規則として義務化し、それを機能させるための体制を整備する。",
  },
  {
    num: "03",
    title: "従業員の育成と責任感の醸成",
    body: "当社で働くすべてのメンバーに対し、必要な知識・技術の習得を支援し、情報資産を扱うプロフェッショナルとしての自覚を促す。",
  },
  {
    num: "04",
    title: "法令・規約の厳格な遵守",
    body: "セキュリティに関する法令やガイドライン、および顧客との契約を誠実に守り、期待を超える安心を提供する。",
  },
  {
    num: "05",
    title: "誠実なリスク管理と再発防止",
    body: "万が一、セキュリティ上の問題や事故が発生した（またはその兆候が見られた）場合は、ただちに適正な措置を講じて被害を最小限に抑えるとともに、徹底した原因究明と再発防止を行う。",
  },
];

export default function SecurityPolicy() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1 pt-[72px]">
        {/* Hero */}
        <div className="bg-[#F5F5F5] py-16 border-b border-[#E0E0E0]">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <SectionHeading as="h1" en="SECURITY POLICY" ja="情報セキュリティ基本方針" />
          </div>
        </div>

        {/* Intro */}
        <div className="bg-white py-16">
          <div className="max-w-[860px] mx-auto px-6 lg:px-10">
            <p className="text-[14px] text-[#444] leading-[2]">
              リブプロモーション株式会社（以下、「当社」という。）は、コンサルティング業務、営業支援業務、および社内管理業務を通じて、多くの顧客の重要な情報資産を預かっている。これらの情報資産を事故・災害・犯罪などの脅威から守り抜くことは、当社の社会的責任であり、経営の最重要課題の一つである。当社は、顧客をはじめとするすべてのステークホルダーの皆様からの信頼に応えるため、以下の方針を定め、全社を挙げて情報セキュリティの維持・向上を追求する。
            </p>
          </div>
        </div>

        {/* Policies */}
        <div className="bg-[#F9F9F9] py-16">
          <div className="max-w-[860px] mx-auto px-6 lg:px-10">
            <div className="space-y-0 border border-[#DDD]">
              {policies.map((p, i) => (
                <div key={p.num} className={`flex gap-8 px-8 py-8 bg-white ${i < policies.length - 1 ? "border-b border-[#E8E8E8]" : ""}`}>
                  <div className="shrink-0">
                    <span className="text-[11px] font-bold tracking-[0.25em] text-[#C8102E]">{p.num}</span>
                  </div>
                  <div>
                    <h3 className="text-[16px] font-bold text-[#1A1A1A] mb-3">{p.title}</h3>
                    <p className="text-[13px] text-[#555] leading-[1.9]">{p.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer note */}
        <div className="bg-white py-12">
          <div className="max-w-[860px] mx-auto px-6 lg:px-10">
            <div className="border-t border-[#E0E0E0] pt-8 text-[13px] text-[#888] space-y-1">
              <p>制定日：2026年6月29日</p>
              <p>リブプロモーション株式会社　代表取締役　横山貴行</p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
