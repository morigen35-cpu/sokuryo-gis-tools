# 維持費ほぼ0円・放置運用のための公開＆収益化手順

本アプリは `out/` に完全静的ファイルが出力されるため、**Cloudflare Pages（無料枠・帯域無制限）** でサーバー維持費0円のまま運用できます。

## ステップ1：独自ドメイン取得＆Cloudflare Pages 公開（初回のみ）
1. GitHub リポジトリへ本プロジェクトをプッシュします（または Cloudflare Pages の Direct Upload に `out/` フォルダをそのままアップロードします）。
2. Cloudflare Pages のビルド設定で以下を指定します：
   - **Build command**: `npm run build`
   - **Build output directory**: `out`
   - **Environment variables（任意）**:
     - `NEXT_PUBLIC_SITE_URL`: `https://あなたの独自ドメイン`
     - `NEXT_PUBLIC_CONTACT_FORM_URL`: Google フォームの埋め込みURL（`...?embedded=true`）
3. 独自ドメイン（例：Cloudflare Registrar で `.com` / `.jp` を年額1,000〜1,500円程度）を Custom Domain として紐付けます。

## ステップ2：Google Search Console 登録（検索流入の自動化）
1. [Google Search Console](https://search.google.com/search-console/) に独自ドメインを登録します。
2. 左メニュー「サイトマップ」から `https://あなたの独自ドメイン/sitemap.xml` を送信します。
3. 以降は自動で Google 検索へインデックスされます。

## ステップ3：Google AdSense 申請＆有効化
1. [Google AdSense](https://adsense.google.com/) でアカウントを作成し、独自ドメインを申請します。
2. 審査通過後、発行されたパブリッシャーID（`ca-pub-XXXXXXXXXXXXXXXX`）を使って以下2か所を設定し、再デプロイします：
   - Cloudflare Pages の環境変数に `NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX` を追加
   - `public/ads.txt` の2行目の `# ` を外し、`pub-XXXXXXXXXXXXXXXX` を書き換え
3. 再デプロイが完了すると、各ツール結果テーブル下部・記事間のレスポンシブ広告枠が自動的に有効化されます。
