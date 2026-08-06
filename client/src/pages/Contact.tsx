import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";
import { useState, useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { trpc } from "@/lib/trpc";

const RECAPTCHA_SITE_KEY = "6Ldh-GUtAAAAAIcnGtrM0qeABg3E3ZHIVaDzagVj";

// reCAPTCHA v3 token取得
function executeRecaptcha(action: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const w = window as unknown as { grecaptcha?: { ready: (cb: () => void) => void; execute: (key: string, opts: { action: string }) => Promise<string> } };
    if (!w.grecaptcha) { reject(new Error("reCAPTCHA not loaded")); return; }
    w.grecaptcha.ready(() => {
      w.grecaptcha!.execute(RECAPTCHA_SITE_KEY, { action }).then(resolve).catch(reject);
    });
  });
}

const privacyItems = [
  { num: "1", title: "事業者の氏名または名称", body: "リブプロモーション株式会社" },
  { num: "2", title: "個人情報保護管理者（若しくはその代理人）の氏名又は職名、所属及び連絡先", body: "個人情報保護管理者：笹田\n連絡先：当社のHPに掲載している問合せフォームよりご連絡くださいませ" },
  { num: "3", title: "個人情報の利用目的", body: "お預かりした個人情報は、当社の各事業に関するお問合せへの対応に利用します。" },
  { num: "4", title: "個人情報の第三者提供について", body: "ご本人の同意がある場合または法令に基づく場合を除き、今回ご入力いただく個人情報は第三者に提供しません。" },
  { num: "5", title: "個人情報の取扱いの委託について", body: "個人情報の取扱いを外部に委託する場合は、当社が規定する個人情報管理基準を満たす企業を選定して委託を行い、適切な取扱いが行われるよう監督します。" },
  { num: "6", title: "取得した個人情報の開示等及びお問合せ窓口", body: "本人からの求めにより、当社が本件により取得した個人情報の利用目的の通知・開示・内容の訂正・追加または削除・利用の停止・消去（「開示等」といいます。）に応じます。\n開示等に応じる窓口は、当該の「問い合わせフォーム」になります。" },
  { num: "7", title: "個人情報を与えることの任意性及び当該情報を与えなかった場合に生じる結果", body: "個人情報を取得する項目は、全てご本人によってご提供いただくものです。ただし、必要な項目をいただけない場合、利用目的に記載の諸手続又は処理に支障が生じる可能性があります。" },
  { num: "8", title: "本人が容易に知覚できない方法による個人情報の取得", body: "本フォームでは、セッション管理のためCookieを使用しています。" },
];

export default function Contact() {
  const [form, setForm] = useState({
    name: "", company: "", email: "", tel: "", type: "", message: "",
    // ハニーポット（隠しフィールド）
    website: "",
  });
  const [agreed, setAgreed] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [spamError, setSpamError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formLoadTime = useRef<number>(Date.now());

  const submitContact = trpc.contact.submit.useMutation({
    onSuccess: () => {
      setSubmitted(true);
    },
    onError: (err) => {
      setSpamError(err.message || "送信中にエラーが発生しました。しばらくしてから再度お試しください。");
    },
  });

  useEffect(() => {
    formLoadTime.current = Date.now();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSpamError("");

    // ❶ ハニーポットチェック
    if (form.website !== "") {
      setSpamError("送信できませんでした。");
      return;
    }

    // ❷ 時間チェック（3秒未満は弾く）
    const elapsed = Date.now() - formLoadTime.current;
    if (elapsed < 3000) {
      setSpamError("送信が早すぎます。少し時間をおいて再度お試しください。");
      return;
    }

    // ❸ 同意チェック
    if (!agreed) {
      setSpamError("個人情報の取扱いへの同意が必要です。");
      return;
    }

    // ❹ reCAPTCHA v3
    setIsSubmitting(true);
    try {
      const token = await executeRecaptcha("contact_submit");
      if (!token) {
        setSpamError("reCAPTCHAの検証に失敗しました。ページを再読み込みしてお試しください。");
        setIsSubmitting(false);
        return;
      }
      // tRPC経由でサーバーに送信（Resendでメール送信）
      await submitContact.mutateAsync({
        name: form.name,
        company: form.company || undefined,
        email: form.email,
        tel: form.tel || undefined,
        type: form.type,
        message: form.message,
      });
    } catch {
      setSpamError("送信中にエラーが発生しました。しばらくしてから再度お試しください。");
    } finally {
      setIsSubmitting(false);
    }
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
                href="https://lin.ee/x4cYw8T"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block hover:opacity-80 active:scale-[0.97] transition-all duration-200"
              >
                <img src="https://scdn.line-apps.com/n/line_add_friends/btn/ja.png" alt="友だち追加" height="36" style={{border: 0}} />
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
                {/* PC向けQRコード */}
                <div className="hidden md:flex flex-col items-center mb-3 gap-1">
                  <a href="https://lin.ee/x4cYw8T" target="_blank" rel="noopener noreferrer">
                    <img src="/manus-storage/line_qr_57264659.png" alt="LINE QRコード" className="w-28 h-28 object-contain" />
                  </a>
                  <p className="text-[11px] text-[#999]">QRコードを読み取って友だち追加</p>
                </div>
                <a
                  href="https://lin.ee/x4cYw8T"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center w-full hover:opacity-80 active:scale-[0.97] transition-all duration-200 py-2"
                >
                  <img src="https://scdn.line-apps.com/n/line_add_friends/btn/ja.png" alt="友だち追加" height="36" style={{border: 0}} />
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
                  {/* ハニーポット（CSSで非表示・ボット対策） */}
                  <div style={{ position: "absolute", left: "-9999px", top: "-9999px" }} aria-hidden="true">
                    <label htmlFor="hp_website">ウェブサイト（入力しないでください）</label>
                    <input
                      id="hp_website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={form.website}
                      onChange={(e) => setForm({ ...form, website: e.target.value })}
                    />
                  </div>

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

                  {/* 個人情報の取扱いについて */}
                  <div className="border border-[#E0E0E0] bg-[#FAFAFA]">
                    <div className="px-5 py-4 border-b border-[#E0E0E0] bg-white">
                      <p className="text-[13px] font-bold text-[#3D3D3D]">お問い合わせにおける個人情報の取扱いについて</p>
                    </div>
                    <div className="px-5 py-4 max-h-64 overflow-y-auto space-y-4">
                      {privacyItems.map((item) => (
                        <div key={item.num}>
                          <p className="text-[12px] font-bold text-[#3D3D3D] mb-1">（{item.num}）{item.title}</p>
                          <p className="text-[12px] text-[#555] leading-relaxed whitespace-pre-line">{item.body}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 同意チェックボックス */}
                  <div className="flex items-start gap-3">
                    <input
                      id="agree"
                      type="checkbox"
                      checked={agreed}
                      onChange={(e) => setAgreed(e.target.checked)}
                      className="mt-1 w-4 h-4 accent-[#C8102E] cursor-pointer shrink-0"
                      required
                    />
                    <label htmlFor="agree" className="text-[13px] text-[#3D3D3D] leading-relaxed cursor-pointer">
                      上記の「個人情報の取扱いについて」を読み、内容に同意の上で送信します。<span className="text-[#C8102E] ml-1">*</span>
                    </label>
                  </div>

                  {/* reCAPTCHA バッジ説明 */}
                  <p className="text-[11px] text-[#999] leading-relaxed">
                    このサイトはreCAPTCHAによって保護されており、Googleの
                    <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="underline hover:text-[#C8102E]">プライバシーポリシー</a>と
                    <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer" className="underline hover:text-[#C8102E]">利用規約</a>が適用されます。
                  </p>

                  {spamError && (
                    <p className="text-[13px] text-[#C8102E] bg-[#FFF0F0] border border-[#C8102E]/30 px-4 py-3">{spamError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={!agreed || isSubmitting}
                    className="flex items-center justify-center gap-2 w-full bg-[#C8102E] text-white text-[14px] font-bold py-4 tracking-[0.08em] hover:bg-[#A00D24] active:scale-[0.99] transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100"
                  >
                    {isSubmitting ? "送信中..." : <><span>送信する</span><ArrowRight size={16} /></>}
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
