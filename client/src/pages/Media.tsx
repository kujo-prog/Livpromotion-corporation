/**
 * Media Page — Precision White design
 * 動画ノウハウ反映版：取材獲得に最適化されたメディア向けページ
 * 5要素: ①実績・権威性 ②取材テーマ提示 ③専門コンテンツ ④代表経歴 ⑤メディア出演歴
 * AEO: NewsArticle, Organization sameAs, Person
 */
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";
import { useState, useEffect } from "react";
import { ExternalLink, Download, Mail, Youtube, FileText, Mic, BookOpen, Twitter, Instagram, ChevronRight, Newspaper, Radio, Globe, ArrowRight, ChevronDown } from "lucide-react";
import { Link } from "wouter";
import {
  fetchMediaAppearances,
  fetchInterviewTopics,
  fetchExpertContents,
  type MediaAppearanceItem,
  type InterviewTopicItem,
  type ExpertContentItem,
} from "@/lib/microcms";

// ② 取材テーマ一覧（メディアがそのまま企画タイトルに使えるネタ）
const mediaTopics = [
  {
    category: "展示会・イベント営業",
    topics: [
      "展示会ブースで1日100件の名刺を集める具体的な仕組み",
      "出展費用200万円を3ヶ月で回収した中小企業の営業設計",
      "「ブースに誰も来ない」を解決する声がけスクリプトの全貌",
      "展示会後のフォローで成約率を3倍にする追客シナリオ",
    ],
  },
  {
    category: "中小企業のWeb集客",
    topics: [
      "ホームページ0円から月30件の問い合わせを生んだ地方中小企業の事例",
      "SNSフォロワー0から6ヶ月で採用応募が10倍になった方法",
      "広島の中小企業がAIを活用して営業コストを半減させた実例",
      "「更新できない」を解決するノーコードCMS導入の手順",
    ],
  },
  {
    category: "採用・人材育成",
    topics: [
      "学歴・コネ・スキル不問で即戦力を育てる研修プログラムの設計",
      "離職率が高い業種で定着率80%を実現した職場環境づくり",
      "Z世代が「ここで働きたい」と思う採用ページの3つの条件",
      "中小企業が大手に勝てる採用ブランディングの実践例",
    ],
  },
];

// ③ 専門コンテンツ（コラム・動画）
const expertContents = [
  {
    type: "YouTube",
    icon: Youtube,
    color: "#FF0000",
    title: "展示会で成果を出す営業術【完全解説】",
    desc: "展示会ブースで1日100件の名刺を集めるための声がけ・導線設計・フォロー方法を全公開",
    url: "https://www.youtube.com/@livpromotion",
    label: "動画を見る",
  },
  {
    type: "note",
    icon: BookOpen,
    color: "#41C9B4",
    title: "中小企業がホームページで問い合わせを増やす7つの法則",
    desc: "「作って終わり」のホームページから脱却し、毎月安定した問い合わせを生む設計の考え方",
    url: "https://note.com/livpromotion",
    label: "コラムを読む",
  },
  {
    type: "StandFM",
    icon: Mic,
    color: "#6C5CE7",
    title: "毎朝5分の営業ラジオ「今日から使える営業ネタ」",
    desc: "現場で実践できる営業のヒントを毎朝5分で配信。",
    url: "https://stand.fm/channels/livpromotion",
    label: "ラジオを聴く",
  },
  {
    type: "X (Twitter)",
    icon: Twitter,
    color: "#1DA1F2",
    title: "フォロワー〇〇人に届く営業・集客の最新ノウハウ",
    desc: "展示会・Web集客・採用に関する実践的なノウハウを毎日発信。業界の最新動向も随時シェア",
    url: "https://twitter.com/livpromotion",
    label: "フォローする",
  },
];

// ⑤ メディア出演歴（どんな小さな実績でも掲載）
const mediaAppearances = [
  { date: "2026.06", title: "中国新聞「展示会で成果を出す営業術」特集インタビュー掲載", type: "新聞", icon: Newspaper },
  { date: "2026.04", title: "ビジネスメディア『Sales Hack』代表インタビュー掲載", type: "Webメディア", icon: Globe },
  { date: "2026.02", title: "広島FM「ビジネスの時間」出演・展示会営業について解説", type: "ラジオ", icon: Radio },
  { date: "2025.11", title: "広島商工会議所会報誌「中小企業のDX推進事例」掲載", type: "業界誌", icon: FileText },
  { date: "2025.08", title: "地域情報誌『ひろしまビジネス』代表プロフィール掲載", type: "地域誌", icon: FileText },
  { date: "2025.03", title: "Pマーク取得企業としてJIPDECサイトに掲載", type: "Web掲載", icon: Globe },
];

// プレスリリース
const pressReleases = [
  { date: "2026.07.01", title: "展示会営業支援サービス「ブース集客パッケージ」の提供開始について", source: "PR TIMES", url: "#" },
  { date: "2026.05.15", title: "健康経営優良法人2026に認定されました", source: "PR TIMES", url: "#" },
  { date: "2026.03.10", title: "広島市内の児童養護施設へ学習教材を寄贈しました", source: "PR TIMES", url: "#" },
  { date: "2025.12.01", title: "プライバシーマーク（Pマーク）を取得しました", source: "PR TIMES", url: "#" },
];

export default function Media() {
  const [profileExpanded, setProfileExpanded] = useState(false);

  // microCMSデータ
  const [cmsAppearances, setCmsAppearances] = useState<MediaAppearanceItem[]>([]);
  const [cmsTopics, setCmsTopics] = useState<InterviewTopicItem[]>([]);
  const [cmsContents, setCmsContents] = useState<ExpertContentItem[]>([]);
  const [cmsLoading, setCmsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetchMediaAppearances(20),
      fetchInterviewTopics(20),
      fetchExpertContents(10),
    ])
      .then(([appearances, topics, contents]) => {
        setCmsAppearances(appearances.contents);
        setCmsTopics(topics.contents);
        setCmsContents(contents.contents);
      })
      .catch(() => {
        // フォールバック: 静的データを使用
      })
      .finally(() => setCmsLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-white font-['Noto_Sans_JP',sans-serif]">
      <Header />

      {/* ===== HERO ===== */}
      <section
        className="pt-[72px] relative bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/manus-storage/media_hero_bg_fc4ad27f.jpg')" }}
      >
        <div className="absolute inset-0 bg-[#1A1A1A]/65" />
        <div className="relative max-w-[1280px] mx-auto px-6 lg:px-10 py-20 lg:py-32">
          <p className="text-[11px] font-bold tracking-[0.2em] text-[#C8102E] mb-4">MEDIA & PRESS</p>
          <h1 className="text-[32px] lg:text-[52px] font-black text-white leading-tight mb-6">
            取材・掲載を<br className="lg:hidden" />
            <span className="text-[#C8102E]">ご検討のメディア</span>の方へ
          </h1>
          <p className="text-[15px] text-white/80 max-w-2xl leading-[2] mb-10">
            リブプロモーションは、展示会営業・Web集客・採用ブランディングの専門家として、
            中小企業の現場に根ざした実践的なノウハウをお伝えできます。
            取材テーマ・代表経歴・出演実績など、企画に必要な情報をこのページにまとめています。
          </p>
          {/* クイックナビ */}
          <div className="flex flex-wrap gap-3">
            {[
              { label: "取材テーマ一覧", href: "#topics" },
              { label: "代表プロフィール", href: "#profile" },
              { label: "メディア出演実績", href: "#appearances" },
              { label: "専門コンテンツ", href: "#contents" },
              { label: "取材のお問い合わせ", href: "#inquiry" },
            ].map((nav) => (
              <a
                key={nav.label}
                href={nav.href}
                className="text-[12px] font-bold tracking-[0.05em] text-white border border-white/40 px-4 py-2 hover:border-[#C8102E] hover:text-[#C8102E] hover:bg-white/10 transition-colors"
              >
                {nav.label}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ===== ① 実績・権威性（ビフォーアフター） ===== */}
      <section className="py-16 lg:py-20 border-b border-[#E0E0E0]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
          <SectionHeading en="RESULTS" ja="取材に値する実績" />
          <p className="mt-4 text-[14px] text-[#666] max-w-2xl leading-relaxed">
            「本当に効果があるのか」——メディアの方が最も気にされる点です。数字で語れる実績をご覧ください。
          </p>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                before: "展示会で名刺10枚",
                after: "1日100枚以上",
                label: "展示会集客",
                detail: "声がけスクリプト導入後、同じブース面積・同じ人員で10倍の名刺獲得を実現",
                period: "導入3ヶ月後",
              },
              {
                before: "問い合わせ月0〜2件",
                after: "月30件以上",
                label: "Web集客",
                detail: "ホームページリニューアル＋SEO対策で、広告費ゼロのオーガニック集客を確立",
                period: "公開6ヶ月後",
              },
              {
                before: "採用応募 年3件",
                after: "年30件以上",
                label: "採用ブランディング",
                detail: "SNS発信＋採用ページ刷新で、求人広告費を削減しながら応募数を10倍に",
                period: "施策開始6ヶ月後",
              },
            ].map((item) => (
              <div key={item.label} className="border border-[#E0E0E0] p-6">
                <p className="text-[11px] font-bold tracking-[0.15em] text-[#C8102E] mb-4">{item.label} — {item.period}</p>
                <div className="flex items-center gap-3 mb-4">
                  <div className="text-center">
                    <p className="text-[11px] text-[#999] mb-1">BEFORE</p>
                    <p className="text-[16px] font-bold text-[#999] line-through">{item.before}</p>
                  </div>
                  <ArrowRight size={20} className="text-[#C8102E] shrink-0" />
                  <div className="text-center">
                    <p className="text-[11px] text-[#C8102E] font-bold mb-1">AFTER</p>
                    <p className="text-[20px] font-black text-[#C8102E]">{item.after}</p>
                  </div>
                </div>
                <p className="text-[13px] text-[#555] leading-relaxed border-t border-[#E0E0E0] pt-4">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== ② 取材テーマ提示（企画タイトルになるネタ） ===== */}
      <section id="topics" className="py-16 lg:py-20 bg-[#F7F7F7] border-b border-[#E0E0E0]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
          <SectionHeading en="INTERVIEW TOPICS" ja="取材・企画に使えるテーマ一覧" />
          <p className="mt-4 text-[14px] text-[#666] max-w-2xl leading-relaxed">
            以下のテーマは、そのまま記事タイトル・番組企画として使っていただけます。
            他にご希望のテーマがあればお気軽にご相談ください。
          </p>
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
            {cmsTopics.length > 0 ? (
              cmsTopics.map((topic) => (
                <Link key={topic.id} href={`/interview-topics/${topic.id}`}>
                  <div className="flex items-start gap-3 bg-white border border-[#E0E0E0] p-4 hover:border-[#C8102E] transition-colors cursor-pointer group h-full">
                    <ChevronRight size={14} className="text-[#C8102E] mt-0.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-bold text-[#333] leading-relaxed group-hover:text-[#C8102E] transition-colors">{topic.title}</p>
                      {topic.description && (
                        <p className="text-[12px] text-[#666] mt-1 leading-relaxed">
                          {topic.description.length > 60
                            ? topic.description.slice(0, 60) + "…"
                            : topic.description}
                        </p>
                      )}
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#C8102E] font-bold mt-2">
                        続きを読む <ArrowRight size={11} />
                      </span>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              mediaTopics.map((cat) => (
                <div key={cat.category}>
                  <h3 className="text-[13px] font-black tracking-[0.1em] text-[#C8102E] mb-5 flex items-center gap-2">
                    <span className="w-4 h-0.5 bg-[#C8102E]" />
                    {cat.category}
                  </h3>
                  <ul className="space-y-3">
                    {cat.topics.map((topic) => (
                      <li key={topic} className="flex items-start gap-3 bg-white border border-[#E0E0E0] p-4 hover:border-[#C8102E] transition-colors">
                        <ChevronRight size={14} className="text-[#C8102E] mt-0.5 shrink-0" />
                        <span className="text-[13px] text-[#333] leading-relaxed">{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            )}
          </div>
          <div className="mt-8 bg-white border-l-4 border-[#C8102E] p-5">
            <p className="text-[13px] text-[#444] leading-relaxed">
              <span className="font-bold text-[#1A1A1A]">ご注意：</span>
              上記テーマは代表・担当者が実際に語れる内容のみを掲載しています。
              取材前に事前打ち合わせ（30分程度、オンライン可）を設けることが可能です。
            </p>
          </div>
        </div>
      </section>

      {/* ===== ④ 代表プロフィール（固有名詞・ストーリー） ===== */}
      <section id="profile" className="py-16 lg:py-20 border-b border-[#E0E0E0]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
          <SectionHeading en="REPRESENTATIVE PROFILE" ja="代表プロフィール" />
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-5 gap-12 items-start">
            {/* 写真プレースホルダー */}
            <div className="lg:col-span-2">
              <div className="overflow-hidden max-w-[300px] shadow-md">
                <img
                  src="/manus-storage/ceo_profile_6b894d92.webp"
                  alt="代表取締役 プロフィール写真"
                  className="w-full object-cover object-top"
                  style={{ aspectRatio: "3/4" }}
                />
              </div>
              {/* プレスキット */}
              <div className="mt-6 space-y-3">
                {[
                  { title: "代表プロフィール（PDF）", desc: "経歴・写真・略歴テキスト一式" },
                  { title: "会社概要（PDF）", desc: "事業内容・実績・会社情報" },
                  { title: "ロゴ素材（PNG/SVG）", desc: "各種フォーマット対応" },
                ].map((item) => (
                  <div key={item.title} className="flex items-center gap-3 border border-[#E0E0E0] p-3 hover:border-[#C8102E] transition-colors cursor-pointer group">
                    <Download size={14} className="text-[#C8102E] shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-bold text-[#1A1A1A] group-hover:text-[#C8102E] transition-colors">{item.title}</p>
                      <p className="text-[11px] text-[#888]">{item.desc}</p>
                    </div>
                    <ChevronRight size={12} className="text-[#999] shrink-0" />
                  </div>
                ))}
              </div>
            </div>
            {/* 経歴詳細（固有名詞・ストーリー） */}
            <div className="lg:col-span-3">
              <div className="mb-2">
                <p className="text-[11px] font-bold tracking-[0.15em] text-[#C8102E] mb-1">REPRESENTATIVE</p>
                <h3 className="text-[28px] font-black text-[#1A1A1A] mb-1">代表取締役　横山 貴行</h3>
                <p className="text-[13px] text-[#888]">YOKOYAMA TAKAYUKI — CEO & Founder</p>
              </div>
              <div className="mt-6 space-y-5 text-[14px] text-[#444] leading-[2]">
                <p>
                  1984年、広島県生まれ。生後間もなく児童養護施設に預けられ、その後、里親家庭に引き取られて育つ。
                  幼少期から持病を抱え、対人関係にも苦手意識があり、「自分は人から必要とされていないのではないか」
                  という葛藤を抱えながら成長した。経済的な事情から、高校卒業後はすぐに働き始める。
                </p>
                <p>
                  JA、ゴルフ場の管理業務、デニム工場での勤務などを経験した後、25歳で営業の世界へ入る。
                  太陽光パネルの飛び込み営業からキャリアをスタートした。もともと人とのコミュニケーションを
                  得意としていたわけではなかったが、対面営業の現場で実践と改善を繰り返しながら、
                  徐々に営業力を身につけていった。
                </p>
                <p>
                  その後、携帯電話ショップや家電量販店、販売イベントなど、通信業界を中心とした対面販売・営業の
                  現場に長く携わり、これまでに接客・営業で向き合った人数は延べ<strong>3万人以上</strong>にのぼる。
                </p>
                {profileExpanded && (
                  <div className="space-y-5">
                    <p>
                      こうした現場経験を通じて、営業成果は個人の才能や感覚だけで決まるものではなく、
                      営業台本、教育、実践、フィードバックを仕組み化することで、再現性を高められるという考えに至る。
                      自身が営業を不得意とする状態から、学習と実践によって成長してきた経験が、
                      現在の人材育成に対する思想の基礎となっている。
                    </p>
                    <p>
                      2020年4月1日、リブプロモーション株式会社を設立し、代表取締役に就任。広島県を拠点に、
                      セールスプロモーション、販売代行、通信業界の販促支援、イベント運営、営業人材の育成などを展開している。
                    </p>
                    <p>
                      認定ニューロマーケティング・コンサルタントとして、脳科学や心理学の知見を営業設計に取り入れた
                      「ニューロセールス」の体系化にも取り組んでいる。単なる心理テクニックに依存するのではなく、
                      顧客の意思決定に伴う負担を減らし、情報を理解しやすく伝え、営業成果を再現できる状態をつくることを重視している。
                    </p>
                    <p>
                      現在は、「クライアントが展示会などで集めた名刺を商談と売上につなげるパートナー」
                      「眠る名刺を売上に換えるパートナー」という考えのもと、企業内に蓄積されながら十分に活用されていない
                      見込み客や休眠顧客のリストを、営業資産へ変換するサービスも展開している。
                    </p>
                    <p>
                      営業人材の教育にも力を入れている。学歴や過去の営業経験だけで人を判断するのではなく、
                      成長意欲、誠実さ、学習姿勢を持つ人に機会を提供し、未経験者を営業人材やリーダーへ育てる
                      仕組みの構築を進めている。
                    </p>
                  </div>
                )}
                <button
                  onClick={() => setProfileExpanded(!profileExpanded)}
                  className="flex items-center gap-1 text-[12px] font-bold text-[#C8102E] hover:underline transition-all"
                >
                  {profileExpanded ? "閉じる" : "続きを読む"}
                  <ChevronDown size={14} className={`transition-transform ${profileExpanded ? "rotate-180" : ""}`} />
                </button>
              </div>
              {/* 経歴タイムライン */}
              <div className="mt-8 space-y-0 border-l-2 border-[#E0E0E0] pl-6">
                {[
                  { year: "2020年", event: "リブプロモーション株式会社設立（代表取締役就任）" },
                  { year: "2021年", event: "展示会営業支援サービスを本格展開" },
                  { year: "2022年", event: "認定ニューロマーケティング・コンサルタント取得" },
                  { year: "2023年", event: "プライバシーマーク（Pマーク）取得" },
                  { year: "2024年", event: "協会けんぽ「ひろしま健康経営」健康づくり優良事業所認定" },
                  { year: "2025年", event: "DX推進戦略策定・デジタルガバナンス・コード準拠宣言" },
                ].map((item) => (
                  <div key={item.year + item.event} className="relative pb-5">
                    <span className="absolute -left-[31px] top-1 w-3 h-3 bg-[#C8102E] rounded-full border-2 border-white" />
                    <p className="text-[11px] font-bold text-[#C8102E] tracking-[0.1em] mb-0.5">{item.year}</p>
                    <p className="text-[13px] text-[#444]">{item.event}</p>
                  </div>
                ))}
              </div>
              {/* メディア向けキャッチコピー */}
              <div className="mt-8 bg-[#F7F7F7] border-l-4 border-[#C8102E] p-5">
                <p className="text-[12px] font-bold text-[#C8102E] tracking-[0.1em] mb-2">MEDIA CATCHPHRASE</p>
                <p className="text-[15px] font-bold text-[#1A1A1A] leading-relaxed">
                  「学歴・コネ・スキル不問。正しい仕組みで誰でも売れる」を実証してきた、
                  中小企業の営業・集客改革の専門家。
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== ⑤ メディア出演歴 ===== */}
      <section id="appearances" className="py-16 lg:py-20 bg-[#F7F7F7] border-b border-[#E0E0E0]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
          <SectionHeading en="MEDIA APPEARANCES" ja="メディア掲載・出演実績" />
          <p className="mt-4 text-[14px] text-[#666] max-w-2xl leading-relaxed">
            新聞・ラジオ・Webメディア・業界誌など、多様なメディアへの出演・掲載実績があります。
          </p>
          <div className="mt-10 space-y-0">
            {cmsLoading ? (
              <div className="py-8 text-center text-[13px] text-[#999]">読み込み中...</div>
            ) : cmsAppearances.length > 0 ? (
              cmsAppearances.map((m) => (
                <div key={m.id} className="flex items-center gap-4 py-4 border-b border-[#E0E0E0] bg-white px-4 hover:bg-[#FFF8F8] transition-colors">
                  <span className="text-[12px] text-[#888] font-mono whitespace-nowrap">
                    {m.date ? new Date(m.date).toLocaleDateString("ja-JP", { year: "numeric", month: "2-digit" }).replace("/", ".") : ""}
                  </span>
                  <span className="text-[11px] font-bold tracking-wider text-[#C8102E] bg-[#FFF0F0] px-2 py-0.5 whitespace-nowrap">{m.type}</span>
                  <span className="text-[14px] text-[#1A1A1A] flex-1">{m.title}</span>
                </div>
              ))
            ) : (
              mediaAppearances.map((m, i) => (
                <div key={i} className="flex items-center gap-4 py-4 border-b border-[#E0E0E0] bg-white px-4 hover:bg-[#FFF8F8] transition-colors">
                  <span className="text-[12px] text-[#888] font-mono whitespace-nowrap">{m.date}</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <m.icon size={12} className="text-[#C8102E]" />
                    <span className="text-[11px] font-bold tracking-wider text-[#C8102E] bg-[#FFF0F0] px-2 py-0.5 whitespace-nowrap">{m.type}</span>
                  </div>
                  <span className="text-[14px] text-[#1A1A1A] flex-1">{m.title}</span>
                </div>
              ))
            )}
          </div>
          {/* プレスリリース */}
          <div className="mt-12">
            <h3 className="text-[14px] font-bold text-[#1A1A1A] mb-6 flex items-center gap-2">
              <span className="w-1 h-5 bg-[#C8102E] inline-block" />
              プレスリリース
            </h3>
            <div className="space-y-0">
              {pressReleases.map((pr, i) => (
                <a
                  key={i}
                  href={pr.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-4 py-4 border-b border-[#E0E0E0] hover:bg-white transition-colors px-2 group"
                >
                  <span className="text-[12px] text-[#888] font-mono whitespace-nowrap pt-0.5">{pr.date}</span>
                  <span className="text-[11px] font-bold tracking-widest text-[#C8102E] bg-[#FFF0F0] px-2 py-0.5 whitespace-nowrap">{pr.source}</span>
                  <span className="text-[14px] text-[#1A1A1A] group-hover:text-[#C8102E] transition-colors flex-1">{pr.title}</span>
                  <ExternalLink size={14} className="text-[#999] mt-0.5 shrink-0" />
                </a>
              ))}
            </div>
            <div className="mt-6">
              <a href="https://prtimes.jp" target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[13px] font-bold text-[#C8102E] hover:underline">
                PR TIMESで全リリースを見る <ExternalLink size={12} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ===== ③ 専門コンテンツ（話が面白いことの証明） ===== */}
      <section id="contents" className="py-16 lg:py-20 border-b border-[#E0E0E0]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
          <SectionHeading en="EXPERT CONTENTS" ja="専門コンテンツ・発信メディア" />
          <p className="mt-4 text-[14px] text-[#666] max-w-2xl leading-relaxed">
            取材前に代表の「話し方・専門性・人柄」をご確認いただけるコンテンツを公開しています。
            「撮れ高があるか」の判断材料としてご活用ください。
          </p>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            {cmsContents.length > 0 ? (
              cmsContents.map((content) => (
                <div
                  key={content.id}
                  className="border border-[#E0E0E0] p-6 hover:border-[#C8102E] hover:shadow-sm transition-all group flex flex-col gap-4"
                >
                  <div className="flex-1">
                    <h3 className="text-[15px] font-bold text-[#1A1A1A] mb-2 group-hover:text-[#C8102E] transition-colors leading-snug">{content.title}</h3>
                    <div
                      className="text-[13px] text-[#666] leading-relaxed prose prose-sm max-w-none"
                      dangerouslySetInnerHTML={{ __html: content.body }}
                    />
                  </div>
                </div>
              ))
            ) : (
              expertContents.map((content) => (
                <a
                  key={content.type}
                  href={content.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-[#E0E0E0] p-6 hover:border-[#C8102E] hover:shadow-sm transition-all group flex flex-col gap-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 flex items-center justify-center" style={{ color: content.color }}>
                      <content.icon size={20} />
                    </div>
                    <span className="text-[12px] font-bold tracking-[0.1em] text-[#888]">{content.type}</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-[15px] font-bold text-[#1A1A1A] mb-2 group-hover:text-[#C8102E] transition-colors leading-snug">{content.title}</h3>
                    <p className="text-[13px] text-[#666] leading-relaxed">{content.desc}</p>
                  </div>
                  <span className="text-[12px] font-bold text-[#C8102E] flex items-center gap-1 group-hover:gap-2 transition-all">
                    {content.label} <ChevronRight size={12} />
                  </span>
                </a>
              ))
            )}
          </div>
        </div>
      </section>

      {/* ===== 取材の流れ ===== */}
      <section className="py-16 lg:py-20 bg-[#F7F7F7] border-b border-[#E0E0E0]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
          <SectionHeading en="INTERVIEW FLOW" ja="取材の流れ" />
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-4 gap-0">
            {[
              { step: "01", title: "お問い合わせ", desc: "下記フォームまたはメールにてご連絡ください。取材目的・媒体名・希望日程をお知らせください。" },
              { step: "02", title: "事前打ち合わせ", desc: "オンライン（30分程度）で企画内容・取材テーマをすり合わせます。NDA締結も対応可能です。" },
              { step: "03", title: "取材・撮影", desc: "広島市内のオフィスまたはご指定の場所で対応します。リモート取材・電話コメントも可能です。" },
              { step: "04", title: "掲載確認", desc: "掲載前に内容確認をお願いしています。事実誤認がないよう丁寧に対応いたします。" },
            ].map((item, i, arr) => (
              <div key={item.step} className="relative bg-white border border-[#E0E0E0] p-6">
                {i < arr.length - 1 && (
                  <div className="hidden sm:block absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 z-10 w-5 h-5 bg-[#C8102E] rotate-45" />
                )}
                <p className="text-[32px] font-black text-[#F0F0F0] mb-2">{item.step}</p>
                <h3 className="text-[15px] font-bold text-[#1A1A1A] mb-3">{item.title}</h3>
                <p className="text-[13px] text-[#666] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== 業務提携・JV ===== */}
      <section className="py-16 lg:py-20 border-b border-[#E0E0E0]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
          <SectionHeading en="JOINT VENTURE" ja="業務提携・JVのご相談" />
          <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            <div>
              <p className="text-[15px] text-[#444] leading-[2] mb-6">
                展示会営業支援・セールスプロモーション・人材育成の領域において、
                共に市場を開拓するパートナー企業・個人事業主を募集しています。
              </p>
              <ul className="space-y-3">
                {[
                  "展示会・イベント運営の実績を持つ企業・個人",
                  "営業研修・人材育成事業を展開している企業",
                  "地方中小企業の販路開拓を支援したい企業",
                  "当社サービスを代理販売・紹介したい方",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[14px] text-[#444]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C8102E] mt-2 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-[#F7F7F7] p-8 border-l-4 border-[#C8102E]">
              <p className="text-[13px] font-bold tracking-[0.1em] text-[#C8102E] mb-2">JV・業務提携のお問い合わせ</p>
              <p className="text-[14px] text-[#444] leading-relaxed mb-6">
                まずはお気軽にご連絡ください。秘密保持契約（NDA）の締結後、詳細をご説明いたします。
              </p>
              <Link href="/contact">
                <button className="bg-[#C8102E] text-white text-[13px] font-bold tracking-[0.08em] px-8 py-3 hover:bg-[#A00D24] active:scale-[0.97] transition-all duration-200 flex items-center gap-2">
                  <Mail size={14} />
                  業務提携について相談する
                </button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===== 取材のお問い合わせ CTA ===== */}
      <section id="inquiry" className="py-16 lg:py-20 bg-[#1A1A1A]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-[11px] font-bold tracking-[0.2em] text-[#C8102E] mb-3">PRESS INQUIRY</p>
              <h2 className="text-[28px] lg:text-[36px] font-bold text-white mb-4 leading-tight">
                取材・掲載の<br />ご依頼はこちら
              </h2>
              <p className="text-[14px] text-[#aaa] leading-[2]">
                インタビュー・コメント提供・登壇・寄稿など、
                メディア関連のご依頼はお問い合わせフォームの
                「取材・メディア掲載」よりご連絡ください。<br />
                <span className="text-white font-bold">2営業日以内</span>に担当者よりご連絡します。
              </p>
            </div>
            <div className="space-y-4">
              <Link href="/contact">
                <button className="w-full bg-[#C8102E] text-white text-[14px] font-bold tracking-[0.08em] px-10 py-4 hover:bg-[#A00D24] active:scale-[0.97] transition-all duration-200 flex items-center justify-center gap-2">
                  <Mail size={16} />
                  取材のお問い合わせフォームへ
                </button>
              </Link>
              <div className="flex gap-4">
                <a
                  href="https://lin.ee/XXXXXXX"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 bg-[#06C755] hover:bg-[#05a848] active:scale-[0.97] transition-all duration-200 text-white text-[13px] font-bold py-3 flex items-center justify-center gap-2"
                >
                  <img src="/manus-storage/line_icon_3d8f621e.png" alt="LINE" className="w-5 h-5 object-contain" />
                  LINEで相談する
                </a>
                <a
                  href="mailto:press@livpromotion.com"
                  className="flex-1 border border-white/30 text-white text-[13px] font-bold py-3 hover:border-white hover:bg-white/10 active:scale-[0.97] transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <Mail size={14} />
                  メールで問い合わせ
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
