import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";
import { Link } from "wouter";

export default function Recruit() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pt-[72px]">
        {/* Hero */}
        <div
          className="relative py-28 bg-cover bg-center"
          style={{ backgroundImage: "url('/manus-storage/recruit_team_c3cb5669.jpg')" }}
        >
          <div className="absolute inset-0 bg-[#3D3D3D]/75" />
          <div className="relative max-w-[1280px] mx-auto px-6 lg:px-10">
            <SectionHeading en="RECRUIT" ja="採用情報" light />
            <p className="mt-4 text-[15px] text-white/80 max-w-[600px] leading-relaxed">
              自分の足で立って歩いていく力を身につける。<br />
              リブプロモーションで、あなたの可能性を広げませんか。
            </p>
          </div>
        </div>

        {/* Message */}
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <div>
              <SectionHeading en="MESSAGE" ja="代表メッセージ" />
              <div className="mt-6 space-y-4 text-[14px] text-[#666] leading-[2]">
                <p>リブプロモーションは「自分の足で立って歩いていく力を身につける」という理念のもと、社員一人ひとりが主体的に成長できる環境を大切にしています。</p>
                <p>副業・起業バックアップ制度をはじめ、社員が自分のビジネスを持つことを推奨しています。会社の仕事を通じて得たスキルや人脈を活かして、個人としても成長してほしいと考えています。</p>
                <p>「全員が主役になれる会社」を目指して、一緒に歩んでいただける仲間を募集しています。</p>
              </div>
              <div className="mt-6 flex items-center gap-3">
                <div className="w-1 h-12 bg-[#C8102E]" />
                <div>
                  <p className="text-[12px] text-[#999]">代表取締役</p>
                  <p className="text-[16px] font-bold text-[#3D3D3D]">リブプロモーション</p>
                </div>
              </div>
            </div>
            <div className="bg-[#F7F7F7] p-8">
              <h3 className="text-[14px] font-bold text-[#C8102E] tracking-[0.1em] mb-6">BENEFITS — 働く環境・福利厚生</h3>
              <ul className="space-y-4">
                {[
                  { icon: "🏥", title: "健康経営認定企業", desc: "経済産業省認定の健康経営優良法人" },
                  { icon: "🚀", title: "副業・起業バックアップ制度", desc: "社員の独立・起業を会社が応援" },
                  { icon: "📋", title: "一般事業主行動計画", desc: "働きやすい職場環境の整備に取り組む" },
                  { icon: "📈", title: "成長ロードマップ", desc: "入社後のキャリアパスが明確" },
                ].map((b) => (
                  <li key={b.title} className="flex items-start gap-4">
                    <span className="text-2xl">{b.icon}</span>
                    <div>
                      <p className="text-[14px] font-bold text-[#3D3D3D]">{b.title}</p>
                      <p className="text-[12px] text-[#999] mt-0.5">{b.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Job Listings */}
        <div className="bg-[#F7F7F7] py-16">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <SectionHeading en="OPENINGS" ja="募集要項" />
            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { type: "正社員", role: "セールスプロモーションスタッフ", detail: "携帯キャリアショップでのイベント運営・スタッフ管理" },
                { type: "アルバイト", role: "イベントスタッフ", detail: "週末を中心としたイベント補助スタッフ。未経験歓迎" },
                { type: "業務委託", role: "Webデザイナー・コーダー", detail: "ホームページ制作・LP制作のパートナー募集" },
              ].map((job) => (
                <div key={job.role} className="bg-white border border-[#E0E0E0] p-6 hover:shadow-md transition-shadow">
                  <span className="inline-block bg-[#C8102E] text-white text-[11px] font-bold px-3 py-1 tracking-[0.08em] mb-4">
                    {job.type}
                  </span>
                  <h4 className="text-[16px] font-bold text-[#3D3D3D] mb-2">{job.role}</h4>
                  <p className="text-[13px] text-[#666] leading-relaxed">{job.detail}</p>
                  <Link href="/contact">
                    <button className="mt-6 w-full border border-[#C8102E] text-[#C8102E] text-[12px] font-bold py-2.5 hover:bg-[#C8102E] hover:text-white transition-all duration-200">
                      応募・詳細を見る
                    </button>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
