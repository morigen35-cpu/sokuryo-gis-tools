import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ZoneGuideTable } from "@/components/ZoneGuideTable";
import { AdSlot } from "@/components/AdSlot";

export const metadata: Metadata = {
  title: "平面直角座標系（JGD2011 第1〜19系）・EPSGコード早見表",
  description:
    "日本測地系2011（JGD2011）平面直角座標系 第1系〜第19系（EPSG:6669〜6687）の適用都道府県、原点緯度経度（度分秒・10進度）、proj4定義文字列の早見表。",
};

export default function Jgd2011ZonesGuidePage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold text-teal-700">リファレンスガイド</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
            平面直角座標系（JGD2011 第1〜19系）・EPSGコード早見表
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">
            日本測地系2011（JGD2011 / 測地成果2011）における平面直角座標系19区域のEPSGコード、適用都道府県、原点経緯度、およびGISソフト・プログラム用のproj4パラメータ一覧です。
          </p>
        </div>
        <Link
          href="/tools/coord-converter/"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-teal-800"
        >
          座標一括変換ツールを使う
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <ZoneGuideTable />

      <AdSlot slotId="guide-jgd2011-bottom" />

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <h2 className="text-base font-bold text-slate-900">
          平面直角座標系の共通投影パラメータと実務上の注意
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
          <li>
            <strong>投影法：</strong>ガウス・クリューゲル図法（横メルカトル図法 / <code className="rounded bg-slate-100 px-1 font-mono-tabular text-xs">+proj=tmerc</code>）
          </li>
          <li>
            <strong>準拠楕円体：</strong>GRS80（長半径 6,378,137m、扁平率 1/298.257222101）
          </li>
          <li>
            <strong>座標系原点での縮尺係数：</strong><code className="rounded bg-slate-100 px-1 font-mono-tabular text-xs">k = 0.9999</code>（東西約130kmの範囲で投影歪みを1/10,000以内に収める設計）
          </li>
          <li>
            <strong>北海道・沖縄・東京都離島の分割に注意：</strong>北海道は西部（第11系）・中部（第12系）・東部（第13系）の3区域、沖縄県は第15〜17系の3区域に分かれています。市区町村境界や支庁区分により系が変わるため、緯度経度からの変換時は自動推定機能と国土地理院地図プレビューの併用をおすすめします。
          </li>
        </ul>
      </section>
    </div>
  );
}
