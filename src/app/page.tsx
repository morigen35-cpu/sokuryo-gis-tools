import Link from "next/link";
import {
  ArrowRight,
  ArrowLeftRight,
  BookOpen,
  Calculator,
  FileSpreadsheet,
  Map,
  ShieldCheck,
} from "lucide-react";

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "完全ブラウザ完結（データ送信ゼロ）",
    description:
      "座標計算はすべてお使いの端末（ブラウザ内）で実行されます。官公庁案件や社内機密の測量座標が外部サーバーへ送信されることはありません。",
  },
  {
    icon: ArrowLeftRight,
    title: "X/Y軸の取り違えを自動検知",
    description:
      "日本の測量座標（X=北, Y=東）とGIS標準（X=東/経度, Y=北/緯度）の逆転を自動判定し、ワンクリックで入れ替え再計算できます。",
  },
  {
    icon: FileSpreadsheet,
    title: "Excelコピペ・CSV一括処理＆即出力",
    description:
      "Shift-JIS / UTF-8 CSVやSIMAファイルのドラッグ＆ドロップに対応。UTF-8 BOM付CSV・GeoJSON・KMLでそのまま書き出せます。",
  },
  {
    icon: Map,
    title: "国土地理院地図プレビュー＆面積計算",
    description:
      "標準地図・淡色地図・航空写真上で測点を即座に目視確認。倍横距法（座標法）による面積（㎡・ha・坪）と外周長も同時算出できます。",
  },
];

const FAQS = [
  {
    q: "入力した測量座標やSIMAファイルはサーバーに保存されますか？",
    a: "いいえ。当サイトの座標変換・SIMA解析・面積・勾配計算はすべてブラウザ内のJavaScriptのみで完結しており、座標データが外部サーバーへ送信・保存されることは一切ありません。",
  },
  {
    q: "JGD2011 平面直角座標系のどの系を選べばよいかわかりません。",
    a: "緯度経度から平面直角座標へ変換する場合は「中心座標から最寄りの系を自動推定」ボタンで自動選択できます。都道府県別の適用区域は「1〜19系 早見表」ページでも検索できます。",
  },
  {
    q: "変換後の点が海上に飛んでしまうのはなぜですか？",
    a: "日本の測量座標（X=北方向, Y=東方向）とGISの軸順（経度, 緯度）が逆になっているケースがほとんどです。本ツールでは異常を自動検知し、画面上部の警告バナーからワンクリックで列を入れ替えて再計算できます。",
  },
  {
    q: "変換結果をそのまま Excel や QGIS で開けますか？",
    a: "はい。CSVはExcelで文字化けしないUTF-8（BOM付き）で出力され、TSVワンクリックコピーで直接貼り付けも可能です。QGIS向けにはGeoJSON（Point / Polygon）、Google Earth Pro向けにはKML出力に対応しています。",
  },
];

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.a,
    },
  })),
};

export default function HomePage() {
  return (
    <div className="space-y-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD) }}
      />

      {/* Hero */}
      <section className="rounded-2xl border border-slate-200 bg-white px-6 py-10 shadow-sm sm:px-10 sm:py-14">
        <div className="max-w-3xl">
          <p className="text-xs font-bold tracking-wider text-teal-700">
            測量・土木・GIS 実務者向けブラウザ完結ツール集
          </p>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl sm:leading-tight">
            JGD2011 平面直角座標 ⇄ 緯度経度を
            <br className="hidden sm:inline" />
            一括変換して国土地理院地図で即確認
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
            第1系〜第19系（EPSG:6669〜6687）に完全対応。Excelからの貼り付け・CSVドロップ・SIMA（.sim）読み込みから、地図プレビュー・倍横距法面積計算・距離勾配計算・GeoJSON/KML書き出しまでをブラウザ内だけで完結できます。
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/tools/coord-converter/"
              className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-teal-800"
            >
              座標一括変換ツールを開く
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/guide/jgd2011-zones/"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 shadow-xs transition-colors hover:bg-slate-50"
            >
              <BookOpen className="h-4 w-4 text-teal-700" aria-hidden="true" />
              平面直角座標系 1〜19系 早見表
            </Link>
          </div>
        </div>
      </section>

      {/* All 3 Live Tools */}
      <section aria-labelledby="tools-heading">
        <div className="mb-5">
          <h2
            id="tools-heading"
            className="text-lg font-bold tracking-tight text-slate-900"
          >
            提供ツール一覧（すべて無料・登録不要）
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            すべてのツールが完全ブラウザ処理（データ非送信）で動作します
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {/* Tool 1 */}
          <Link
            href="/tools/coord-converter/"
            className="group flex flex-col justify-between rounded-xl border-2 border-teal-600/80 bg-white p-6 shadow-sm transition-all hover:border-teal-700 hover:shadow-md"
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                <Map className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-teal-700">
                JGD2011 座標一括変換＆地図プレビュー
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                平面直角座標（第1〜19系）と緯度経度（10進度・度分秒）の双方向一括変換。国土地理院タイル地図での検証、倍横距法面積計算、CSV・GeoJSON・KML出力に対応。
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-teal-700">
              ツールを使う
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </Link>

          {/* Tool 2 */}
          <Link
            href="/tools/slope-distance/"
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-teal-600 hover:shadow-md"
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                <Calculator className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-teal-700">
                2点座標 距離・方向角・勾配計算
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                連続測点のX・Y・標高Hから水平距離・斜距離・方向角（北=0°）・勾配（％／‰／法勾配 1:n）を一括算出。縦断検算や法面チェックにそのまま使えます。
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-teal-700">
              ツールを使う
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </Link>

          {/* Tool 3 */}
          <Link
            href="/tools/sima-converter/"
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-teal-600 hover:shadow-md"
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-bold text-slate-900 group-hover:text-teal-700">
                SIMA（.sim）⇄ CSV / GeoJSON 変換
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                測量CADの標準フォーマットSIMA（A01座標・D00/B01画地）をShift-JIS自動判別で読み込み、国土地理院地図表示・面積検算・CSV/GeoJSON/KML書き出しを行えます。
              </p>
            </div>
            <span className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-teal-700">
              ツールを使う
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </Link>
        </div>
      </section>

      {/* Core Differentiators */}
      <section aria-labelledby="features-heading">
        <h2
          id="features-heading"
          className="mb-5 text-lg font-bold tracking-tight text-slate-900"
        >
          実務で安心して使える4つの設計方針
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <Icon className="h-5 w-5 text-teal-700" aria-hidden="true" />
                <h3 className="mt-3 text-sm font-bold text-slate-900">
                  {f.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {f.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQ Section for SEO & User Clarity */}
      <section
        aria-labelledby="faq-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <h2
          id="faq-heading"
          className="text-lg font-bold tracking-tight text-slate-900"
        >
          よくあるご質問（FAQ）
        </h2>
        <dl className="mt-5 divide-y divide-slate-100">
          {FAQS.map((item) => (
            <div key={item.q} className="py-4 first:pt-0 last:pb-0">
              <dt className="text-sm font-bold text-slate-900">{item.q}</dt>
              <dd className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {item.a}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
