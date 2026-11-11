import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";

const measures = [
  {
    num: "01",
    title: "決裁フローの完全電子化",
    subtitle: "Google フォームおよびスプレッドシートを活用",
    body: "従来の紙媒体や対面、特定のオフィス環境に依存していた決裁・稟議プロセスを全面的に見直した。Google フォームとスプレッドシートを組み合わせた独自の電子決裁ワークフローを構築し、スマートフォンや PC からいつでもセキュリティーを担保した状態で申請・承認を完結できる仕組みを運用している。これにより、承認待ちによるタイムラグをゼロにし、組織の意思決定スピードを最大化している。",
  },
  {
    num: "02",
    title: "営業ナレッジの資産化とデータドリブンな勤怠管理",
    subtitle: "共有ドライブを活用",
    body: "コンサルタントおよび営業職の属人化しがちな「商談ノウハウ」「提案資料」「顧客分析データ」を、Google Drive（共有ドライブ）内に体系的に集約・資産化している。蓄積された顧客分析データや過去の商談・提案データを定量的に分析・利活用することで、顧客ごとの最適な提案モデルを可視化し、組織全体の営業品質の底上げとコンサルティング成果の再現性向上（変革）を実現している。また、日々の勤怠管理や日報報告もクラウド上で一元化・可視化し、客観的データに基づく柔軟な労務マネジメント体制を整備している。",
  },
  {
    num: "03",
    title: "リアルタイム情報交換の実現",
    subtitle: "Google Chat・Meet・ドキュメントの同期連携",
    body: "場所や時間の制約を排除するため、社内コミュニケーションの軸を Google Chat および Google Meet へ全面移行した。特に、クライアントからの要望や市場の変化を現場がキャッチした際、Google ドキュメントの同時編集機能を活用して、複数メンバーが遠隔から同時に提案書を即時作成・修正する体制を構築している。この情報共有により、顧客対応のスピードと精度を圧倒的に高めている。",
  },
];

const hrItems = [
  {
    title: "DX推進組織体制",
    body: "代表取締役（横山貴行）を最高責任者とし、各業務部門のコンサルタント・営業担当者と一体となった機動的な社内横断型のDX推進体制を構築している。代表自らが直接リーダーシップを発揮し、ツール選定や現場でのデータ活用プロジェクトの迅速な意思決定と進捗管理を行っている。",
  },
  {
    title: "Google Workspace リテラシーの標準化",
    body: "定期的な社内勉強会を開催し、各ツールの高度な活用法（関数、共有権限の適切な管理）を全社に浸透させている。",
  },
  {
    title: "リスキリングの推進",
    body: "IT パスポートをはじめとするデジタル・情報セキュリティー関連資格の取得を推進し、全社員が確かな IT 知識を持ってお客様へ DX コンサルティングを行えるよう、人材投資を継続している。",
  },
];

export default function DxStrategy() {
  return (
    <div className="min-h-screen flex flex-col bg-white font-['Noto_Sans_JP',sans-serif]">
      <Header />
      <main className="flex-1 pt-[72px]">
        {/* Hero */}
        <div className="bg-[#F5F5F5] py-16 border-b border-[#E0E0E0]">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <SectionHeading as="h1" en="DX STRATEGY" ja="DX推進戦略" />
            <p className="mt-2 text-[12px] text-[#888] tracking-[0.1em]">デジタルガバナンス・コードに基づく公開情報</p>
          </div>
        </div>

        {/* Preamble */}
        <div className="bg-white py-14 border-b border-[#E0E0E0]">
          <div className="max-w-[860px] mx-auto px-6 lg:px-10">
            <p className="text-[14px] text-[#444] leading-[2]">
              リブプロモーション株式会社（以下、「当社」という。）は、持続可能な企業成長と、顧客および地域社会への更なる価値提供を目指し、デジタル技術の積極的な活用によるビジネスモデルの変革（DX：デジタルトランスフォーメーション）を強力に推進する。
            </p>
          </div>
        </div>

        {/* 1. Vision */}
        <div className="bg-white py-14 border-b border-[#E0E0E0]">
          <div className="max-w-[860px] mx-auto px-6 lg:px-10">
            <div className="flex items-center gap-4 mb-6">
              <span className="text-[13px] font-black text-[#C8102E] tracking-[0.2em]">１</span>
              <div className="w-px h-5 bg-[#C8102E]" />
              <h2 className="text-[11px] font-bold tracking-[0.25em] text-[#C8102E]">DX VISION</h2>
            </div>
            <h3 className="text-[20px] font-bold text-[#1A1A1A] mb-6">DX ビジョン：経営環境の変化と当社の目指す姿</h3>
            <p className="text-[14px] text-[#444] leading-[2]">
              少子高齢化に伴う労働人口の減少や市場環境の激変において、中小企業が持続的に成長するためには、「情報の迅速な共有」と「現場の意思決定スピード」の最大化が不可欠である。当社は、単なる既存業務のデジタル置き換えにとどまらず、世界標準のクラウドツールを自社の「共通言語」として全社員が使いこなすことで、組織全体の変化への対応力を高める。自社が最先端の DX 実践モデルとなり、そのノウハウを地域企業へ還元することで、顧客から選ばれ続ける「次世代型の営業および経営コンサルティングのプロ集団」となることを目指す。
            </p>
          </div>
        </div>

        {/* 2. Strategy */}
        <div className="bg-[#F9F9F9] py-14 border-b border-[#E0E0E0]">
          <div className="max-w-[860px] mx-auto px-6 lg:px-10">
            <div className="flex items-center gap-4 mb-6">
              <span className="text-[13px] font-black text-[#C8102E] tracking-[0.2em]">２</span>
              <div className="w-px h-5 bg-[#C8102E]" />
              <h2 className="text-[11px] font-bold tracking-[0.25em] text-[#C8102E]">DX STRATEGY</h2>
            </div>
            <h3 className="text-[20px] font-bold text-[#1A1A1A] mb-4">DX 戦略：ビジョン実現に向けた具体的施策と IT 環境の整備方針</h3>
            <p className="text-[13px] text-[#555] leading-[1.9] mb-10">
              当社は、クラウドビジネスプラットフォームである「Google Workspace」を全社基盤として導入し、以下の 3 つの具体的施策を中心に、デジタル化とそれを支える組織体制の構築を推進している。
            </p>
            <div className="space-y-0 border border-[#DDD]">
              {measures.map((m, i) => (
                <div key={m.num} className={`px-8 py-8 bg-white ${i < measures.length - 1 ? "border-b border-[#E8E8E8]" : ""}`}>
                  <div className="flex items-start gap-6">
                    <span className="text-[11px] font-bold tracking-[0.25em] text-[#C8102E] shrink-0 pt-1">（{m.num === "01" ? "１" : m.num === "02" ? "２" : "３"}）</span>
                    <div>
                      <p className="text-[11px] text-[#999] tracking-[0.1em] mb-1">{m.subtitle}</p>
                      <h4 className="text-[16px] font-bold text-[#1A1A1A] mb-3">「{m.title}」</h4>
                      <p className="text-[13px] text-[#555] leading-[1.9]">{m.body}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 3. HR */}
        <div className="bg-white py-14 border-b border-[#E0E0E0]">
          <div className="max-w-[860px] mx-auto px-6 lg:px-10">
            <div className="flex items-center gap-4 mb-6">
              <span className="text-[13px] font-black text-[#C8102E] tracking-[0.2em]">３</span>
              <div className="w-px h-5 bg-[#C8102E]" />
              <h2 className="text-[11px] font-bold tracking-[0.25em] text-[#C8102E]">HUMAN RESOURCES</h2>
            </div>
            <h3 className="text-[20px] font-bold text-[#1A1A1A] mb-8">DX 推進に向けた人材育成と組織体制</h3>
            <p className="text-[13px] text-[#555] leading-[1.9] mb-8">
              当社は、全社員が「デジタルを武器にできる営業・コンサルタント」となるよう、代表取締役を中心とした以下の推進体制および人材育成方針を整備している。
            </p>
            <div className="space-y-6">
              {hrItems.map((item) => (
                <div key={item.title} className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C8102E] mt-[7px] shrink-0" />
                  <p className="text-[13px] text-[#555] leading-[1.9]">
                    <span className="font-bold text-[#1A1A1A]">{item.title}：</span>{item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 4. KPI */}
        <div className="bg-[#F9F9F9] py-14 border-b border-[#E0E0E0]">
          <div className="max-w-[860px] mx-auto px-6 lg:px-10">
            <div className="flex items-center gap-4 mb-6">
              <span className="text-[13px] font-black text-[#C8102E] tracking-[0.2em]">４</span>
              <div className="w-px h-5 bg-[#C8102E]" />
              <h2 className="text-[11px] font-bold tracking-[0.25em] text-[#C8102E]">KPI &amp; FUTURE</h2>
            </div>
            <h3 className="text-[20px] font-bold text-[#1A1A1A] mb-8">成果の指標（KPI）および今後の展開</h3>
            <div className="border border-[#DDD] bg-white p-8 mb-8">
              <div className="flex flex-wrap items-center gap-6 mb-6">
                <div className="text-center">
                  <p className="text-[48px] font-black text-[#C8102E] leading-none">360</p>
                  <p className="text-[11px] text-[#888] mt-1">時間削減 / 年</p>
                </div>
                <div className="w-px h-12 bg-[#DDD] hidden sm:block" />
                <div className="text-center">
                  <p className="text-[48px] font-black text-[#C8102E] leading-none">25%</p>
                  <p className="text-[11px] text-[#888] mt-1">前年比削減</p>
                </div>
                <div className="w-px h-12 bg-[#DDD] hidden sm:block" />
                <div className="flex-1 min-w-[200px]">
                  <p className="text-[13px] text-[#555] leading-[1.8]">間接業務（ペーパーレス化による書類管理、移動時間の削減、稟議承認待ちの解消など）の時間削減に成功。コア業務である「顧客へのコンサルティング・営業活動」へリソースを集中させている。</p>
                </div>
              </div>
            </div>
            <p className="text-[13px] text-[#555] leading-[1.9]">
              今後は、この自社における「Google Workspace を軸とした徹底的な効率化と組織変革」の実践知そのものを、強力なコンサルティングアセット（ショーケース）として昇華させる。具体的には、今後展開していく「展示会イベントへの進出」や「経営者向け講演会」において、代表取締役自らがこの具体的な自社事例や経営メッセージを広く社外へ発信し、地域の中小企業が抱える「何からデジタル化すればいいかわからない」という課題をリアルに解決する、頼れるパートナーとして広く社会に貢献していく。
            </p>
          </div>
        </div>

        {/* Footer note */}
        <div className="bg-white py-10">
          <div className="max-w-[860px] mx-auto px-6 lg:px-10 text-right">
            <p className="text-[12px] text-[#888] leading-[2]">制定日：2026年7月1日</p>
            <p className="text-[12px] text-[#888]">リブプロモーション株式会社</p>
            <p className="text-[12px] text-[#888]">代表取締役　横山貴行</p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
