import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";
import { ChevronDown } from "lucide-react";
import { Link } from "wouter";
import { faqs, FAQ_UPDATED_DATE } from "@shared/faq-content";

const categoryLinks: Record<string, { text: string; href: string }[]> = {
  "サービスについて": [
    { text: "サービス内容・料金を見る", href: "/services" },
    { text: "相談・見積りを依頼する", href: "/contact" },
  ],
  "採用情報について": [
    { text: "採用情報を見る", href: "/recruit" },
  ],
  "企業情報について": [
    { text: "企業情報を見る", href: "/company" },
    { text: "個人情報保護の方針を見る", href: "/privacy-policy" },
    { text: "情報セキュリティ基本方針を見る", href: "/security-policy" },
  ],
};

function FaqItem({ q, a }: { q: string; a: string }) {
  return (
    <details className="group border-b border-[#E0E0E0]">
      <summary className="w-full flex items-start justify-between gap-4 py-5 text-left cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        <span className="flex items-start gap-3">
          <span className="text-[#C8102E] font-bold text-[14px] mt-0.5 shrink-0">Q.</span>
          <span className="text-[15px] font-medium text-[#3D3D3D]">{q}</span>
        </span>
        <ChevronDown
          size={18}
          className="shrink-0 mt-0.5 text-[#999] transition-transform duration-200 group-open:rotate-180"
        />
      </summary>
        <div className="pb-5 pl-7 pr-6">
          <span className="text-[#C8102E] font-bold text-[14px] mr-2">A.</span>
          <span className="text-[14px] text-[#666] leading-relaxed">
            {a.split("\n\n").map((para, i) => (
              <span key={i} className="block mt-2 first:mt-0">{para}</span>
            ))}
          </span>
        </div>
    </details>
  );
}

export default function Faq() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pt-[72px]">
        <div className="bg-[#F7F7F7] py-16">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <SectionHeading as="h1" en="FAQ" ja="よくあるご質問" />
            <p className="mt-4 text-[14px] text-[#666]">各カテゴリ別によくいただくご質問をまとめました。</p>
            <time dateTime={FAQ_UPDATED_DATE} className="block mt-4 text-[12px] text-[#999]">最終更新日：{FAQ_UPDATED_DATE}</time>
          </div>
        </div>
        <div className="max-w-[900px] mx-auto px-6 lg:px-10 py-16">
          {faqs.map((section) => (
            <div key={section.category} className="mb-12">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-1 h-6 bg-[#C8102E]" />
                <h3 className="text-[16px] font-bold text-[#3D3D3D]">{section.category}</h3>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-3 mb-6">
                {(categoryLinks[section.category] || []).map((link) => (
                  <Link key={link.href} href={link.href} className="text-[13px] text-[#C8102E] underline underline-offset-4 hover:text-[#A00D24] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
                    {link.text}
                  </Link>
                ))}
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
