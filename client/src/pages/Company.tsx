import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";

const companyInfo = [
  { label: "会社名", value: "リブプロモーション株式会社" },
  { label: "英語名", value: "Liv Promotion Co., Ltd." },
  { label: "設立", value: "2013年" },
  { label: "代表者", value: "代表取締役" },
  { label: "所在地", value: "〒730-0051 広島県広島市中区大手町1丁目" },
  { label: "事業内容", value: "セールスプロモーション事業 / ホームページ制作・運用代行 / VMD指導・人材育成代行" },
  { label: "認定・資格", value: "プライバシーマーク（Pマーク）取得 / 健康経営優良法人認定" },
];

export default function Company() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pt-[72px]">
        <div
          className="relative py-24 bg-cover bg-center"
          style={{ backgroundImage: "url('/manus-storage/about_office_ca8396a6.jpg')" }}
        >
          <div className="absolute inset-0 bg-[#3D3D3D]/70" />
          <div className="relative max-w-[1280px] mx-auto px-6 lg:px-10">
            <SectionHeading en="COMPANY" ja="企業情報" light />
          </div>
        </div>

        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
            <div>
              <SectionHeading en="OVERVIEW" ja="会社概要" />
              <dl className="mt-8 divide-y divide-[#E0E0E0]">
                {companyInfo.map((item) => (
                  <div key={item.label} className="flex gap-6 py-4">
                    <dt className="w-28 shrink-0 text-[13px] font-bold text-[#666]">{item.label}</dt>
                    <dd className="text-[14px] text-[#3D3D3D] leading-relaxed">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div>
              <SectionHeading en="NEWS" ja="ニュース・プレスリリース" />
              <div className="mt-8 space-y-0">
                {[
                  { date: "2024.11", cat: "認定", title: "健康経営優良法人2024に認定されました" },
                  { date: "2024.09", cat: "社会貢献", title: "児童養護施設への書籍寄贈を実施しました" },
                  { date: "2024.06", cat: "認定", title: "プライバシーマーク（Pマーク）を更新取得しました" },
                  { date: "2024.04", cat: "お知らせ", title: "DX推進戦略を策定・公開しました" },
                ].map((news) => (
                  <div key={news.title} className="flex items-start gap-4 py-4 border-b border-[#E0E0E0] hover:bg-[#F7F7F7] transition-colors px-2 -mx-2">
                    <span className="text-[12px] text-[#999] shrink-0 mt-0.5">{news.date}</span>
                    <span className="text-[11px] font-bold text-[#C8102E] border border-[#C8102E] px-2 py-0.5 shrink-0">{news.cat}</span>
                    <span className="text-[14px] text-[#3D3D3D]">{news.title}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
