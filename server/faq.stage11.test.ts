import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { observable } from "@trpc/server/observable";
import { Router } from "wouter";
import { afterAll, describe, expect, it, vi } from "vitest";
import Faq from "../client/src/pages/Faq";
import Contact from "../client/src/pages/Contact";
import { trpc } from "../client/src/lib/trpc";
import * as faqContent from "../shared/faq-content";
import { PAGE_ROUTES, metaForPath } from "../shared/site";
import { buildStructuredData, serializeStructuredData } from "../shared/structured-data";

// Public, literal fixtures captured before stage 11. No audit files, Git, archives,
// CMS, credentials, API environment, HTTP or email are used during these tests.
// Vitest's existing JSX transform is classic; the app's TSX relies on Vite's
// automatic transform. Provide React only in this test worker, not in app code.
vi.stubGlobal("React", React);
afterAll(() => vi.unstubAllGlobals());

type FaqItem = { q: string; a: string };
type FaqSection = { category: string; items: FaqItem[] };
const ORIGINAL_FAQS: FaqSection[] = [
  {
    category: "サービスについて",
    items: [
      { q: "リブプロモーション株式会社には、どのような業務を依頼できますか？", a: "当社には、セールスプロモーションや販売代行を中心に、営業現場の支援、人材育成、ホームページ制作・運用などをご依頼いただけます。\n\n当社は、現場での販売・営業支援と、そこで働くスタッフの教育を組み合わせた支援を強みとしています。具体的には、店頭や営業現場での販売支援、スタッフの教育・育成、新人研修、ホームページの制作・運用支援などに対応しています。\n\nご依頼の目的、商材、必要人数、実施期間などを確認したうえで、適切な業務範囲と実施体制をご提案します。" },
      { q: "他の販売代行会社・営業支援会社との違いは何ですか？", a: "当社の違いは、スタッフを手配するだけでなく、現場で成果を出すための教育や運営まで一貫して支援できる点です。\n\n人員を配置するだけでは、商材への理解不足や、現場ごとの対応品質のばらつきが生じる可能性があります。そのため当社では、通信業界を中心とした対面販売の経験を生かし、案件に応じたスタッフの選定、業務内容の共有、事前研修、稼働中のフォロー、実施後の振り返りまで対応しています。\n\n現場で求められる役割を整理し、実務に適した人材と運営体制を構築することが、当社の強みです。" },
      { q: "どのような業界や商材に対応していますか？", a: "当社は、携帯電話や通信サービスなど、通信業界の販売促進・販売支援を特に得意としています。\n\n通信商材は、商品や料金を説明するだけでなく、お客様の利用状況やご要望を確認し、適切な提案を行う力が求められます。当社は、こうした対面型の提案販売に関する経験を積み重ねてきました。\n\n通信業界以外についても、商材の内容、販売方法、必要な専門知識、法令や資格上の条件などを確認したうえで、対応の可否をご案内します。" },
      { q: "対応可能な地域・人数・期間に条件はありますか？", a: "広島エリアを中心に、広島県外の案件や、1名・1日からの小規模・短期間のご依頼についてもご相談いただけます。\n\n対応の可否は、業務内容、実施地域、日程、必要人数、事前研修の内容、人員の確保状況などによって異なります。そのため、ご希望の条件を確認したうえで、対応可能な体制をご案内します。\n\n県外での対応については、交通費や宿泊費などが別途必要となる場合があります。まずは、実施場所、日程、必要人数をお知らせください。" },
      { q: "料金はどのように決まりますか？相談や見積もりは無料ですか？", a: "料金は、ご依頼内容に応じて個別にお見積もりします。初回のご相談とお見積もりは無料です。\n\n費用は、業務内容、必要人数、稼働日数、稼働時間、実施地域、スタッフに求められる経験やスキル、事前研修の内容などによって変わります。\n\nご契約前に、業務範囲と費用の内訳をご説明します。具体的な依頼内容が決まっていない段階でも、お気軽にご相談ください。" },
      { q: "問い合わせから業務開始まで、どのような流れで進みますか？", a: "お問い合わせ後にご要望をお伺いし、実施体制とお見積もりをご提案したうえで、準備を進めます。\n\nまず、業務の目的、商材、実施地域、希望日程、必要人数などを確認します。その後、対応の可否を判断し、業務範囲、実施体制、費用をご提案します。\n\nご契約後は、スタッフの選定、業務内容の共有、必要に応じた事前研修を行い、業務を開始します。必要な準備期間は案件によって異なるため、実施日が決まっている場合は、お早めにご相談ください。" },
      { q: "どのようなスタッフが対応しますか？事前の教育や研修は行われますか？", a: "ご依頼の業務や商材に適したスタッフを選定し、必要な教育や研修を行ったうえで配置します。\n\n案件ごとに求められる経験、接客力、販売スキル、適性などが異なるため、業務内容を踏まえて担当スタッフを選定します。また、商品・サービスの基礎知識、現場での役割、接客方針、報告方法、コンプライアンス上の注意点などを事前に共有します。\n\n案件の内容に応じて、ロールプレイや実際の接客を想定した研修も実施し、現場で必要な対応力を高めます。" },
      { q: "業務開始後の報告や、欠員・トラブル発生時の対応はどうなっていますか？", a: "業務開始後は、事前に定めた方法で稼働状況をご報告し、欠員やトラブルが発生した場合は速やかに対応します。\n\n報告内容は、稼働状況、販売実績、現場で確認された課題や気づきなどです。報告項目、方法、頻度については、業務開始前にご担当者様と確認します。\n\n欠員や現場トラブルが発生した場合は、速やかに状況をご連絡し、代替スタッフの調整や運営方法の見直しなど、可能な対応を行います。なお、地域、日程、人員状況によっては、直ちに代替スタッフを手配できない場合があります。" },
    ],
  },
  {
    category: "採用情報について",
    items: [
      { q: "現在、どのような職種を募集していますか？", a: "販売・営業支援に関わる職種を中心に、事業状況や案件の内容に応じて募集しています。\n\n募集する職種、雇用形態、勤務地、応募条件などは、採用時期によって異なります。そのため、最新の募集内容は、採用情報ページまたは各求人票でご案内しています。\n\n現在の募集状況については、掲載中の求人情報をご確認ください。" },
      { q: "具体的な仕事内容を教えてください。", a: "主な仕事内容は、店舗や営業現場でのお客様対応、商品・サービスのご案内、販売支援、実績報告などです。\n\n当社の仕事は、お客様に一方的に商品を案内するのではなく、ご要望や状況を確認し、必要な情報を分かりやすくお伝えすることを重視しています。\n\n職種や担当案件によっては、スタッフのサポート、現場運営、教育、進捗管理などを担当する場合もあります。詳しい業務内容は、各求人票や面接時にご説明します。" },
      { q: "1日の仕事の流れを教えてください。", a: "一般的には、現場で業務内容と目標を確認し、お客様対応や販売支援を行った後、実績を報告する流れです。\n\n具体的には、現場への到着、業務内容や目標の確認、お客様対応、休憩、実績確認、業務終了後の報告などを行います。\n\n配属先や担当案件によっては、朝礼、終礼、ミーティング、ロールプレイを行う場合もあります。詳しい流れは、面接時または配属前にご説明します。" },
      { q: "未経験でも応募できますか？必要な資格や経験はありますか？", a: "未経験から応募できる職種もあります。必要な資格や経験は、募集職種によって異なります。\n\n未経験者を対象とする募集では、これまでの経験でなく、相手の話を聞く姿勢、学ぶ意欲、約束や時間を守る姿勢などを重視しています。\n\n専門的な経験や資格が必要な場合は、各求人票に記載します。応募条件について不明な点がある場合は、お問い合わせください。" },
      { q: "どのような人が活躍していますか？どのような人材を求めていますか？", a: "意外に思われると思いますが、人と接することが苦手な人が比較的多く、業務で活躍しています。\n\n販売や営業の仕事では、話す力だけでなく、相手の話を聞く力、分かりやすく説明する力、状況に応じて身に着けていくことでそういった人材が自信をもって業務を行っています。\n\nまた、分からないことを質問できる人、フィードバックを素直に受け止められる人、自分だけでなくチームの成果も考えられる人も活躍している傾向にありますし、当社も求めています。" },
      { q: "勤務地・勤務時間・休日はどのように決まりますか？", a: "勤務地、勤務時間、休日は、募集職種、雇用形態、担当案件によって決まります。\n\n店舗や営業現場で勤務する職種では、勤務先の営業時間や案件の実施時間に合わせた勤務となる場合があります。\n\n具体的な勤務地、勤務時間、シフト、休日、直行直帰の有無などは、各求人票に記載し、面接時にもご説明します。" },
      { q: "雇用形態・給与・手当・福利厚生について教えてください。", a: "雇用形態、給与、手当、福利厚生などの条件は、募集職種や契約内容によって異なります。\n\n仕事内容や求める役割、勤務時間、経験などが職種ごとに異なるため、それぞれの求人票で具体的な条件をご案内しています。\n\n面接や契約の段階でも、仕事内容、給与・報酬、交通費、勤務条件などをご説明し、双方が内容を確認したうえで採用・契約へ進みます。" },
      { q: "入社後の研修やフォロー体制について教えてください。", a: "入社後は、担当業務に必要な知識や接客・販売スキルを学べるよう、研修や現場でのフォローを行います。\n\n業務を安心して始めるためには、商品知識だけでなく、現場ルール、接客の進め方、報告方法、コンプライアンス上の注意点などを理解する必要があるためです。\n\n必要に応じて、ロールプレイや実際の対応を想定した練習も行います。配属後も、業務上の課題や不明点を確認し、必要なフィードバックを行います。" },
      { q: "評価制度やキャリアアップについて教えてください。", a: "評価は、販売実績などの結果だけでなく、勤務姿勢、業務の正確性、改善への取り組み、チームへの貢献なども含めて行います。\n\n継続的に成果を出すためには、個人の実績だけでなく、日々の行動や周囲との協力も重要だと考えているためです。\n\n本人の希望、適性、経験、実績に応じて、現場リーダー、スタッフの教育担当、運営・管理に関わる役割など、次のキャリアを検討する場合があります。具体的なキャリアについては、面談を通じて個別に確認します。" },
      { q: "応募から採用までの選考の流れを教えてください。", a: "基本的には、応募内容の確認、面接、勤務条件の確認、採用結果のご連絡という流れで進みます。\n\n応募者様と当社の双方が、仕事内容や勤務条件、働き方について十分に確認することを大切にしているためです。\n\n職種によっては、書類確認、複数回の面接、追加の確認などを行う場合があります。選考方法、必要書類、面接形式、勤務開始時期については、応募職種に応じてご案内します。" },
    ],
  },
  {
    category: "企業情報について",
    items: [
      { q: "リブプロモーション株式会社は、どのような会社ですか？", a: "リブプロモーション株式会社は、対面型の販売・営業支援を得意とする、広島市拠点のセールスプロモーション会社です。\n\n2020年の設立以来、販売代行、営業現場での販売支援、人材育成、ホームページ制作・運用支援などに取り組んできました。\n\n特に通信業界で培った現場経験を生かし、計画を提案するだけでなく、現場で実行できる支援を重視しています。" },
      { q: "会社として、どのような理念や価値観を大切にしていますか？", a: "当社は、お客様、スタッフ、当社の三者が長期的に成長できる、誠実で継続可能な関係づくりを大切にしています。\n\n一時的な成果だけを求めるのではなく、現場で得られた気づきを改善につなげ、サービスと人材の両方を成長させることが、継続的な価値につながると考えているためです。\n\n目の前の業務に責任を持ち、お客様や現場に誠実に向き合いながら、長期的に信頼される会社を目指しています。" },
      { q: "これまで、どのような分野で実績を積んできましたか？", a: "当社は、通信業界におけるセールスプロモーションや店頭販売支援、人材の手配・育成を中心に実績を積んできました。\n\n携帯電話や通信サービスの販売では、商品を説明するだけでなく、お客様の状況やご要望を把握し、適切な提案を行う力が求められます。当社は、こうした対面型の販売支援を継続して行ってきました。\n\nまた、現場スタッフの新人育成や、接客・販売力の向上に関する支援にも取り組んでいます。" },
      { q: "取引先名や支援事例は公開していますか？", a: "取引先名や案件の詳細は、守秘義務に配慮し、公開可能な範囲に限定してご紹介しています。\n\n販売支援では、業務内容や販売情報に機密情報が含まれる場合があるため、すべての取引先名や支援内容を公開しているわけではありません。\n\nお客様から許可を得た案件については、業界、支援内容、実施体制などをご紹介します。具体的な実績については、公開可能な範囲で個別にご説明します。" },
      { q: "コンプライアンスや適正な業務運営のために、どのような取り組みを行っていますか？", a: "当社では、案件ごとのルールをスタッフに事前共有し、法令や契約内容に沿った適正な業務運営に努めています。\n\n現場での認識不足やルールの不徹底を防ぐため、業務内容、禁止事項、報告方法、個人情報の取り扱い、商品・サービスに関する注意事項などを事前に確認します。\n\n問題が発生した場合は、速やかに事実関係を確認し、ご担当者様への報告と必要な対応を行います。また、発生原因を整理し、再発防止に取り組みます。" },
      { q: "秘密保持や個人情報・顧客情報の管理は、どのように行っていますか？", a: "当社はプライバシーマーク取得企業として、機密情報、個人情報、顧客情報を適切に管理しています。\n\n個人情報保護に関する法令、社内規程、ご契約内容、事前の取り決めに基づき、情報の利用目的と共有範囲を明確にしたうえで、業務上必要な関係者に限定して取り扱います。\n\nまた、スタッフに対して、個人情報や機密情報の取り扱いに関する教育と注意喚起を行っています。個人情報を取り扱う案件では、情報の受け渡し、保管、利用、返却、削除または廃棄の方法を事前に確認します。\n\n秘密保持契約の締結にも対応していますので、ご希望の場合は事前にご相談ください。" },
      { q: "業務提携・協業・取材などの相談はできますか？", a: "業務提携、協業、共同企画、取材などのご相談も受け付けています。\n\n当社の事業や強みと、パートナー企業様が持つ商品、サービス、顧客接点などを組み合わせることで、双方に新たな価値を生み出せる可能性があるためです。\n\nご提案の目的や内容を確認したうえで対応します。お問い合わせフォームまたは info@livpromotion.com までご連絡ください。" },
    ],
  },
];
const NEW_FAQS: FaqItem[] = [
  { q: "セールスプロモーションの新規依頼は受け付けていますか？", a: "セールスプロモーションは、現在、ご紹介によるご依頼のみ対応しています。具体的な対応の可否や費用は、業務内容・地域・日程・必要人数などを確認したうえでご案内します。" },
  { q: "ホームページ制作・運用の料金はいくらですか？", a: "ホームページ制作は、3ページまでの構成で初期費用150,000円〜、月額費用10,000円〜です（いずれも税抜き）。具体的な制作内容と費用は、サービス案内の料金を目安に、ご相談内容に応じて個別にお見積もりします。" },
  { q: "LP（ランディングページ）制作の料金はいくらですか？", a: "LP（ランディングページ）制作は、1ページ集中型で初期費用88,000円〜、月額費用8,000円〜です（いずれも税抜き）。具体的な制作内容と費用は、ご相談内容に応じて個別にお見積もりします。" },
  { q: "人材育成サービスの料金はいくらですか？", a: "人材育成サービスは、初期費用550,000円〜、月額費用10,000円〜です（いずれも税抜き）。費用は訪問回数・内容により異なるため、ご希望を確認したうえで個別にお見積もりします。" },
];
const OLD_PRICE_SENTENCE = "料金は、ご依頼内容に応じて個別にお見積もりします。";
const NEW_PRICE_SENTENCE = "料金は、サービス案内に掲載した料金を目安に、ご依頼内容に応じて個別にお見積もりします。";
const EXPECTED_FAQS = ORIGINAL_FAQS.map((section, sectionIndex) => ({
  category: section.category,
  items: [
    ...section.items.map((item, itemIndex) => sectionIndex === 0 && itemIndex === 4
      ? { ...item, a: item.a.replace(OLD_PRICE_SENTENCE, NEW_PRICE_SENTENCE) }
      : { ...item }),
    ...(sectionIndex === 0 ? NEW_FAQS : []),
  ],
}));
const EXPECTED_ITEMS = EXPECTED_FAQS.flatMap(section => section.items);
const CATEGORY_LINKS = [
  { category: "サービスについて", links: [
    { text: "サービス内容・料金を見る", href: "/services" },
    { text: "相談・見積りを依頼する", href: "/contact" },
  ] },
  { category: "採用情報について", links: [
    { text: "採用情報を見る", href: "/recruit" },
  ] },
  { category: "企業情報について", links: [
    { text: "企業情報を見る", href: "/company" },
    { text: "個人情報保護の方針を見る", href: "/privacy-policy" },
    { text: "情報セキュリティ基本方針を見る", href: "/security-policy" },
  ] },
];
const faqs = faqContent.faqs;
const source = (relative: string) => readFileSync(new URL(relative, import.meta.url), "utf8");
const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
function sourceRange(value: string, start: string, end: string): string {
  const a = value.indexOf(start);
  const b = value.indexOf(end, a + start.length);
  expect(a, `Missing source boundary: ${start}`).toBeGreaterThanOrEqual(0);
  expect(b, `Missing source boundary: ${end}`).toBeGreaterThan(a);
  return value.slice(a, b);
}
function textOf(html: string): string {
  return html.replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'");
}
function renderLocal(Component: React.ComponentType, path: string): string {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  let operations = 0;
  // In-memory terminating link: even an accidental query/mutation cannot send.
  const client = trpc.createClient({ links: [() => () => observable(observer => {
    operations += 1;
    observer.error(new Error("Stage 11 SSR must not perform any API operation"));
  })] });
  try {
    const html = renderToStaticMarkup(React.createElement(trpc.Provider, {
      client, queryClient,
      children: React.createElement(QueryClientProvider, { queryClient,
        children: React.createElement(Router, { ssrPath: path,
          children: React.createElement(Component),
        }),
      }),
    }));
    expect(operations).toBe(0);
    return html;
  } finally { queryClient.clear(); }
}
function faqMain(): string {
  const main = renderLocal(Faq, "/faq").match(/<main\b[^>]*>([\s\S]*?)<\/main>/);
  expect(main).not.toBeNull();
  return main![1]!;
}
function renderedItems(main: string): FaqItem[] {
  return Array.from(main.matchAll(/<details\b([^>]*)>([\s\S]*?)<\/details>/g), match => {
    expect(match[1]).not.toMatch(/\b(?:open|hidden|inert|tabindex)=/i);
    const summary = match[2]!.match(/^\s*<summary\b([^>]*)>([\s\S]*?)<\/summary>/);
    expect(summary, "Native summary must be the first child of details").not.toBeNull();
    expect(summary![1]).not.toMatch(/\b(?:tabindex|role|hidden|inert)=/i);
    expect(summary![2]).not.toMatch(/<(?:button|a|input)\b/i);
    const answer = match[2]!.slice(summary![0].length);
    const paragraphs = Array.from(answer.matchAll(/<span\b[^>]*class="block mt-2 first:mt-0"[^>]*>([\s\S]*?)<\/span>/g), p => textOf(p[1]!));
    expect(paragraphs.length).toBeGreaterThan(0);
    return { q: textOf(summary![2]!).replace(/^Q\./, ""), a: paragraphs.join("\n\n") };
  });
}

describe("stage 11: approved shared FAQ copy only", () => {
  it("has the original category order, lengths [12,10,7], exactly 29 unique questions, and no shared link fields", () => {
    expect(faqs.map(section => section.category)).toEqual(ORIGINAL_FAQS.map(section => section.category));
    expect(faqs.map(section => section.items.length)).toEqual([12, 10, 7]);
    expect(faqs.flatMap(section => section.items)).toHaveLength(29);
    expect(new Set(faqs.flatMap(section => section.items.map(item => item.q))).size).toBe(29);
    expect(faqs).toEqual(EXPECTED_FAQS);
    for (const section of faqs) expect(Object.keys(section).sort()).toEqual(["category", "items"]);
  });
  it.each(ORIGINAL_FAQS.flatMap((section, sectionIndex) => section.items.map((item, itemIndex) => ({
    ...item, sectionIndex, itemIndex,
  }))).filter(item => !(item.sectionIndex === 0 && item.itemIndex === 4)))(
    "preserves original question/answer and paragraph bytes at the original category/index: $q",
    ({ q, a, sectionIndex, itemIndex }) => {
      expect(faqs[sectionIndex]!.items[itemIndex]).toEqual({ q, a });
      expect(faqs[sectionIndex]!.items[itemIndex]!.a.split("\n\n")).toEqual(a.split("\n\n"));
    }
  );
  it("changes only the first sentence of the service price answer; preserves every remaining character and paragraph", () => {
    const before = ORIGINAL_FAQS[0]!.items[4]!;
    const after = faqs[0]!.items[4]!;
    expect(after.q).toBe(before.q);
    expect(after.a).toBe(before.a.replace(OLD_PRICE_SENTENCE, NEW_PRICE_SENTENCE));
    expect(after.a.slice(NEW_PRICE_SENTENCE.length)).toBe(before.a.slice(OLD_PRICE_SENTENCE.length));
    expect(after.a.split("\n\n").slice(1)).toEqual(before.a.split("\n\n").slice(1));
    expect(after.a.split("\n\n")).toHaveLength(3);
    expect(after.a.startsWith(NEW_PRICE_SENTENCE + "初回のご相談とお見積もりは無料です。\n\n")).toBe(true);
  });
  it.each(NEW_FAQS.map((item, index) => ({ ...item, index })))(
    "appends the exact approved single-paragraph Q/A with all price/referral/availability qualifiers: $q",
    ({ q, a, index }) => {
      expect(faqs[0]!.items[8 + index]).toEqual({ q, a });
      expect(faqs[0]!.items[8 + index]!.a).not.toMatch(/[\r\n]/);
    }
  );
});

describe("stage 11: initial FAQ HTML and native no-JS interaction", () => {
  it("renders all 29 questions and full answers in order, with exact paragraphs and no hidden/script-only body", () => {
    const main = faqMain();
    expect(renderedItems(main)).toEqual(EXPECTED_ITEMS);
    expect(renderedItems(main)).toEqual(faqs.flatMap(section => section.items));
    expect(main.match(/<details\b/g)).toHaveLength(29);
    expect(main.match(/<summary\b/g)).toHaveLength(29);
    expect(main).not.toMatch(/<script\b|\b(?:hidden|inert)=|display:\s*none/);
  });
  it("keeps the existing FaqItem details/summary and paragraph rendering implementation byte-for-byte", () => {
    const block = sourceRange(source("../client/src/pages/Faq.tsx"), "function FaqItem(", "\n\nexport default function Faq");
    expect(sha256(block)).toBe("fcd21b1cae5db542f37081f48ba125fce24db83a65ae804e8dad25e2e4376dae");
    expect(block).toContain("<details ");
    expect(block).toContain("<summary ");
    expect(block).not.toMatch(/onClick|onKeyDown|preventDefault|useState|tabIndex|role=/);
  });
  it("uses the local categoryLinks Record rather than adding fields to shared FAQ data", () => {
    const s = source("../client/src/pages/Faq.tsx");
    expect(s).toMatch(/const\s+categoryLinks\s*:\s*Record\s*</);
    expect(s).toMatch(/categoryLinks\s*\[\s*section\.category\s*\]/);
  });
  it("puts exactly six approved anchors after their category h3 and before/outside all details, on canonical public routes", () => {
    const main = faqMain();
    const categories = Array.from(main.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>([\s\S]*?)(?=<h3\b|$)/g));
    expect(categories).toHaveLength(3);
    let count = 0;
    categories.forEach((category, index) => {
      expect(textOf(category[1]!)).toBe(CATEGORY_LINKS[index]!.category);
      const contents = category[2]!;
      const firstDetails = contents.indexOf("<details");
      expect(firstDetails).toBeGreaterThanOrEqual(0);
      const anchors = Array.from(contents.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g), match => ({
        attrs: match[1]!, text: textOf(match[2]!), position: match.index!,
        href: match[1]!.match(/\bhref="([^"]*)"/)?.[1],
      }));
      expect(anchors.map(({ text, href }) => ({ text, href }))).toEqual(CATEGORY_LINKS[index]!.links);
      for (const link of anchors) {
        count += 1;
        expect(link.position).toBeLessThan(firstDetails);
        expect(link.attrs).not.toMatch(/\b(?:hidden|inert)=|tabindex="-1"/i);
        expect(link.href).toMatch(/^\/(?:services|contact|recruit|company|privacy-policy|security-policy)$/);
        expect(PAGE_ROUTES.find(route => route.path === link.href)).toMatchObject({ path: link.href, indexable: true });
        expect(metaForPath(link.href!).canonicalPath).toBe(link.href);
      }
      expect(contents.slice(0, anchors[0]?.position ?? firstDetails)).not.toMatch(/<details\b|<summary\b/);
    });
    expect(count).toBe(6);
  });
  it("exports literal FAQ_UPDATED_DATE=2026-11-11 and renders one matching time, independent of a 2030 clock and module rebuild", async () => {
    const s = source("../shared/faq-content.ts");
    expect(s).toMatch(/export\s+const\s+FAQ_UPDATED_DATE\s*=\s*["']2026-11-11["']\s*;/);
    expect(source("../client/src/pages/Faq.tsx")).toMatch(/import\s*\{[^}]*\bFAQ_UPDATED_DATE\b[^}]*\}\s*from\s*["']@shared\/faq-content["']/);
    expect(source("../client/src/pages/Faq.tsx")).toMatch(/<time\b[^>]*\bdateTime=\{FAQ_UPDATED_DATE\}[^>]*>最終更新日：\{FAQ_UPDATED_DATE\}<\/time>/);
    expect((faqContent as Record<string, unknown>).FAQ_UPDATED_DATE).toBe("2026-11-11");
    const before = faqMain();
    const times = Array.from(before.matchAll(/<time\b([^>]*)>([\s\S]*?)<\/time>/g));
    expect(times).toHaveLength(1);
    expect(times[0]![1]).toContain('dateTime="2026-11-11"');
    expect(textOf(times[0]![2]!)).toBe("最終更新日：2026-11-11");
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2030-12-31T23:59:59+09:00"));
      vi.resetModules();
      const rebuilt = await import("../shared/faq-content");
      expect((rebuilt as Record<string, unknown>).FAQ_UPDATED_DATE).toBe("2026-11-11");
      expect(faqMain()).toBe(before);
    } finally { vi.useRealTimers(); }
  });
});

// Exact pre-change JSON.stringify graph hashes: all non-FAQ nodes unchanged.
// For /faq only mainEntity is omitted; no dates/other properties are ignored.
const ORIGINAL_GRAPH_HASHES: Record<string, string> = {
  "/": "30f20c39ae121a6164ff98da7b15f002a030c3d6dc72db5e9a5ebd5a580315f1",
  "/services": "59716d7860b58859767496a60af940443669f123a7cf4aa84b7070cba5f26703",
  "/recruit": "873c736f1730ec38979ab536eca88b1c1d9e32b7ffd949f41527df35321d5bf6",
  "/company": "4e2392113c53ffd518b2efd0464806754ed73d1474a3e0a7c2af406f010def9e",
  "/csr": "eb2c3e91fd6fefdd818e4a417f90d9a2abc9cb943e996861329103f2f9bb16a1",
  "/governance": "2536e90760dbeb18d8b7e7613f39dda19b1dd9b1eee0f73ccdeda3e5b9c2add9",
  "/faq": "74613a6be582df00d6da9ff21ecd147069eb658246a2c9ac449170587cf255f0",
  "/contact": "eac7076b0c473be6f825705e2e2b6e3afeaf272bad4b49dda477fefca5fb1299",
  "/cases": "2195043b692dbb461438c6b07e604b21fc670274bef585a1c711e54354eb31f6",
  "/privacy-policy": "dd467c10ab44acd676d65475cdb1270065f46c19575146b36bd4bf9d63a95526",
  "/security-policy": "96443b3f97102af9224df348a03f6d73796805491f8d4aea97f111a63fd84bb0",
  "/dx-strategy": "24fa1f913b39d9d513a4ed46a912c22e659092f6ac5f31a2d4505a638123bcb8",
  "/news": "df397da8e146685a72add147b536c0158aacf41f9bf279dc9a86a9c1ee49efc6",
};
describe("stage 11: FAQPage only follows approved body changes", () => {
  it("emits exactly the same 29 ordered full answers as the literal fixtures, shared data and initial HTML", () => {
    const graph = buildStructuredData("/faq", metaForPath("/faq"));
    expect(graph).toBeDefined();
    const pages = graph!["@graph"].filter(node => node["@type"] === "FAQPage");
    expect(pages).toHaveLength(1);
    const expected = EXPECTED_ITEMS.map(item => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } }));
    expect(expected).toHaveLength(29);
    expect(pages[0]!.mainEntity).toEqual(expected);
    expect(pages[0]!.mainEntity).toEqual(renderedItems(faqMain()).map(item => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })));
    expect(JSON.parse(serializeStructuredData(graph!))).toEqual(graph);
    expect(pages[0]).not.toHaveProperty("dateModified");
    expect(pages[0]).not.toHaveProperty("datePublished");
  });
  it.each(Object.entries(ORIGINAL_GRAPH_HASHES))("preserves all unrelated Organization/WebSite/page/service/offer/breadcrumb JSON-LD on %s", (path, hash) => {
    const graph = buildStructuredData(path, metaForPath(path));
    expect(graph).toBeDefined();
    const protectedGraph = path === "/faq" ? { ...graph, "@graph": graph!["@graph"].map(node => node["@type"] === "FAQPage"
      ? Object.fromEntries(Object.entries(node).filter(([key]) => key !== "mainEntity")) : node) } : graph;
    expect(sha256(JSON.stringify(protectedGraph))).toBe(hash);
  });
  it("preserves the complete published-article JSON-LD with fixed local public DTOs", () => {
    const article = { id: "stage11-public-article", title: "固定の記事", category: "お知らせ", body: '<p>記事の本文</p><img src="/uploads/stage11.jpg">', createdAt: "2020-01-01T00:00:00Z", publishedAt: "2026-01-31T16:30:00Z", updatedAt: "2026-02-02T09:10:11+09:00", revisedAt: "" };
    const path = `/news/${article.id}`;
    expect(sha256(JSON.stringify(buildStructuredData(path, metaForPath(path, article), article)))).toBe("5c8f3b296028d5f424e6065bac4dd4bb988fe5c2462ac76d6812e9d2245975ea");
  });
});

describe("stage 11: Contact copy changes, no form or sender changes", () => {
  it("changes the badge and appends only the two approved line-break-separated sentences to the existing hero paragraph", () => {
    const s = source("../client/src/pages/Contact.tsx");
    expect(s).toContain('"全国から相談可能"');
    expect(s).not.toContain("全国対応可能");
    const hero = s.match(/<p className="mt-4 text-\[14px\] text-\[#ccc\] max-w-\[600px\] leading-relaxed">([\s\S]*?)<\/p>/);
    expect(hero).not.toBeNull();
    expect(hero![1]!.split(/<br\s*\/>/).map(line => line.trim())).toEqual([
      "サービス内容・費用・対応範囲について、まず話を聞くだけでも構いません。",
      "2営業日以内に担当者よりご連絡します。",
      "対応できる地域・日程・人数は、サービスと案件の条件を確認のうえご案内します。",
      "セールスプロモーションは、現在、ご紹介によるご相談のみ受け付けています。",
    ]);
    const html = renderLocal(Contact, "/contact");
    expect(html).toContain("全国から相談可能");
    expect(html).not.toContain("全国対応可能");
    const renderedHero = html.match(/<p class="mt-4 text-\[14px\] text-\[#ccc\] max-w-\[600px\] leading-relaxed">([\s\S]*?)<\/p>/);
    expect(renderedHero).not.toBeNull();
    expect(renderedHero![1]!.split(/<br\s*\/>/).map(line => textOf(line).trim())).toEqual(hero![1]!.split(/<br\s*\/>/).map(line => line.trim()));
  });
  it.each([
    { label: "privacyItems", start: "const privacyItems = [", end: "\n\nexport default function Contact", hash: "064d950ce5f1f04be68e116447deedc6ce3643bace55048021e0da3b30eb27a3" },
    { label: "state, honeypot, timing, mutation and handleSubmit", start: "export default function Contact() {", end: "\n  return (", hash: "aa03a10b9f98f0804d4f518c2583e37317b1c91239235fe1723c58278fc6b060" },
    { label: "entire form panel, success state, fields, consent and submit controls", start: "            {/* Form */}", end: "\n      </main>", hash: "256863b5ef52138db667420407fbe1667f7edc516ea6caad8222ab203a937374" },
  ])("keeps the pre-change $label source byte-for-byte without calling any handler", ({ start, end, hash }) => {
    expect(sha256(sourceRange(source("../client/src/pages/Contact.tsx"), start, end))).toBe(hash);
  });
  it("protects the whole Contact source except the approved hero paragraph contents and badge literal", () => {
    const s = source("../client/src/pages/Contact.tsx");
    const marker = '<p className="mt-4 text-[14px] text-[#ccc] max-w-[600px] leading-relaxed">';
    const a = s.indexOf(marker);
    expect(a).toBeGreaterThanOrEqual(0);
    const b = s.indexOf("</p>", a) + "</p>".length;
    expect(b).toBeGreaterThan(a);
    const protectedSource = (s.slice(0, a) + "__APPROVED_HERO__" + s.slice(b))
      .replace("全国対応可能", "__APPROVED_BADGE__").replace("全国から相談可能", "__APPROVED_BADGE__");
    expect(sha256(protectedSource)).toBe("3bd7c0fdf8c74b29f8fee686afcfd84d62bc1ecdbeb861877a603e2b726b7589");
  });
});
