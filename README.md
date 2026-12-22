# リブプロモーション株式会社 コーポレートサイト

営業を研究し、発明する会社 — リブプロモーション株式会社の公式サイトです。

| 項目 | 採用したもの |
| --- | --- |
| サイト生成 | [Astro](https://astro.build/)（静的サイト） |
| 動き | GSAP（ScrollTrigger / SplitText）、Lenis、Canvas 2D |
| フォント | Zen Kaku Gothic New / Shippori Mincho / Jost / IBM Plex Mono（すべてセルフホスト） |
| ブログ | [microCMS](https://microcms.io/)（ビルド時に取得） |
| お問い合わせ | Google フォーム（埋め込み） |
| 配信 | Cloudflare Workers（静的アセット） |
| CI/CD | GitHub Actions |
| 開発の進め方 | GitHub フロー |

指示書は `docs/` にあります。**内容やデザインを変えるときは、先にここを読んでください。**

- `docs/00_LivPromotion_Default.md` — Mission・Vision・Value と判断の基準
- `docs/デザイン.md` — 色、フォント、レイアウト、動きの規則
- `docs/コンテンツ.md` — 声、ページ構成、AIO の設計、コンテンツの追加方法

## ローカルで確認する

Node.js 22 以上が必要です。

```bash
git clone https://github.com/kujo-prog/Livpromotion-corporation.git
cd Livpromotion-corporation
git switch claude/new-corporate-site   # main にマージされるまでは作業ブランチを指定
npm ci
npm run dev
```

ブラウザで http://localhost:4321 を開きます。microCMS や Google フォームを設定しなくても表示できます（ブログは `src/content/blog/` のサンプル記事、フォームは案内文になります）。

本番と同じ出力を確認する場合：

```bash
npm run build
npm run preview
```

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 開発サーバー（保存すると即時に反映） |
| `npm run build` | `dist/` に本番用ファイルを出力 |
| `npm run preview` | `dist/` をローカルで配信 |
| `npm run check` | 型チェック |
| `npm test` | テスト（先に `npm run build` が必要。SEO・構造化データ・リンク切れを検査） |

## 環境変数

`.env.example` を `.env` にコピーして設定します。`.env` はコミットしません。

| 変数 | 用途 | 置き場所（GitHub） |
| --- | --- | --- |
| `MICROCMS_SERVICE_DOMAIN` | microCMS のサービスID（`xxxx.microcms.io` の `xxxx`） | Secrets |
| `MICROCMS_API_KEY` | microCMS の APIキー（GET のみ許可したもの） | Secrets |
| `MICROCMS_BLOG_ENDPOINT` | ブログAPIのエンドポイント名（既定 `blogs`） | Variables |
| `PUBLIC_GOOGLE_FORM_URL` | Google フォームの埋め込みURL | Variables |
| `CLOUDFLARE_API_TOKEN` | Cloudflare の APIトークン（Workers の編集権限） | Secrets |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare のアカウントID | Secrets |

## ブログ（microCMS）

1. microCMS で API を作成する（エンドポイント `blogs`、リスト形式）。
2. フィールドを作る：`title`（テキスト・必須）、`description`（テキストエリア・必須）、`content`（リッチエディタ・必須）、`category`（テキスト）、`eyecatch`（画像）。
3. APIキーは GET だけを許可する。
4. 公開時に自動でデプロイするには、microCMS の「API設定 > Webhook > GitHub Actions」で、このリポジトリと、トリガーイベント名 `microcms-update` を設定する。

microCMS の取得に失敗した場合、ビルドは失敗します（古い内容や空の一覧で公開しないため）。

## FAQ を追加する

`src/content/faq/` に Markdown を1つ追加します。FAQページ、構造化データ（FAQPage）、`/llms-full.txt` に自動で反映されます。書き方は `docs/コンテンツ.md` 第5・7章を参照してください。

## お問い合わせ（Google フォーム）

Google フォームの「送信 > `<>` 埋め込み」で表示される URL（`https://docs.google.com/forms/d/e/…/viewform?embedded=true`）を `PUBLIC_GOOGLE_FORM_URL` に設定します。

## 開発の進め方（GitHub フロー）

1. `main` は常に公開できる状態に保つ。直接コミットしない。
2. `main` から作業ブランチを切る（例：`feature/faq-add-pricing`）。
3. プルリクエストを作る。CI（型チェック・ビルド・テスト）が走る。
4. レビューと表示確認の後、`main` にマージする。
5. `main` へのマージで、本番に自動デプロイされる。

`main` にはブランチ保護（プルリクエスト必須、CI の成功必須）を設定することを勧めます。

## CI/CD

| ワークフロー | きっかけ | 内容 |
| --- | --- | --- |
| `.github/workflows/ci.yml` | プルリクエスト、`main` 以外への push | 型チェック → ビルド → テスト。Cloudflare の設定があれば、プレビュー版をアップロード（本番には反映しない） |
| `.github/workflows/deploy.yml` | `main` への push、microCMS の Webhook、手動 | 型チェック → ビルド → テスト → `wrangler deploy` |

### Cloudflare の初期設定

1. Cloudflare で APIトークンを作成する（テンプレート「Cloudflare Workers を編集する」）。
2. GitHub のリポジトリ設定で、上の表の Secrets / Variables を登録する。
3. 初回は `main` へのマージ（または Deploy ワークフローの手動実行）で Worker `livpromotion-corporate-site` が作成される。
4. Cloudflare の管理画面で、Worker に独自ドメインを割り当てる。

配信の設定は `wrangler.jsonc`、HTTPヘッダーは `public/_headers` にあります。

## ディレクトリ

```
docs/                 指示書（00・デザイン・コンテンツ）
public/               そのまま配信するファイル（ロゴ、OGP画像、robots.txt、_headers）
src/
  consts.ts           Mission・Value・会社概要などの定数
  content/faq/        FAQ（1問1ファイル）
  content/blog/       ブログのサンプル記事（microCMS 未設定時に表示）
  lib/                microCMS・ブログ・構造化データ
  layouts/ components/ pages/
  scripts/            動き（motion.ts、hero-field.ts）
  styles/global.css   デザイントークンと共通スタイル
tests/                テスト
```
