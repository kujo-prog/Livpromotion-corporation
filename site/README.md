# リブプロモーション 新サイト（展示会営業版）

デザイン案「B-1 展示会営業版」をもとにした、新しいコーポレートサイトです。
このフォルダ（`site/`）だけで完結しており、リポジトリ直下の旧サイト（Manus製）には手を入れていません。

## 構成

| 場所 | 内容 |
| --- | --- |
| `src/pages/` | 各ページ（トップ / サービス / 会社情報 / お問い合わせ / 個人情報保護方針 / 情報セキュリティ基本方針 / 404） |
| `src/layouts/Layout.astro` | 全ページ共通の枠。title・description・canonical・OGP・構造化データ・GA4タグ |
| `src/site.ts` | 会社の基本情報と構造化データ（Organization / Service / FAQ など） |
| `public/` | `robots.txt`、`llms.txt`、ロゴ、OGP画像、favicon |
| `worker/index.ts` | Cloudflare Worker。静的ファイルの配信と、お問い合わせフォームの受付（メール送信） |
| `wrangler.jsonc` | Cloudflare の設定 |
| `scripts/check.mjs` | 公開前の自動確認（メモ書きの残り、title や h1 の抜け、リンク切れ） |
| `pending/hidden-sections.html` | 内容が決まるまで外してある部分（事例・代表メッセージ）のデザイン |

URL は旧サイトと同じ形（`/services`、`/company`、`/contact`、`/privacy-policy`、`/security-policy`）にしてあります。

## 手元で動かす

```bash
cd site
npm ci
npm run dev        # 編集しながら確認
npm run build      # 本番用にビルド（dist/ に出力）
npm run check      # 公開前の自動確認
npm run preview    # Cloudflare と同じ形で確認（フォームの受付も動く）
```

## 自動デプロイ（CI/CD）

`.github/workflows/deploy-site.yml` が動きます。

- プルリクエスト：ビルドと自動確認だけ（デプロイしません）
- `main` への反映：ビルド → 自動確認 → Cloudflare Workers へデプロイ

### 最初に一度だけ必要な設定

1. **Cloudflare の API トークンとアカウントID**
   Cloudflare ダッシュボードで「Edit Cloudflare Workers」テンプレートの API トークンを作り、
   GitHub の Settings → Secrets and variables → Actions → **Secrets** に登録します。
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
2. **Googleアナリティクス（GA4）の測定ID**
   同じ画面の **Variables** に `GA_MEASUREMENT_ID`（例 `G-XXXXXXXXXX`）を登録します。
   未登録のあいだは、計測タグを出力しません。
   Search Console の確認コードを使う場合は `GSC_VERIFICATION` も登録できます（任意）。
3. **お問い合わせメール（Resend の APIキー）**
   旧サイトと同じ Resend を使います。最初のデプロイのあと、一度だけ実行します。
   ```bash
   npx wrangler secret put RESEND_API_KEY
   ```
   通知先・送信元は `wrangler.jsonc` の `CONTACT_TO` / `CONTACT_FROM` で変えられます。
   未設定のあいだ、フォームは「ただいま送信を受け付けられません」と表示します。
4. **本番ドメインへの切り替え**
   初回デプロイでは `livpromotion-site.<アカウント名>.workers.dev` に公開されます
   （このURLは検索結果に出ないようにしてあります）。
   内容を確認できたら、`wrangler.jsonc` の `routes` のコメントを外して `livpromotion.com` を割り当てます。

## SEO / AIO でやってあること

- ページごとの title・description・canonical・OGP（共有用画像つき）
- 構造化データ：Organization / WebSite / Service / FAQPage / BreadcrumbList
- `sitemap.xml`（ビルドのたびに更新）、`robots.txt`（AI検索のクローラーを明示的に許可）
- `llms.txt`（AIアシスタント向けの会社・サービス概要）
- 「展示会営業とは」の定義文、課題、支援範囲、FAQ を、本文として読める形で掲載
- 見出しの階層（h1 は1ページに1つ）、画像の alt、スマホ表示、フッターの内部リンク
- プレビュー用URLは noindex、`www` つきは `www` なしへ転送

## 手紙・DMから来た方への帯

トップページのURLに `?from=letter`（または `utm_medium=letter` / `utm_medium=dm`）が付いているときだけ、
冒頭に「お手紙の続きを、ここから。」の帯を表示します。例：`https://livpromotion.com/?from=letter`

## いまは外してある内容（決まり次第、戻す）

- 事例（掲載許諾のある事例が入るまで非表示）
- 代表メッセージ（本文が入るまで非表示。写真は `public/assets/ceo.jpg` にあります）
- 契約期間・解約条件、ストーリーを裏づける事実（時期・件数など）
- 会社情報の「役員」「認証・認定」
- 費用・期間・対応エリア（「ご相談の内容をうかがったうえでお伝えします」としています）

## 旧サイトにあって、新サイトにまだ無いページ

採用情報（/recruit）、みらい創出活動（/csr）、ガバナンス（/governance）、DX推進戦略（/dx-strategy）、
お知らせ（/news）、よくある質問（/faq）、導入事例（/cases）。
本番ドメインを切り替えると、これらのURLは表示されなくなります。残すか、移すか、転送するかを決めてから切り替えてください。
