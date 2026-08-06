import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";
import { useState } from "react";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    category: "サービスについて",
    items: [
      { q: "ホームページ制作の費用はどのくらいかかりますか？", a: "初期制作費0円、月額管理費1万円〜でご提供しています。詳細はサービス案内ページの料金表をご確認ください。" },
      { q: "契約期間はありますか？", a: "最低契約期間は12ヶ月となっています。更新は自動更新ではなく、ご意向を確認した上で更新手続きを行います。" },
      { q: "対応エリアはどこですか？", a: "本社は広島ですが、全国対応可能です。オンラインでのご相談・打ち合わせも承っています。" },
      { q: "セールスプロモーション事業の具体的なサービス内容を教えてください。", a: "携帯キャリアショップ向けのイベント企画・運営、販売員の育成・派遣、VMD（ビジュアルマーチャンダイジング）指導などを行っています。" },
    ],
  },
  {
    category: "採用情報について",
    items: [
      { q: "どのような職種の募集がありますか？", a: "正社員・アルバイト・業務委託パートナーを募集しています。セールスプロモーション、ホームページ制作、営業など様々なポジションがあります。" },
      { q: "副業・起業支援制度とはどのようなものですか？", a: "社員が自分のビジネスを持つことを推奨・支援する制度です。会社の業務で得たスキルや人脈を活かして、個人事業や起業にチャレンジできる環境を整えています。" },
      { q: "健康経営認定企業とはどういう意味ですか？", a: "経済産業省が認定する「健康経営優良法人」に認定された企業です。従業員の健康維持・増進に積極的に取り組んでいる証明です。" },
    ],
  },
  {
    category: "企業情報について",
    items: [
      { q: "プライバシーマーク（Pマーク）は取得していますか？", a: "はい、プライバシーマークを取得しています。個人情報の適切な管理体制が第三者機関により認定されています。" },
      { q: "実績や導入事例を見ることはできますか？", a: "はい、「導入事例・お客様の声」ページにてご確認いただけます。詳細な事例については個別にご説明いたします。" },
      { q: "セキュリティ体制について教えてください。", a: "プライバシーマーク取得に加え、情報セキュリティ基本方針を策定し、定期的な社員教育を実施しています。" },
    ],
  },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-[#E0E0E0]">
      <button
        className="w-full flex items-start justify-between gap-4 py-5 text-left"
        onClick={() => setOpen(!open)}
      >
        <span className="flex items-start gap-3">
          <span className="text-[#C8102E] font-bold text-[14px] mt-0.5 shrink-0">Q.</span>
          <span className="text-[15px] font-medium text-[#3D3D3D]">{q}</span>
        </span>
        <ChevronDown
          size={18}
          className={`shrink-0 mt-0.5 text-[#999] transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="pb-5 pl-7 pr-6">
          <span className="text-[#C8102E] font-bold text-[14px] mr-2">A.</span>
          <span className="text-[14px] text-[#666] leading-relaxed">{a}</span>
        </div>
      )}
    </div>
  );
}

export default function Faq() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pt-[72px]">
        <div className="bg-[#F7F7F7] py-16">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <SectionHeading en="FAQ" ja="よくあるご質問" />
            <p className="mt-4 text-[14px] text-[#666]">各カテゴリ別によくいただくご質問をまとめました。</p>
          </div>
        </div>
        <div className="max-w-[900px] mx-auto px-6 lg:px-10 py-16">
          {faqs.map((section) => (
            <div key={section.category} className="mb-12">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-1 h-6 bg-[#C8102E]" />
                <h3 className="text-[16px] font-bold text-[#3D3D3D]">{section.category}</h3>
              </div>
              {section.items.map((item) => (
                <FaqItem key={item.q} q={item.q} a={item.a} />
              ))}
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
