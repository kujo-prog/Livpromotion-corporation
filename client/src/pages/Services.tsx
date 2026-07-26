import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";
import { Link } from "wouter";

const services = [
  {
    num: "01",
    title: "セールスプロモーション事業",
    subtitle: "Sales Promotion",
    desc: "携帯キャリアショップ向けのイベント企画・運営を中心に、販売促進のすべてをワンストップでサポートします。現場スタッフの育成から当日の運営管理まで、売上向上に直結する施策を提供します。",
    features: ["イベント企画・運営", "販売スタッフ育成・派遣", "販促ツール制作", "効果測定・レポーティング"],
    image: "/manus-storage/service_sales_580a1afe.jpg",
  },
  {
    num: "02",
    title: "ホームページ制作・運用代行",
    subtitle: "Web Production",
    desc: "初期制作費0円・月額管理費1万円〜という圧倒的なコストパフォーマンスで、集客力の高いホームページを制作・運用します。SEO対策・コンテンツ更新・分析レポートまで一括対応。",
    features: ["ホームページ制作（初期費0円）", "SEO対策・コンテンツ更新", "月次アクセス解析レポート", "LP・バナー制作"],
    image: "/manus-storage/service_web_fe02ed0a.jpg",
  },
  {
    num: "03",
    title: "VMD指導・人材育成代行",
    subtitle: "VMD & HR Development",
    desc: "ビジュアルマーチャンダイジング（VMD）の専門知識を活かし、売場の魅力を最大化します。また、企業の採用・育成業務を代行し、即戦力人材の確保と定着率向上を支援します。",
    features: ["VMDコンサルティング・指導", "売場レイアウト改善", "採用支援・人材育成代行", "接客研修・ロールプレイング"],
    image: "/manus-storage/recruit_team_c3cb5669.jpg",
  },
];

const pricing = [
  { service: "ホームページ制作", initial: "0円", monthly: "10,000円〜", note: "5ページ構成の標準プラン" },
  { service: "LP（ランディングページ）制作", initial: "30,000円〜", monthly: "5,000円〜", note: "1ページ集中型" },
  { service: "セールスプロモーション", initial: "要相談", monthly: "要相談", note: "規模・内容により異なります" },
  { service: "VMD指導・人材育成", initial: "要相談", monthly: "要相談", note: "訪問回数・内容により異なります" },
];

export default function Services() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pt-[72px]">
        {/* Hero */}
        <div className="bg-[#3D3D3D] py-20">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <SectionHeading en="SERVICE" ja="サービス案内" light />
            <p className="mt-4 text-[14px] text-[#ccc] max-w-[600px] leading-relaxed">
              セールスと集客の課題を、3つのサービスで解決します。
            </p>
          </div>
        </div>

        {/* Services */}
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16">
          {services.map((s, i) => (
            <div
              key={s.num}
              className={`flex flex-col ${i % 2 === 1 ? "md:flex-row-reverse" : "md:flex-row"} gap-12 items-center mb-20`}
            >
              <div className="md:w-1/2">
                <img src={s.image} alt={s.title} className="w-full h-[300px] object-cover" />
              </div>
              <div className="md:w-1/2">
                <span className="text-[48px] font-black text-[#E0E0E0] leading-none">{s.num}</span>
                <div className="mt-2">
                  <span className="text-[11px] font-bold tracking-[0.15em] text-[#C8102E]">{s.subtitle}</span>
                  <h3 className="text-[22px] font-bold text-[#3D3D3D] mt-1">{s.title}</h3>
                </div>
                <p className="mt-4 text-[14px] text-[#666] leading-relaxed">{s.desc}</p>
                <ul className="mt-6 space-y-2">
                  {s.features.map((f) => (
                    <li key={f} className="flex items-center gap-3 text-[13px] text-[#3D3D3D]">
                      <span className="w-1.5 h-1.5 bg-[#C8102E] rounded-full shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        {/* Pricing */}
        <div className="bg-[#F7F7F7] py-16">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <SectionHeading en="PRICING" ja="料金・プラン" />
            <p className="mt-3 text-[14px] text-[#666] mb-10">透明性のある料金体系でご提供しています。</p>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-[#3D3D3D] text-white">
                    <th className="text-left px-6 py-4 text-[13px] font-bold">サービス</th>
                    <th className="text-left px-6 py-4 text-[13px] font-bold">初期費用</th>
                    <th className="text-left px-6 py-4 text-[13px] font-bold">月額費用</th>
                    <th className="text-left px-6 py-4 text-[13px] font-bold">備考</th>
                  </tr>
                </thead>
                <tbody>
                  {pricing.map((row, i) => (
                    <tr key={row.service} className={i % 2 === 0 ? "bg-white" : "bg-[#F7F7F7]"}>
                      <td className="px-6 py-4 text-[14px] font-medium text-[#3D3D3D] border-b border-[#E0E0E0]">{row.service}</td>
                      <td className="px-6 py-4 text-[14px] text-[#C8102E] font-bold border-b border-[#E0E0E0]">{row.initial}</td>
                      <td className="px-6 py-4 text-[14px] text-[#C8102E] font-bold border-b border-[#E0E0E0]">{row.monthly}</td>
                      <td className="px-6 py-4 text-[13px] text-[#999] border-b border-[#E0E0E0]">{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-[12px] text-[#999]">※ 表示価格はすべて税抜きです。詳細はお問い合わせください。</p>
          </div>
        </div>

        {/* CTA */}
        <div className="py-16 text-center">
          <p className="text-[16px] font-medium text-[#3D3D3D] mb-6">まずは無料相談から。お気軽にご連絡ください。</p>
          <Link href="/contact">
            <button className="bg-[#C8102E] text-white text-[14px] font-bold px-12 py-4 tracking-[0.08em] hover:bg-[#A00D24] transition-colors">
              無料相談を申し込む
            </button>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
