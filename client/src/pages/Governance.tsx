import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";
import { Link } from "wouter";

export default function Governance() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pt-[72px]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-20">
          <SectionHeading as="h1" en="GOVERNANCE" ja="ガバナンス・コンプライアンス" />
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              { title: "プライバシーポリシー", desc: "お客様の個人情報を適切に管理・保護するための方針を定めています。", href: "/privacy-policy", linkText: "プライバシーポリシーを見る →" },
              { title: "情報セキュリティ基本方針", desc: "プライバシーマーク（Pマーク）取得企業として、情報セキュリティの維持・向上に努めています。", href: "/security-policy", linkText: "情報セキュリティ基本方針を見る →" },
              { title: "DX推進戦略", desc: "デジタルトランスフォーメーションを推進し、業務効率化と顧客価値向上を実現します。", href: "/dx-strategy", linkText: "DX推進戦略を見る →" },
              { title: "一般事業主行動計画", desc: "従業員が働きやすい職場環境の整備に向けた行動計画を策定・推進しています。", href: null },
            ].map((item) => (
              <div key={item.title} className="border border-[#E0E0E0] p-8 hover:shadow-md transition-shadow">
                <div className="w-8 h-[2px] bg-[#C8102E] mb-4" />
                <h3 className="text-[18px] font-bold text-[#3D3D3D] mb-3">{item.title}</h3>
                <p className="text-[14px] text-[#666] leading-relaxed mb-4">{item.desc}</p>
                {item.href && (
                  <Link href={item.href}>
                    <span className="inline-flex items-center gap-1 text-[13px] font-bold text-[#C8102E] hover:underline">
                      {item.linkText}
                    </span>
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
