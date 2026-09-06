import Header from "@/components/Header";
import { useState, useEffect } from "react";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";
import { Link } from "wouter";
import { fetchNews, type NewsItem } from "@/lib/microcms";

const companyInfo = [
  { label: "会社名", value: "リブプロモーション株式会社" },
  { label: "英語名", value: "Liv Promotion Co., Ltd." },
  { label: "設立", value: "2020年4月1日" },
  { label: "資本金", value: "10,000,000円" },
  { label: "代表取締役", value: "横山 貴行" },
  { label: "取締役専務", value: "竹上 潤" },
  { label: "取締役常務", value: "笹田 知裕" },
  { label: "顧問税理士", value: "瀧熊公認会計士事務所" },
  { label: "顧問", value: "遠藤 貴則" },
  { label: "所在地", value: "〒730-0051 広島県広島市中区大手町一丁目7番21号\nTHE CUBE OTEMACHI 302号室" },
  { label: "事業内容", value: "売れるセールスプロモーション / 売れるホームページ制作・運用 / 売れる人材育成" },
  { label: "加入団体", value: "広島商工会議所" },
];

const values = [
  { num: "01", title: "現場から考える", desc: "机上の理論だけでなく、顧客と営業現場の事実を起点に判断する。" },
  { num: "02", title: "属人化を仕組みに変える", desc: "個人の経験や勘を、誰もが再現できる台本・教育・運用へ変換する。" },
  { num: "03", title: "速く試し、速く改善する", desc: "完成を待たず、小さく実行し、フィードバックの回数を増やす。" },
  { num: "04", title: "反対意見から逃げない", desc: "一つの考えに固執せず、リスクと反対仮説を検証して意思決定する。" },
  { num: "05", title: "顧客成果に向き合う", desc: "作業の完了ではなく、商談、売上、人材成長などの成果を重視する。" },
  { num: "06", title: "学ぶ人を育てる", desc: "現在の能力だけで判断せず、成長意欲と誠実さを持つ人に機会を提供する。" },
];

export default function Company() {
  const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);

  useEffect(() => {
    fetchNews(10)
      .then((res) => setNewsItems(res.contents))
      .catch(() => setNewsItems([]))
      .finally(() => setNewsLoading(false));
  }, []);

  // microCMSのデータがない場合はデフォルトデータを使用
  const defaultNews = [
    { id: "1", createdAt: "", updatedAt: "", publishedAt: "2024.11", revisedAt: "", date: "2024.11", cat: "認定", title: "健康経営優良法人2024に認定されました" },
    { id: "2", createdAt: "", updatedAt: "", publishedAt: "2024.09", revisedAt: "", date: "2024.09", cat: "社会貢献", title: "児童養護施設への書籍寄贈を実施しました" },
    { id: "3", createdAt: "", updatedAt: "", publishedAt: "2024.06", revisedAt: "", date: "2024.06", cat: "認定", title: "プライバシーマーク（Pマーク）を更新取得しました" },
    { id: "4", createdAt: "", updatedAt: "", publishedAt: "2024.04", revisedAt: "", date: "2024.04", cat: "お知らせ", title: "DX推進戦略を策定・公開しました" },
  ];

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

        {/* MVV Section */}
        <div className="bg-white py-20 border-b border-[#E8E8E8]">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            {/* Section label */}
            <div className="flex items-center gap-3 mb-12">
              <span className="w-8 h-0.5 bg-[#C8102E]" />
              <span className="text-[11px] font-bold tracking-[0.3em] text-[#C8102E]">MISSION / VISION / VALUES</span>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Mission */}
              <div className="relative bg-white border border-[#E8E8E8] p-8 hover:border-[#C8102E] hover:shadow-md transition-all duration-300">
                <div className="absolute top-0 left-0 w-1 h-full bg-[#C8102E]" />
                <p className="text-[10px] font-bold tracking-[0.3em] text-[#C8102E] mb-5">MISSION｜使命</p>
                <h3 className="text-[22px] font-black text-[#1A1A1A] leading-snug mb-5">
                  営業の力で、<br />人と企業の可能性をひらく。
                </h3>
                <div className="w-8 h-0.5 bg-[#E0E0E0] mb-5" />
                <p className="text-[13px] text-[#555] leading-[2]">
                  営業を一部の才能ある人だけのものにせず、学びと仕組みによって再現可能にし、企業の売上と人材の成長を支援する。
                </p>
              </div>
              {/* Vision */}
              <div className="relative bg-white border border-[#E8E8E8] p-8 hover:border-[#C8102E] hover:shadow-md transition-all duration-300">
                <div className="absolute top-0 left-0 w-1 h-full bg-[#C8102E]" />
                <p className="text-[10px] font-bold tracking-[0.3em] text-[#C8102E] mb-5">VISION｜目指す未来</p>
                <h3 className="text-[22px] font-black text-[#1A1A1A] leading-snug mb-5">
                  営業が、人と企業の<br />資産として積み上がる社会をつくる。
                </h3>
                <div className="w-8 h-0.5 bg-[#E0E0E0] mb-5" />
                <p className="text-[13px] text-[#555] leading-[2]">
                  現場経験、営業ノウハウ、人材、顧客との関係を一過性で終わらせず、継続的に価値とキャッシュフローを生み出す資産へ変えていく。
                </p>
              </div>
              {/* Values */}
              <div className="relative bg-white border border-[#E8E8E8] p-8 hover:border-[#C8102E] hover:shadow-md transition-all duration-300">
                <div className="absolute top-0 left-0 w-1 h-full bg-[#C8102E]" />
                <p className="text-[10px] font-bold tracking-[0.3em] text-[#C8102E] mb-5">VALUES｜行動指針</p>
                <ul className="space-y-3.5">
                  {values.map((v) => (
                    <li key={v.num} className="flex items-center gap-3">
                      <span className="text-[11px] font-black text-[#C8102E] font-mono tabular-nums w-6 shrink-0">{v.num}</span>
                      <span className="w-px h-3 bg-[#DDD] shrink-0" />
                      <span className="text-[13px] text-[#333] font-medium leading-snug">{v.title}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Values Detail */}
        <div className="py-16 bg-[#F7F7F7]">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <SectionHeading en="VALUES" ja="行動指針の詳細" />
            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {values.map((v) => (
                <div key={v.num} className="bg-white border border-[#E0E0E0] p-6">
                  <span className="text-[48px] font-black text-[#C8102E] font-mono leading-none block">{v.num}</span>
                  <h4 className="text-[16px] font-bold text-[#1A1A1A] mt-2 mb-3">{v.title}</h4>
                  <p className="text-[13px] text-[#666] leading-[1.9]">{v.desc}</p>
                </div>
              ))}
            </div>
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
                  <dd className="text-[14px] text-[#3D3D3D] leading-relaxed whitespace-pre-line">{item.value}</dd>
                </div>
              ))}
            </dl>

            {/* 認証マーク */}
            <div className="mt-10">
              <p className="text-[11px] font-bold tracking-[0.2em] text-[#888] mb-6">CERTIFICATION｜認証・認定</p>
              <div className="flex flex-wrap items-center gap-8">
                <div className="flex flex-col items-center gap-2">
                  <img
                    src="/manus-storage/pmark_9e67175a.png"
                    alt="プライバシーマーク 27000319"
                    className="w-20 h-20 object-contain"
                  />
                  <p className="text-[11px] text-[#888] text-center leading-tight">プライバシーマーク<br />（27000319）</p>
                </div>
               <div className="flex flex-col items-center gap-2">
                 <img
                   src="/manus-storage/kenko_mark_59fe0067.png"
                   alt="ひろしま企業健康宣言 健康づくり優良事業所 令和7年度"
                   className="h-24 object-contain"
                 />
                 <p className="text-[11px] text-[#888] text-center leading-tight">ひろしま企業健康宣言<br />健康づくり優良事業所</p>
               </div>
              <div className="flex flex-col items-center gap-2">
                <img
                  src="/manus-storage/ryoritsu_mark_847828ff.webp"
                  alt="仕事と家庭の両立支援"
                  className="w-20 h-20 object-contain"
                />
                <p className="text-[11px] text-[#888] text-center leading-tight">仕事と家庭の<br />両立支援</p>
              </div>
              <div className="flex flex-col items-center gap-2">
                <img
                  src="/manus-storage/dx_certification_mark_c235a624.png"
                  alt="DX認定"
                  className="w-28 h-20 object-contain"
                />
                <p className="text-[11px] text-[#888] text-center leading-tight">DX認定</p>
              </div>
            </div>
          </div>

            {/* アクセスマップ */}
            <div className="mt-10">
              <p className="text-[11px] font-bold tracking-[0.2em] text-[#888] mb-4">ACCESS｜アクセス</p>
              <div className="overflow-hidden border border-[#E0E0E0]">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3239.051878877329!2d132.45357031594624!3d34.39403222706039!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x355aa34a2435cc01%3A0xe2397ceba46b8891!2z44CSNzMwLTAwNTIg5bqD5bO255yM5bqD5bO25biC5Lit5Yy65aSn5omL55S677yS!5e0!3m2!1sja!2sjp!4v1706900000000!5m2!1sja!2sjp"
                  width="100%"
                  height="300"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="リブプロモーション株式会社 地図"
                />
              </div>
              <p className="mt-2 text-[12px] text-[#888]">〒730-0051 広島県広島市中区大手町一丁目7番21号 THE CUBE OTEMACHI 302号室</p>
            </div>
           </div>
           <div>
              <div className="flex items-end justify-between mb-8">
                <SectionHeading en="NEWS" ja="ニュース・プレスリリース" />
                <Link href="/news">
                  <span className="hidden md:flex items-center gap-1 text-[12px] font-bold text-[#C8102E] hover:gap-2 transition-all whitespace-nowrap">
                    すべて見る →
                  </span>
                </Link>
              </div>
              <div className="mt-8 space-y-0">
                {newsLoading ? (
                  <div className="py-8 text-center text-[13px] text-[#999]">読み込み中...</div>
                ) : newsItems.length > 0 ? (
                  newsItems.map((news) => (
                    <Link key={news.id} href={`/news/${news.id}`}>
                      <div className="flex items-start gap-4 py-4 border-b border-[#E0E0E0] hover:bg-[#F7F7F7] transition-colors px-2 -mx-2 cursor-pointer group">
                        <span className="text-[12px] text-[#999] shrink-0 mt-0.5">
                          {news.publishedAt ? new Date(news.publishedAt).toLocaleDateString("ja-JP", { year: "numeric", month: "2-digit" }).replace("/", ".") : ""}
                        </span>
                        <span className="text-[11px] font-bold text-[#C8102E] border border-[#C8102E] px-2 py-0.5 shrink-0">{news.category}</span>
                        <span className="text-[14px] text-[#3D3D3D] group-hover:text-[#C8102E] transition-colors">{news.title}</span>
                      </div>
                    </Link>
                  ))
                ) : (
                  defaultNews.map((news) => (
                    <div key={news.id} className="flex items-start gap-4 py-4 border-b border-[#E0E0E0] hover:bg-[#F7F7F7] transition-colors px-2 -mx-2">
                      <span className="text-[12px] text-[#999] shrink-0 mt-0.5">{news.date}</span>
                      <span className="text-[11px] font-bold text-[#C8102E] border border-[#C8102E] px-2 py-0.5 shrink-0">{news.cat}</span>
                      <span className="text-[14px] text-[#3D3D3D]">{news.title}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="bg-[#F7F7F7] border-t border-[#E0E0E0] py-12">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <p className="text-[13px] text-[#888] mb-1">業務提携のご相談</p>
              <p className="text-[18px] font-bold text-[#1A1A1A]">リブプロモーションと一緒に動きませんか。</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/contact">
                <button className="bg-[#C8102E] text-white text-[13px] font-bold tracking-[0.08em] px-6 py-2.5 hover:bg-[#A00D24] active:scale-[0.97] transition-all duration-200">
                  お問い合わせ
                </button>
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
