# 測量・GIS 計算ツール（JGD2011 座標一括変換・勾配計算・SIMA変換）

日本国内の測量・土木・GIS実務者向けに、**完全ブラウザ完結（データ非送信）**で動作する無料計算ツール集です。

## 収録ツール
- **JGD2011 座標一括変換＆国土地理院地図プレビュー**（`/tools/coord-converter/`）
  - 平面直角座標系 第1系〜第19系（EPSG:6669〜6687）⇄ 緯度経度（10進度 / 度分秒 DMS）
  - X/Y 取り違え自動警告＆ワンクリック入替再計算
  - 倍横距法（座標法）による面積（㎡・ha・坪）・外周長計算＋ポリゴン描画
  - 国土地理院タイル（標準地図・淡色地図・航空写真）プレビュー
  - UTF-8 BOM付 CSV / Excel用 TSV コピー / GeoJSON（Point・Polygon） / KML 書き出し
- **2点座標 距離・方向角・勾配計算**（`/tools/slope-distance/`）
  - 水平距離・斜距離・方向角（北=0°時計回り）・勾配（％ / ‰ / 法勾配 1:n）を一括算出
- **SIMA（`.sim`）⇄ CSV / GeoJSON / KML 変換**（`/tools/sima-converter/`）
  - Shift-JIS / UTF-8 自動判別で A01 座標・D00/B01 画地データを解析＆地図プレビュー
- **平面直角座標系 1〜19系・EPSGコード早見表**（`/guide/jgd2011-zones/`）

## 開発・ビルドコマンド
```bash
npm install
npm run test   # Vitest ユニットテスト（全19系原点・軸方向・往復誤差・面積・勾配・SIMA）
npm run build  # 静的サイトを out/ へ書き出し（Cloudflare Pages 対応）
```

## 公開・収益化手順
詳細は [CLOUDFLARE_DEPLOY.md](./CLOUDFLARE_DEPLOY.md) をご覧ください。
