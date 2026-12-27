import type { Metadata } from "next";
import Link from "next/link";
import { ConverterWorkspace } from "@/components/ConverterWorkspace";
import { AdSlot } from "@/components/AdSlot";
import { JGD2011_ZONES } from "@/lib/crs/jgd2011";

export const metadata: Metadata = {
  title: "JGD2011 平面直角座標 ⇄ 緯度経度 一括変換＆国土地理院地図プレビュー",
  description:
    "日本測地系2011（JGD2011）平面直角座標系（第1〜19系 / EPSG:6669〜6687）と緯度経度（10進度・度分秒）を一括変換。完全ブラウザ処理でサーバー非送信。国土地理院地図プレビュー、X/Y逆転防止、倍横距法面積計算、CSV・GeoJSON・KML書き出し対応。",
  openGraph: {
    title: "JGD2011 平面直角座標 ⇄ 緯度経度 一括変換＆地図プレビュー",
    description:
      "CSVドロップ・Excelコピペで数千点を一括変換。国土地理院地図で即確認し、CSV（UTF-8 BOM付）・GeoJSON・KMLで書き出し可能。",
  },
};

const SOFTWARE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "JGD2011 平面直角座標 ⇄ 緯度経度 一括変換＆地図プレビューツール",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Web Browser",
  inLanguage: "ja",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "JPY",
  },
  description:
    "日本測地系2011（JGD2011）平面直角座標系第1〜19系と緯度経度をブラウザ内のみで一括相互変換し、国土地理院地図上で確認・書き出しできるWebアプリケーション。",
};

export default function CoordConverterPage() {
  return (
    <div className="space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(SOFTWARE_JSON_LD) }}
      />

      {/* Compact Page Heading above the tool */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            JGD2011 平面直角座標 ⇄ 緯度経度 一括変換＆地図プレビュー
          </h1>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            第1系〜第19系（EPSG:6669〜6687）対応・完全ブラウザ完結（データは一切サーバー送信されません）
          </p>
        </div>
        <Link
          href="/guide/jgd2011-zones/"
          className="text-xs font-semibold text-teal-700 hover:underline"
        >
          1〜19系・EPSGコード詳細早見表 →
        </Link>
      </div>

      {/* Primary Tool UI at top */}
      <ConverterWorkspace />

      {/* SEO Static Reference Articles below the tool */}
      <article className="space-y-10 border-t border-slate-200 pt-10">
        {/* Section 1: X/Y Axis Trap */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <h2 className="text-lg font-bold text-slate-900">
            日本の測量座標（X=北・Y=東）とGIS座標（経度・緯度）の違いと注意点
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-700">
            日本の公共測量・土木設計で用いられる<strong>平面直角座標系（JGD2011）</strong>は、数学や一般的なGISソフトとは<strong>X軸とY軸の定義が逆</strong>になっています。変換ミスや地図上で海上へプロットされる原因の多くはこの軸順の取り違えです。
          </p>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                  <th className="px-4 py-2.5 font-bold">項目</th>
                  <th className="px-4 py-2.5 font-bold">日本の測量（平面直角座標系）</th>
                  <th className="px-4 py-2.5 font-bold">GIS・GeoJSON・KML標準</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-slate-900">X軸の意味</td>
                  <td className="px-4 py-2.5">
                    <strong>北方向（Northing / m）</strong>：原点より北がプラス
                  </td>
                  <td className="px-4 py-2.5">
                    <strong>東方向（Easting / 経度）</strong>：東へ行くほどプラス
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-slate-900">Y軸の意味</td>
                  <td className="px-4 py-2.5">
                    <strong>東方向（Easting / m）</strong>：原点より東がプラス
                  </td>
                  <td className="px-4 py-2.5">
                    <strong>北方向（Northing / 緯度）</strong>：北へ行くほどプラス
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-semibold text-slate-900">本ツールの挙動</td>
                  <td colSpan={2} className="px-4 py-2.5">
                    入力・結果表は日本の測量実務どおり「<strong>X=北、Y=東</strong>」で扱い、GeoJSON・KML書き出し時に自動でGIS標準の「経度, 緯度」へ正規化します。X/Yが逆と判定された場合は警告バナーから1クリックで入れ替え可能です。
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 2: Quick 1-19 Zone Table */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-900">
              平面直角座標系（JGD2011 第1系〜第19系）適用地域・EPSGコード一覧
            </h2>
            <Link
              href="/guide/jgd2011-zones/"
              className="text-xs font-semibold text-teal-700 hover:underline"
            >
              都道府県検索・proj4定義付きの詳細ページを見る →
            </Link>
          </div>
          <p className="mt-2 text-sm text-slate-600">
            全19系とも準拠楕円体は GRS80、投影法はガウス・クリューゲル図法（横メルカトル）、座標系原点における縮尺係数は <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono-tabular text-xs">k = 0.9999</code> です。
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                  <th className="px-3 py-2 font-bold">系</th>
                  <th className="px-3 py-2 font-bold">EPSG</th>
                  <th className="px-3 py-2 font-bold">主な対象地域</th>
                  <th className="px-3 py-2 text-right font-bold">原点緯度 (度分秒)</th>
                  <th className="px-3 py-2 text-right font-bold">原点経度 (度分秒)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {JGD2011_ZONES.map((z) => (
                  <tr key={z.zone} className="hover:bg-slate-50">
                    <td className="px-3 py-2 font-bold text-slate-900">{z.name}</td>
                    <td className="px-3 py-2 font-mono-tabular font-semibold text-teal-800">
                      {z.code}
                    </td>
                    <td className="px-3 py-2 text-slate-700">{z.region}</td>
                    <td className="px-3 py-2 text-right font-mono-tabular text-slate-600">
                      {z.lat0Dms}
                    </td>
                    <td className="px-3 py-2 text-right font-mono-tabular text-slate-600">
                      {z.lon0Dms}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* AdSlot between reference articles */}
        <AdSlot slotId="coord-converter-article-mid" />

        {/* Section 3: QGIS & Google Earth Guide */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <h2 className="text-lg font-bold text-slate-900">
            変換した GeoJSON・KML を QGIS / Google Earth Pro で開く手順
          </h2>
          <div className="mt-4 grid gap-6 md:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-5">
              <h3 className="text-sm font-bold text-slate-900">
                QGIS で読み込む手順（GeoJSON）
              </h3>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-xs leading-relaxed text-slate-700">
                <li>
                  結果テーブル上部の形式プルダウンで「<strong>Point</strong>（測点群）」または「<strong>Polygon</strong>（閉合エリア）」を選び、<strong>GeoJSON</strong> ボタンからファイルをダウンロードします。
                </li>
                <li>
                  QGIS を起動し、ダウンロードした <code className="rounded bg-white px-1 py-0.5 font-mono-tabular">.geojson</code> ファイルをマップキャンバスへそのままドラッグ＆ドロップします。
                </li>
                <li>
                  座標参照系は WGS84（EPSG:4326）として自動認識され、属性テーブルには元の平面直角座標（X・Y）や座標系番号、面積情報も保持されます。
                </li>
              </ol>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-5">
              <h3 className="text-sm font-bold text-slate-900">
                Google Earth Pro で開く手順（KML）
              </h3>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-xs leading-relaxed text-slate-700">
                <li>
                  ポリゴンも同時に表示したい場合は「座標面積計算（倍横距法）＋地図にポリゴン描画」にチェックを入れた状態で <strong>KML</strong> ボタンを押します。
                </li>
                <li>
                  ダウンロードした <code className="rounded bg-white px-1 py-0.5 font-mono-tabular">.kml</code> ファイルをダブルクリックするか、Google Earth Pro の「ファイル → 開く」から読み込みます。
                </li>
                <li>
                  各測点のバルーンをクリックすると、元の平面直角座標（X・Y）と変換後の緯度経度（10進度・度分秒）を確認できます。
                </li>
              </ol>
            </div>
          </div>
        </section>
      </article>
    </div>
  );
}
