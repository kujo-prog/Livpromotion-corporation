import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";
import { Link } from "wouter";
import { Play, ChevronDown } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { fetchJobListings, type JobListingItem } from "@/lib/microcms";

// アコーディオン形式の求人カード
function JobCard({ job, isOpen, onToggle }: { job: JobListingItem; isOpen: boolean; onToggle: () => void }) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState(0);

  useEffect(() => {
    if (contentRef.current) {
      setContentHeight(contentRef.current.scrollHeight);
    }
  }, [job.detail]);

  return (
    <div className="bg-white border border-[#E0E0E0] hover:shadow-md transition-shadow">
      {/* ヘッダー部分（常時表示） */}
      <div className="p-6">
        <span className="inline-block bg-[#C8102E] text-white text-[11px] font-bold px-3 py-1 tracking-[0.08em] mb-4">
          {job.type}
        </span>
        <h4 className="text-[16px] font-bold text-[#3D3D3D] mb-2">{job.role}</h4>
        <p className="text-[11px] text-[#888] mb-4">📍 {job.location}</p>
        {/* アコーディオントグルボタン */}
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-between border border-[#C8102E] text-[#C8102E] text-[12px] font-bold py-2.5 px-4 hover:bg-[#C8102E] hover:text-white transition-all duration-200"
          aria-expanded={isOpen}
        >
          <span>詳細を見る</span>
          <ChevronDown
            size={16}
            className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
          />
        </button>
      </div>
      {/* アコーディオン展開部分 */}
      <div
        className="overflow-hidden transition-all duration-300 ease-out"
        style={{ maxHeight: isOpen ? `${contentHeight}px` : "0px" }}
      >
        <div ref={contentRef} className="px-6 pb-6 border-t border-[#E0E0E0]">
          <p className="text-[13px] text-[#666] leading-relaxed pt-4 whitespace-pre-line">{job.detail}</p>
          <Link href="/contact">
            <button className="mt-5 w-full bg-[#C8102E] text-white text-[12px] font-bold py-2.5 hover:bg-[#A00D24] active:scale-[0.97] transition-all duration-200">
              この求人に応募する
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}

// 静的フォールバックデータ（microCMSにデータがない場合に使用）
const fallbackJobListings: JobListingItem[] = [
  {
    id: "1", createdAt: "", updatedAt: "", publishedAt: "", revisedAt: "",
    type: "正社員",
    role: "展示会営業スタッフ",
    location: "広島・全国各地",
    detail: "展示会ブースでの呼び込み・リスト獲得・商談アシスト。未経験から営業のプロへ。",
    status: "募集中",
  },
  {
    id: "2", createdAt: "", updatedAt: "", publishedAt: "", revisedAt: "",
    type: "正社員",
    role: "セールスプロモーションリーダー",
    location: "広島・全国各地",
    detail: "スタッフのマネジメント・クライアント折衝・現場改善提案。マネジメント経験者優遇。",
    status: "募集中",
  },
  {
    id: "3", createdAt: "", updatedAt: "", publishedAt: "", revisedAt: "",
    type: "アルバイト",
    role: "イベントスタッフ",
    location: "広島・岡山・山口",
    detail: "週末を中心としたイベント補助スタッフ。学歴・コネ・スキル不問。やる気があれば大歓迎。",
    status: "募集中",
  },
  {
    id: "4", createdAt: "", updatedAt: "", publishedAt: "", revisedAt: "",
    type: "業務委託",
    role: "Webデザイナー・コーダー",
    location: "リモート可",
    detail: "ホームページ制作・LP制作のパートナー募集。週10〜20時間から相談可能。",
    status: "募集中",
  },
];

const benefits = [
  { icon: "🏥", title: "健康経営認定企業", desc: "経済産業省認定の健康経営優良法人" },
  { icon: "🚀", title: "副業・起業バックアップ制度", desc: "社員の独立・起業を会社が全力で応援" },
  { icon: "📋", title: "一般事業主行動計画", desc: "働きやすい職場環境の整備に取り組む" },
  { icon: "📈", title: "明確なキャリアパス", desc: "入社後の成長ロードマップが明確" },
  { icon: "🎓", title: "営業スクリプト研修", desc: "再現性のある営業力を体系的に習得" },
  { icon: "🤝", title: "副業・社内起業OK", desc: "本業と並行して自分のビジネスを持てる" },
];

// デモ用の縦型動画URL（YouTube Shorts）
const shortVideos = [
  { url: "https://www.youtube.com/embed/dQw4w9WgXcQ", title: "社内の雰囲気" },
  { url: "https://www.youtube.com/embed/dQw4w9WgXcQ", title: "1日の流れ" },
  { url: "https://www.youtube.com/embed/dQw4w9WgXcQ", title: "先輩社員の声" },
];

export default function Recruit() {
  const [cmsJobListings, setCmsJobListings] = useState<JobListingItem[]>([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [openJobId, setOpenJobId] = useState<string | null>(null);

  useEffect(() => {
    fetchJobListings(20)
      .then((res) => {
        if (res.contents.length > 0) {
          setCmsJobListings(res.contents);
        } else {
          setCmsJobListings(fallbackJobListings);
        }
      })
      .catch(() => setCmsJobListings(fallbackJobListings))
      .finally(() => setJobsLoading(false));
  }, []);

  const jobListings = cmsJobListings.length > 0 ? cmsJobListings : fallbackJobListings;

  return (
    <div className="min-h-screen flex flex-col font-['Noto_Sans_JP',sans-serif]">
      <Header />
      <main className="flex-1 pt-[72px]">
        {/* Hero */}
        <div
         className="relative py-28 bg-cover bg-center"
          style={{ backgroundImage: "url('/manus-storage/recruit_team_fixed_e7858a31.png')" }}
        >
          <div className="absolute inset-0 bg-[#3D3D3D]/75" />
          <div className="relative max-w-[1280px] mx-auto px-6 lg:px-10">
            <SectionHeading en="RECRUIT" ja="採用情報" light />
            <p className="mt-4 text-[18px] lg:text-[24px] font-bold text-white max-w-[700px] leading-relaxed">
              学歴・コネ・スキル不問。<br />
              <span className="text-[#C8102E]">営業力</span>が、最高のスタートライン。
            </p>
            <p className="mt-4 text-[14px] text-white/70 max-w-[600px] leading-relaxed">
              地方の若者に、再現性のある営業力を。<br />
              それが、リブプロモーションの社会的使命です。
            </p>
          </div>
        </div>

        {/* Social Mission */}
        <div className="bg-[#1A1A1A] py-16">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <div className="max-w-3xl">
              <p className="text-[11px] font-bold tracking-[0.25em] text-[#C8102E] mb-4">SOCIAL MISSION</p>
          <h2 className="text-[24px] lg:text-[32px] font-bold text-white leading-tight mb-6">
            「学歴・コネ・スキルがない」は、<br />最高のスタートライン。
          </h2>
          <p className="text-[15px] text-[#aaa] leading-[2]">
            日本の地方には、可能性を持ちながらも「学歴がない」「コネがない」「スキルがない」という理由で
            チャンスを掴めずにいる若者が大勢います。<br /><br />
            私たちは、営業力こそが最も強く、最も再現性の高い「人生を変えるスキル」だと信じています。
            誰でも学べる仕組みをつくり、成果を出す体験を積み重ねることで、
            自分の足で立って歩いていける人材を育てる。<br /><br />
            それがリブプロモーションの採用であり、社会への貢献です。
          </p>
            </div>
          </div>
        </div>

        {/* Short Videos — 縦型動画 */}
        <div className="py-16 bg-[#F7F7F7]">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <SectionHeading en="CULTURE" ja="社内の雰囲気・リアルな声" />
            <p className="mt-4 text-[13px] text-[#888] mb-10">※ デモ動画です。実際の動画URLに差し替えてください。</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {shortVideos.map((v, i) => (
                <div key={i} className="bg-white border border-[#E0E0E0] overflow-hidden">
                  <div className="relative" style={{ paddingBottom: "177.78%" }}>
                    <iframe
                      src={v.url}
                      title={v.title}
                      className="absolute inset-0 w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  <div className="p-4 flex items-center gap-2">
                    <Play size={14} className="text-[#C8102E]" />
                    <span className="text-[13px] font-medium text-[#3D3D3D]">{v.title}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Message + Benefits */}
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
            <div>
              <SectionHeading en="MESSAGE" ja="代表メッセージ" />
             <div className="mt-6 space-y-4 text-[14px] text-[#666] leading-[2]">
                <p>学歴や職歴よりも、「どんな人生を歩みたいのか」を聞かせてください。
                当社には、あなたの可能性を引き出す仕組みと環境があります。</p>
                <p>副業・起業バックアップ制度もあります。会社で学んだスキルを活かして、
                いつか自分のビジネスを持つことも応援しています。「全員が主役になれる会社」を目指しています。</p>
              </div>
              <div className="mt-6 flex items-center gap-3">
                <div className="w-1 h-12 bg-[#C8102E]" />
                <div className="flex-1">
                  <p className="text-[12px] text-[#999]">代表取締役</p>
                  <p className="text-[16px] font-bold text-[#3D3D3D]">リブプロモーション株式会社</p>
                  <img
                    src="/manus-storage/signature_64ebbf93.png"
                    alt="横山貴行 署名"
                    className="mt-3 h-20 w-auto opacity-85 ml-auto block"
                  />
                </div>
              </div>
            </div>
            <div className="overflow-hidden">
              <img
                src="/manus-storage/ceo_profile_6b894d92.webp"
                alt="代表取締役 横山貴行"
                className="w-full object-cover object-top"
                style={{ maxHeight: "480px" }}
              />
            </div>
          </div>
        </div>

        {/* Job Listings */}
        <div className="bg-[#F7F7F7] py-16">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <SectionHeading en="OPENINGS" ja="募集要項" />
            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {jobListings.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  isOpen={openJobId === job.id}
                  onToggle={() => setOpenJobId(openJobId === job.id ? null : job.id)}
                />
              ))}
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="py-16 bg-white border-t border-[#E0E0E0]">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10 text-center">
            <p className="text-[13px] text-[#888] mb-2">まずは話を聞くだけでも大丈夫です</p>
            <h3 className="text-[24px] font-bold text-[#1A1A1A] mb-6">あなたの「やりたい」を、聞かせてください。</h3>
            <Link href="/contact">
              <button className="bg-[#C8102E] text-white text-[14px] font-bold tracking-[0.08em] px-10 py-4 hover:bg-[#A00D24] active:scale-[0.97] transition-all duration-200">
            採用について聞いてみる
              </button>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
