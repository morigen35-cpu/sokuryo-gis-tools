import type { Metadata } from "next";
import { SimaWorkspace } from "@/components/SimaWorkspace";

export const metadata: Metadata = {
  title: "SIMA（.sim）⇄ CSV / GeoJSON / KML 変換＆国土地理院地図プレビュー",
  description:
    "測量CADの標準フォーマットSIMA（.sim）ファイルをブラウザ内で解析し、JGD2011平面直角座標から緯度経度へ変換。国土地理院地図で確認し、CSV・GeoJSON・KMLへ即書き出し可能。",
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "SIMA（.sim）⇄ CSV / GeoJSON / KML 変換＆地図プレビューツール",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Web Browser",
  inLanguage: "ja",
  offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
};

export default function SimaConverterPage() {
  return (
    <div className="space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />

      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
          SIMA（.sim）⇄ CSV / GeoJSON / KML 変換＆地図プレビュー
        </h1>
        <p className="mt-1 text-xs text-slate-600 sm:text-sm">
          測量CADの SIMA 形式（A01座標・D00/B01画地データ）をサーバー非送信でブラウザ内解析し、国土地理院地図上で確認・Excel用CSVやQGIS用GeoJSONへ書き出せます。
        </p>
      </div>

      <SimaWorkspace />

      <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <h2 className="text-base font-bold text-slate-900">
          SIMA（シーマ）フォーマットの主なレコード仕様と変換時の注意点
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-slate-700 sm:text-sm">
          SIMAフォーマットは、日本の測量機器や測量CADソフト（BLUETREND、TREND-ONE、福井コンピュータ製品、アイサンテクノロジー製品など）間で座標・画地データを交換するための標準テキスト形式です。
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed text-slate-700">
          <li>
            <strong>文字コード（Shift-JIS）自動判別：</strong>多くの測量CADは Shift-JIS で <code className="rounded bg-slate-100 px-1 font-mono-tabular">.sim</code> を出力しますが、本ツールはドロップ時に UTF-8 / Shift-JIS を自動判別して文字化けせずに読み込みます。
          </li>
          <li>
            <strong>A01 座標レコード：</strong><code className="rounded bg-slate-100 px-1 font-mono-tabular">A01, 点番号, 点名, X(北), Y(東), Z(標高)</code> を読み込み、選択した JGD2011 座標系（第1〜19系）で厳密に緯度経度へ変換します。
          </li>
          <li>
            <strong>D00 / B01 画地データ：</strong>画地レコードが含まれる場合は閉合ポリゴンとして国土地理院地図上へ描画し、倍横距法による地積（㎡・ha・坪）を自動検算します。
          </li>
        </ul>
      </article>
    </div>
  );
}
