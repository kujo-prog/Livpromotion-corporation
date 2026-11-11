# 検索対応・プレビュー運用メモ

## 公開の境界

この改修は2026-11-11のプレビュー検証用です。本番への公開・デプロイ、DNS/権限変更、DBマイグレーション、外部メール送信は実行していません。公開はオーナーの別途承認後にのみ行ってください。

変更前の復元点は Manus `4b5211c8`（Git `4b5211c820623a6333c572d6d490369baf2a0a27`）。ソース・Git履歴・変更前HTTP結果・代表画面は `/home/ubuntu/seo-audit/before/` に保存しています。

## SSRを選んだ理由

既存のReact/Wouter/Vite/Expressを維持し、同じAppをサーバーでもrenderToStringします。公開CMSデータをtRPCと共通の公開読取関数でプリフェッチし、同一query keyを初期HTMLへ安全にシリアライズします。ブラウザはhydrateRootとHydrationBoundaryで同じ木とデータを使用します。SSGだとCMS更新のたびに再ビルド/再公開が必要になるため、今回の更新運用にはSSRが適します。User-Agentによる本文出し分けはありません。

## ルートを追加・公開するとき

1. `shared/site.ts` のPAGE_ROUTESへ実ルート・title/description・indexableを追加します。
2. `client/src/App.tsx` のpagesへ対応コンポーネントを登録します。
3. CMSデータを使う場合は `shared/cms.ts` と `server/publicCms.ts` の表示フィールドを明示し、`client/src/ssr/content.ts` に同じtRPC query keyのプリフェッチを追加します。秘密情報や非公開データを含めてはいけません。
4. ページには同じデザインの主要h1を1つ置きます。titleだけを本文として数えないよう、main本文も確認してください。
5. `pnpm check`、`pnpm test`、`pnpm build` と全URLの初期HTML/HTTP/ブラウザ検証をやり直します。

固定ページのサイトマップ項目とメタ情報はPAGE_ROUTESを共有します。CMS記事は公開済みnewsのみ。cases/job-listingsは既存ページ内表示であり、詳細ルートはありません。/media・/interview-topics/:idは直接アクセスを維持し、noindex・サイトマップ除外。NEWS一覧と公開済み詳細はオーナー確認済みの検索対象です。

/serviceは旧URLとして/servicesへ301。未知ページはHTTP404＋noindex、存在しないファイルはplain404、未定義/apiはJSON404。/llms.txtは実ファイルを新設せずplain404としています。

## CMS更新・安全性

公開GETのみ。draftKey、任意endpoint/filters/fieldsを受け付けません。APIキーは既存環境変数をサーバー側で使用し、クライアントコードから直接CMSキーを読む処理を取り除きました。表示DTOをフィールド単位で投影し、news HTMLをsanitize-htmlで処理します。SSR状態には公開DTO以外を含めません。

公開読取のキャッシュとクライアントの再確認は5秒。全件一覧はoffset/limit100で実件数まで読みます。CMSの上流障害、タイムアウト、壊れた応答は記事の不存在と混同せずSERVICE_UNAVAILABLEにし、HTTP503/Retry-Afterを返します。誤った404や空HTML200を返しません。

SSRによりCMS応答が初期HTMLの可用性に影響します。検証中に5秒タイムアウトを観測しています。現時点では公開済みデータの長期stale配信は導入していません。非公開化後に古い本文を長く公開し続けないためです。再公開前に可用性の運用判断をしてください。

sitemap.xmlは動的生成。固定ルートのlastmodはページ更新日時が不明のため省略し、CMS記事は実updatedAt/revisedAtが分かるものだけ出力します。

## 既存フォームを変更しない

問い合わせの受理条件・自動返信本文・送信先は今回変更していません。Contactの変更はh2→h1（同じCSS）だけ。電話番号は現UI必須・API任意のままです。ハニーポット/時間チェックは現仕様ではクライアントだけ、メールHTMLへの入力escape等も未修正です。発見事項として記録し、別途承認を得て対応してください。

テストはResend/ENV/fetchをモックします。実フォーム送信はせず、ブラウザ検証ではGET/HEAD以外を全abortし、問い合わせ送信試行がないことを確認します。遮断された既存解析/debug POSTは証拠として記録します。

## 表示互換

写真・主要テキスト・色・料金は変更していません。Homeの初期透明アニメーションを解除してJSなしでも既存本文を見えるようにしました。FAQは同じ折りたたみ表示のdetails/summaryで既存回答全文を初期HTMLに含め、JSなしでも開閉できます。Mediaの画面コードは元に戻し、削除済み専門APIは外部リクエストを出さず既存のエラー/静的フォールバックを保持します。CMSの日付表示はAsia/Tokyoで統一しhydration差を防ぎます。
