import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";
import { useState } from "react";
import { ArrowRight } from "lucide-react";

export default function Contact() {
  const [form, setForm] = useState({ name: "", company: "", email: "", tel: "", type: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pt-[72px]">
        {/* Hero */}
        <div className="bg-[#3D3D3D] py-16">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <SectionHeading en="CONTACT" ja="相談・見積りの依頼" light />
            <p className="mt-4 text-[14px] text-[#ccc] max-w-[600px] leading-relaxed">
              サービス内容・費用・対応範囲について、まず話を聞くだけでも構いません。<br />
              2営業日以内に担当者よりご連絡します。
            </p>
            {/* LINE Quick Contact */}
            <div className="mt-8">
              <p className="text-[12px] text-[#aaa] mb-3 tracking-[0.08em]">LINEでも気軽にご相談いただけます</p>
              <a
                href="https://lin.ee/XXXXXXX"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 bg-[#06C755] hover:bg-[#05a848] active:scale-[0.97] transition-all duration-200 px-6 py-3"
              >
                <img
                  src="/manus-storage/line_icon_3d8f621e.png"
                  alt="LINE"
                  className="w-6 h-6 object-contain"
                />
                <span className="text-white text-[14px] font-bold tracking-[0.05em]">LINEで相談する</span>
              </a>
            </div>
          </div>
        </div>

        {/* Trust row */}
        <div className="border-b border-[#E0E0E0] bg-white">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-5">
            <div className="flex flex-wrap gap-8">
              {["Pマーク取得企業", "健康経営優良法人認定", "全国対応可能", "2営業日以内に返信"].map((t) => (
                <div key={t} className="flex items-center gap-2 text-[13px] text-[#666]">
                  <span className="w-1.5 h-1.5 bg-[#C8102E] rounded-full" />
                  {t}
                </div>
              ))}
              <div className="flex items-center gap-2 text-[13px] text-[#06C755] font-medium">
                <img src="/manus-storage/line_icon_3d8f621e.png" alt="LINE" className="w-4 h-4 object-contain" />
                LINEでも受付中
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-16">

            {/* Info panel */}
            <div className="lg:col-span-2">
              <h3 className="text-[15px] font-bold text-[#3D3D3D] mb-6 flex items-center gap-2">
                <span className="w-1 h-5 bg-[#C8102E] inline-block" />
                こんな課題をお持ちの方へ
              </h3>
              <ul className="space-y-3 mb-10">
                {[
                  "集客・問い合わせ数を増やしたい",
                  "ホームページを持っていない・古い",
                  "イベント・販促施策を強化したい",
                  "採用・人材育成に課題がある",
                  "VMD・売場改善をしたい",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[14px] text-[#666]">
                    <span className="text-[#C8102E] font-bold mt-0.5 shrink-0">→</span>
                    {item}
                  </li>
                ))}
              </ul>
              <div className="bg-[#F7F7F7] border border-[#E0E0E0] p-6">
                <p className="text-[12px] font-bold text-[#C8102E] tracking-[0.1em] mb-2">RESPONSE TIME</p>
                <p className="text-[28px] font-black text-[#3D3D3D]">2営業日以内</p>
                <p className="text-[12px] text-[#999] mt-1">に担当者よりご連絡します</p>
              </div>
              {/* LINE CTA card */}
              <div className="mt-6 border border-[#06C755]/30 bg-[#f0fdf4] p-5">
                <div className="flex items-center gap-3 mb-3">
                  <img src="/manus-storage/line_icon_3d8f621e.png" alt="LINE" className="w-8 h-8 object-contain" />
                  <div>
                    <p className="text-[13px] font-bold text-[#1A1A1A]">LINEで気軽に相談</p>
                    <p className="text-[11px] text-[#666]">返信スピードが最も速い窓口です</p>
                  </div>
                </div>
                <a
                  href="https://lin.ee/XXXXXXX"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full bg-[#06C755] hover:bg-[#05a848] active:scale-[0.97] transition-all duration-200 text-white text-[13px] font-bold py-3"
                >
                  <img src="/manus-storage/line_icon_3d8f621e.png" alt="" className="w-5 h-5 object-contain" />
                  友だち追加してメッセージを送る
                </a>
              </div>
            </div>

            {/* Form */}
            <div className="lg:col-span-3">
              {submitted ? (
                <div className="text-center py-20">
                  <div className="w-16 h-16 bg-[#C8102E] flex items-center justify-center mx-auto mb-6">
                    <span className="text-white text-2xl font-bold">✓</span>
                  </div>
                  <h3 className="text-[22px] font-bold text-[#3D3D3D] mb-3">送信完了しました</h3>
                  <p className="text-[14px] text-[#666]">ご連絡ありがとうございます。担当者より2営業日以内にご連絡します。</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {[
                    { label: "お名前", key: "name", type: "text", required: true },
                    { label: "会社名・屋号", key: "company", type: "text", required: false },
                    { label: "メールアドレス", key: "email", type: "email", required: true },
                    { label: "電話番号", key: "tel", type: "tel", required: false },
                  ].map((field) => (
                    <div key={field.key}>
                      <label className="block text-[13px] font-bold text-[#3D3D3D] mb-2">
                        {field.label}
                        {field.required && <span className="text-[#C8102E] ml-1">*</span>}
                      </label>
                      <input
                        type={field.type}
                        required={field.required}
                        value={form[field.key as keyof typeof form]}
                        onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                        className="w-full border border-[#E0E0E0] px-4 py-3 text-[14px] text-[#3D3D3D] focus:outline-none focus:border-[#C8102E] transition-colors"
                      />
                    </div>
                  ))}
                  <div>
                    <label className="block text-[13px] font-bold text-[#3D3D3D] mb-2">
                      お問い合わせ種別 <span className="text-[#C8102E]">*</span>
                    </label>
                    <select
                      required
                      value={form.type}
                      onChange={(e) => setForm({ ...form, type: e.target.value })}
                      className="w-full border border-[#E0E0E0] px-4 py-3 text-[14px] text-[#3D3D3D] focus:outline-none focus:border-[#C8102E] transition-colors bg-white"
                    >
                      <option value="">選択してください</option>
                      <option value="service">サービスについて</option>
                      <option value="price">料金・お見積りについて</option>
                      <option value="jv">業務提携・JVのご相談</option>
                      <option value="recruit">採用について</option>
                      <option value="media">取材・メディア掲載のご依頼</option>
                      <option value="seminar">セミナー・研修について</option>
                      <option value="other">その他</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[13px] font-bold text-[#3D3D3D] mb-2">
                      お問い合わせ内容 <span className="text-[#C8102E]">*</span>
                    </label>
                    <textarea
                      required
                      rows={6}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="w-full border border-[#E0E0E0] px-4 py-3 text-[14px] text-[#3D3D3D] focus:outline-none focus:border-[#C8102E] transition-colors resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="flex items-center justify-center gap-2 w-full bg-[#C8102E] text-white text-[14px] font-bold py-4 tracking-[0.08em] hover:bg-[#A00D24] active:scale-[0.99] transition-all duration-200"
                  >
                    送信する <ArrowRight size={16} />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
