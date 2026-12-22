// サイト全体で使う定数。事実情報の出典は docs/コンテンツ.md 第6章を参照。

export const SITE = {
  name: 'リブプロモーション株式会社',
  nameEn: 'Liv Promotion Co., Ltd.',
  short: 'リブプロモーション',
  tagline: '営業を研究し、発明する会社',
  description:
    'リブプロモーションは、営業を研究し、発明する会社です。現場を観察して仮説を立て、小さく確かめた営業方法を、お客様が使い続けられる形で届けます。',
  locale: 'ja_JP',
  lang: 'ja',
  ogImage: '/og-default.png',
} as const;

export const MVV = {
  mission: '営業で、世界の挑戦を加速する。',
  vision: '世界で一番、営業を発明する会社になる。',
  visionNear: '営業の研究成果を顧客に提供するために、営業を世界で一番研究する。',
  statement:
    '現場を観察して仮説を立て、実践で確かめた知見を、顧客が使える営業方法として届ける。導入後の成果を確かめ、その結果を次の研究に戻す。',
} as const;

export const VALUES = [
  {
    no: '01',
    title: '成果が出るまでが、発明。',
    en: 'Invention ends at results.',
    body: '顧客が得たい成果を先に定め、導入後に確かめる。活動量や資料の完成に加え、成約や粗利など、顧客の目的に対応する指標を追う。成果が届かなければ原因を見直し、次の改善につなげる。',
  },
  {
    no: '02',
    title: '顧客観点で、自ら確かめる。',
    en: 'See it from the buyer’s side.',
    body: '支援先企業と、その先の買い手の両方の視点を持つ。顧客の声、商談の観察、営業データなど、利用できる一次情報を取りに行き、買う理由や見送る理由を確かめる。',
  },
  {
    no: '03',
    title: '会社に合った方法を、つくる。',
    en: 'Build the method that fits.',
    body: '顧客企業の商材、買い手、営業体制、人員、予算、現場の負担に合わせて方法を設計する。その会社の担当者が日々の業務で使い続けられる手順にする。',
  },
  {
    no: '04',
    title: '速く、小さく、何度も試す。',
    en: 'Fast, small, again.',
    body: '変える行動を絞り、対象・期間・比較の基準・成功と停止の条件を決めて試す。結果を確認し、続ける、修正する、止めるのいずれかを判断する。',
  },
  {
    no: '05',
    title: 'チームで発明し、会社の力にする。',
    en: 'Invent as a team.',
    body: '仮説・施策・結果・適用条件をチームで共有する。別の担当者も実践できるよう、営業手順、教材、チェックリストなど、現場で使える形に残す。成果が出なかった条件も記録する。',
  },
] as const;

export const CYCLE = [
  {
    no: '01',
    key: 'observe',
    title: '観察',
    en: 'Observe',
    body: '商談、買い手の声、営業データ。利用が認められた一次情報を取りに行き、買う理由と見送る理由を確かめます。',
    record: '対象・期間・件数',
  },
  {
    no: '02',
    key: 'hypothesis',
    title: '仮説',
    en: 'Hypothesize',
    body: '成果を止めている工程を一つに絞り、「どの行動を変えれば、どの指標が動くか」を言葉にします。',
    record: '変える行動・動かす指標',
  },
  {
    no: '03',
    key: 'test',
    title: '小規模な検証',
    en: 'Test small',
    body: '対象と期間を決め、成功と停止の条件を先に置いて、小さく試します。現場の負担も一緒に測ります。',
    record: '変更点・成功と停止の条件',
  },
  {
    no: '04',
    key: 'evaluate',
    title: '比較・評価',
    en: 'Compare',
    body: '決めておいた基準と比べ、続ける・修正する・止めるを判断します。成果が出なかった条件も記録します。',
    record: '比較の基準・結果・限界',
  },
  {
    no: '05',
    key: 'deliver',
    title: '提供',
    en: 'Deliver',
    body: '確かめられた結果、適用できる条件、実施手順、導入後の測り方をそろえて、使える営業方法として渡します。',
    record: '手順・教材・チェックリスト',
  },
  {
    no: '06',
    key: 'follow',
    title: '導入後の確認',
    en: 'Follow up',
    body: '導入後の成果を確かめ、届かなければ原因を見直します。その結果を次の研究の観察に戻します。',
    record: '主指標・先行指標・副作用',
  },
] as const;

export const FIELDS = [
  {
    no: '01',
    title: '買い手の理解',
    en: 'Buyer Understanding',
    body: '買い手が何に迷い、何で決め、なぜ見送るのか。支援先企業の先にいる買い手の視点から確かめます。',
  },
  {
    no: '02',
    title: '営業プロセスの改善',
    en: 'Sales Process',
    body: '成果を止めている工程を特定し、変える行動を絞ります。お客様が目指す成果から対象工程を選びます。',
  },
  {
    no: '03',
    title: '営業人材の育成',
    en: 'People Development',
    body: '一部の人の経験や勘を、別の担当者も実践できる手順・教材・チェックリストに変えます。',
  },
  {
    no: '04',
    title: '現場検証',
    en: 'Field Testing',
    body: '対象・期間・比較の基準を決めて、現場で小さく試します。机上で終わらせず、実践で確かめます。',
  },
  {
    no: '05',
    title: '研究成果の顧客提供',
    en: 'Delivering Research',
    body: '確かめられた結果を、適用条件と測り方を添えて提供します。導入後の成果まで確認します。',
  },
] as const;

// 現行サイトの公開情報を転記（公開前に最新かを確認する）
export const SERVICES = [
  {
    no: '01',
    title: 'セールスプロモーション',
    en: 'Sales Promotion',
    body: '携帯キャリアショップ向けのイベント企画・運営を中心に、販売促進を支援します。現場スタッフの育成から当日の運営管理まで対応します。',
    features: ['イベント企画・運営', '販売スタッフ育成・代行', '販促ツール制作', '効果測定・レポーティング'],
  },
  {
    no: '02',
    title: 'ホームページ制作・運用',
    en: 'Web Production',
    body: '集客を目的としたホームページを制作し、運用します。SEO・AEO対策、コンテンツ更新、分析レポートまで対応します。',
    features: ['ホームページ制作', 'SEO対策・AEO対策・コンテンツ更新', '月次アクセス解析レポート', 'LP・バナー制作'],
  },
  {
    no: '03',
    title: '人材育成',
    en: 'Sales Training',
    body: '営業技術を、気合や根性ではなく再現できる仕組みとして伝えます。営業台本の設計、ロールプレイ、フィードバックまで行います。',
    features: ['営業台本・スクリプト設計', 'OJT・ロールプレイ・フィードバック', '人材育成代行'],
  },
] as const;

export const PRICING = [
  { service: 'ホームページ制作', initial: '150,000円〜', monthly: '10,000円〜', note: '3ページまでの構成' },
  { service: 'LP（ランディングページ）制作', initial: '88,000円〜', monthly: '8,000円〜', note: '1ページ集中型' },
  { service: 'セールスプロモーション', initial: '要相談', monthly: '要相談', note: 'ご紹介のみの対応としています' },
  { service: '人材育成', initial: '550,000円〜', monthly: '10,000円〜', note: '訪問回数・内容により異なります' },
] as const;

export const COMPANY = {
  founded: '2020-04-01',
  postalCode: '730-0051',
  region: '広島県',
  locality: '広島市中区',
  street: '大手町一丁目7番21号 THE CUBE OTEMACHI 302号室',
  rows: [
    ['会社名', 'リブプロモーション株式会社'],
    ['英語名', 'Liv Promotion Co., Ltd.'],
    ['設立', '2020年4月1日'],
    ['資本金', '10,000,000円'],
    ['代表取締役', '横山 貴行'],
    ['取締役専務', '竹上 潤'],
    ['取締役常務', '笹田 知裕'],
    ['所在地', '〒730-0051 広島県広島市中区大手町一丁目7番21号 THE CUBE OTEMACHI 302号室'],
    ['事業内容', '営業の研究、セールスプロモーション、ホームページ制作・運用、人材育成'],
    ['加入団体', '広島商工会議所'],
  ],
} as const;

export const NAV = [
  { href: '/about/', label: '私たちについて', en: 'About' },
  { href: '/research/', label: '研究の進め方', en: 'Research' },
  { href: '/services/', label: 'サービス', en: 'Services' },
  { href: '/blog/', label: 'ブログ', en: 'Journal' },
  { href: '/faq/', label: 'よくある質問', en: 'FAQ' },
] as const;

export const FAQ_CATEGORIES = {
  sales: { label: '営業の悩み', en: 'Sales Questions' },
  service: { label: 'サービスについて', en: 'Services' },
  company: { label: '会社について', en: 'Company' },
} as const;
export type FaqCategory = keyof typeof FAQ_CATEGORIES;
