import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";

const usagePurposes = [
  { type: "取引先情報", purpose: "WEBサイト制作、システム開発、業務管理、各種連絡、請求、支払い管理のため" },
  { type: "従業者情報", purpose: "従業者管理に係わる業務に利用するため（業務・労務・人事管理業務、給与関連業務、福利厚生業務など）" },
  { type: "採用応募者情報", purpose: "採用に係わる業務に利用するため（採用に関する情報提供、採用可否判断、採用業務に関する連絡など）" },
  { type: "退職者情報", purpose: "退職者との連絡、退職者からのお問合せへの対応に利用するため" },
  { type: "お問合せ者情報", purpose: "お問合せに回答するため" },
  { type: "本人および代理人の情報（開示等請求時）", purpose: "開示等の求めに回答するため" },
  { type: "受託した業務により取得した個人情報", purpose: "契約及びそれに伴う連絡、受託業務の遂行、アフターケアなどに利用するため" },
];

const thirdPartyExceptions = [
  "本人の同意を得た場合",
  "法令に基づき開示が必要である場合",
  "行政機関、地方公共団体より要請があり、法令を遵守した事務手続きが必要である場合",
  "人命や身体の危機に関わる緊急時に第三者へ連絡が必要な際、本人の同意を得ることが困難である場合",
  "本人が希望するサービス等を行うために当社が業務を委託する業者に対して開示する場合",
  "その他提供することについて特別な理由がある場合",
];

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1 pt-[72px]">
        {/* Hero */}
        <div className="bg-[#F5F5F5] py-16 border-b border-[#E0E0E0]">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <SectionHeading as="h1" en="PRIVACY POLICY" ja="個人情報保護方針" />
          </div>
        </div>

        {/* Intro */}
        <div className="bg-white py-16">
          <div className="max-w-[860px] mx-auto px-6 lg:px-10">
            <p className="text-[14px] text-[#444] leading-[2] mb-8">
              リブプロモーション株式会社は、当社の事業を実施する上で、お客様の個人情報がプライバシーを構成する重要な情報であることを深く認識し、業務において個人情報を取り扱う場合には、個人情報に関する法令及び個人情報保護のために定めた社内規程を定め、また、組織体制を整備し、個人情報の適切な保護に努めることにより、お客様を尊重し、当社に対する期待と信頼に応えていきます。
            </p>
            <div className="space-y-4 text-[14px] text-[#444] leading-[2]">
              <p>当社は、事業活動の範囲内で個人情報の利用目的を特定し、その目的達成のために必要な限度で公正かつ適正に個人情報の取得、利用及び提供を行います。また、取得した個人情報の目的外利用をしないよう処置を講じます。</p>
              <p>当社は、個人情報に関する法令、国が定める指針、その他の規範及び社会秩序を遵守し、個人情報の適切な保護に努めます。</p>
              <p>当社は、私たちが取り扱う個人情報について、不正アクセス、紛失、破壊、改ざん、漏えいなどの危険を十分に認識し、合理的な安全対策を実施するとともに、問題が発生した場合は適切な是正措置を講じます。</p>
              <p>当社は、私たちが取り扱う個人情報について、本人から開示、訂正、利用停止及び苦情相談等のお問い合わせがあった場合は適正に対応します。</p>
              <p>当社は、個人情報保護に関する管理規定及び管理体制を整備し、全社員で徹底して運用するとともに定期的な見直しを行い、個人情報保護マネジメントシステムの継続的な改善に努めます。改訂する場合には、本個人情報保護方針をアップデートするものとし、アップデート後に当社の事業利用した時点で本個人情報保護方針についてもアップデート後の内容について同意したものとみなします。</p>
            </div>
            <div className="mt-10 pt-8 border-t border-[#E0E0E0] text-[13px] text-[#666] space-y-1">
              <p>制定：2023年3月1日　最終改訂日：2026年3月1日</p>
              <p>リブプロモーション株式会社　代表取締役：横山 貴行</p>
              <p>〒730-0051 広島県広島市中区大手町一丁目7番21号 THE CUBE OTEMACHI 302号室</p>
              <p>個人情報保護管理者：笹田　連絡先：当社HPの問合せフォームよりご連絡ください</p>
            </div>
          </div>
        </div>

        {/* Section 1: 利用目的 */}
        <div className="bg-[#F9F9F9] py-16">
          <div className="max-w-[860px] mx-auto px-6 lg:px-10">
            <h2 className="text-[11px] font-bold tracking-[0.25em] text-[#C8102E] mb-3">01</h2>
            <h3 className="text-[20px] font-bold text-[#1A1A1A] mb-8">個人情報の取扱いについて</h3>
            <p className="text-[13px] text-[#555] mb-6 leading-[1.9]">当社は、個人情報を次の利用目的の範囲内で利用いたします。</p>
            <div className="border border-[#DDD] overflow-hidden">
              <div className="grid grid-cols-2 bg-[#EFEFEF] px-5 py-3 text-[11px] font-bold tracking-[0.1em] text-[#555]">
                <span>個人情報の種別</span>
                <span>利用目的</span>
              </div>
              {usagePurposes.map((row, i) => (
                <div key={i} className={`grid grid-cols-2 px-5 py-4 border-t border-[#E8E8E8] ${i % 2 === 0 ? "bg-white" : "bg-[#FAFAFA]"}`}>
                  <span className="text-[13px] text-[#333] pr-4 leading-[1.7]">{row.type}</span>
                  <span className="text-[13px] text-[#555] leading-[1.7]">{row.purpose}</span>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[12px] text-[#888] leading-[1.9]">
              ※上記の「受託した業務により取得した個人情報」以外は保有個人データ扱いです。
            </p>
            <div className="mt-10 pt-8 border-t border-[#E0E0E0]">
              <p className="text-[13px] text-[#555] leading-[1.9]">
                当社では、個人情報をより厳正に取り扱うため、JIS Q 15001に準拠した個人情報保護方針を基に、個人情報保護規程等を策定し、外的環境を把握した上で個人情報保護マネジメントシステムを運用しております。安全管理措置の詳細については下記「お問い合わせ」よりお問い合わせください。
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: 第三者提供 */}
        <div className="bg-white py-16">
          <div className="max-w-[860px] mx-auto px-6 lg:px-10">
            <h2 className="text-[11px] font-bold tracking-[0.25em] text-[#C8102E] mb-3">02</h2>
            <h3 className="text-[20px] font-bold text-[#1A1A1A] mb-6">個人情報の第三者への提供について</h3>
            <p className="text-[13px] text-[#555] leading-[1.9] mb-6">当社は、取得した個人情報を、下記のいずれかに該当する場合を除き、第三者に提供することはありません。</p>
            <ul className="space-y-3">
              {thirdPartyExceptions.map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-[13px] text-[#555] leading-[1.7]">
                  <span className="text-[#C8102E] font-bold mt-0.5 shrink-0">→</span>
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-8 text-[13px] text-[#555] leading-[1.9]">
              当社では個人情報の取扱い業務を委託することがあります。この場合は委託先の選定評価を行い、委託する事業者と必要な契約書などの締結を行って、個人情報を適正に管理できるようにいたします。
            </p>
          </div>
        </div>

        {/* Section 3: 開示等の請求 */}
        <div className="bg-[#F9F9F9] py-16">
          <div className="max-w-[860px] mx-auto px-6 lg:px-10">
            <h2 className="text-[11px] font-bold tracking-[0.25em] text-[#C8102E] mb-3">03</h2>
            <h3 className="text-[20px] font-bold text-[#1A1A1A] mb-6">開示等の請求等の手続きについて</h3>
            <p className="text-[13px] text-[#555] leading-[1.9] mb-6">
              当社の保有する個人情報に関して本人又は代理人は「利用目的の通知、開示、内容の訂正、追加又は削除、利用の停止、消去、第三者への提供の停止及び第三者提供記録の開示」を求めることができます。
            </p>
            <div className="space-y-6 text-[13px] text-[#888] leading-[1.9]">
              <div>
                <p className="text-[12px] font-bold text-[#333] mb-2">① 本人確認書類（本人申請の場合）</p>
                <p>運転免許証、マイナンバーカード、パスポート等の写真付き本人確認書類の写し（有効期限内のもの）および住民票の写し（請求日前30日以内に作成されたもの）</p>
              </div>
              <div>
                <p className="text-[12px] font-bold text-[#333] mb-2">② 代理人申請の場合</p>
                <p>上記①に加え、代理人確認書類・代理人住民票・委任状（弁護士の場合は登録番号のわかる書類）</p>
              </div>
              <div>
                <p className="text-[12px] font-bold text-[#333] mb-2">手数料</p>
                <p>1,100円（利用目的の通知または開示の場合のみ）</p>
              </div>
            </div>
          </div>
        </div>

        {/* Section 4: お問い合わせ・苦情 */}
        <div className="bg-white py-16">
          <div className="max-w-[860px] mx-auto px-6 lg:px-10">
            <h2 className="text-[11px] font-bold tracking-[0.25em] text-[#C8102E] mb-3">04</h2>
            <h3 className="text-[20px] font-bold text-[#1A1A1A] mb-6">お問い合わせ・苦情について</h3>
            <div className="border border-[#DDD] p-8 space-y-3 text-[13px] text-[#555] leading-[1.9]">
              <p>〒730-0051 広島県広島市中区大手町一丁目7番21号 THE CUBE OTEMACHI 302号室</p>
              <p>リブプロモーション株式会社　個人情報保護管理者：笹田</p>
              <p>連絡先：当社HPに掲載している問合せフォームよりご連絡くださいませ</p>
              <div className="pt-4 border-t border-[#E0E0E0]">
                <p className="text-[12px] text-[#888]">
                  書面の送付先は、所定の用紙にご記入いただいた本人又は代理人の住所とします。本人又は代理人を証明する書類に本籍地が明示されている場合は消去していただいて結構です。当社が入手してから6か月以内に責任を持って廃棄いたします。
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
