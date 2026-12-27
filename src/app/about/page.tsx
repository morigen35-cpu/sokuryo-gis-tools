import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "当サイトについて・運営者情報",
  description:
    "測量・GIS 計算ツールの開発目的、完全ブラウザ完結のセキュリティ設計、採用している測地計算基準（JGD2011 / GRS80 / 倍横距法）および運営方針について。",
};

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
      <header className="border-b border-slate-200 pb-5">
        <p className="text-xs font-bold text-teal-700">サイト案内・運営者情報</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
          当サイトについて
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          日本の測量・土木設計・GIS実務に携わる方が、安全かつ手早く座標変換や検算を行える無料ブラウザツール集を提供しています。
        </p>
      </header>

      <section className="space-y-2.5 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">
          開発の背景と設計方針
        </h2>
        <p>
          測量や土木の現場では、平面直角座標系（JGD2011）の数値データを緯度経度へ変換して地図で確認したり、測量CADから書き出した SIMA（.sim）ファイルを Excel や QGIS で扱える形式へ変換する作業が日常的に発生します。
        </p>
        <p>
          しかし、従来のオンライン変換サイトには「1点ずつしか変換できない」「サーバーへ座標データをアップロードする必要があり官公庁・機密案件で使いにくい」「日本の測量軸（X=北, Y=東）と GIS の軸順を取り違えやすい」という課題がありました。当サイトはこれらの実務上の課題を解消するために設計されています。
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-slate-900">
          計算アルゴリズムと検証基準
        </h2>
        <ul className="space-y-2.5 text-sm text-slate-700">
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
            <span>
              <strong>測地系・投影法：</strong>日本測地系2011（JGD2011 / GRS80楕円体）、第1系〜第19系（EPSG:6669〜6687）の横メルカトル図法（縮尺係数 k=0.9999）に厳密準拠しています。
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
            <span>
              <strong>精度検証：</strong>全19系の原点一致（誤差 1×10⁻⁶ m 未満）および平面直角 ⇄ 緯度経度の往復変換誤差 1mm（0.001 m）未満を自動テストにより継続的に検証しています。
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
            <span>
              <strong>面積・勾配計算：</strong>座標面積は倍横距法（座標法 / ガウス面積公式）、坪換算は計量法定義（1坪 = 400/121 ㎡）、方向角は日本の測量基準（北=0°・時計回り）を採用しています。
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <span>
              <strong>ゼロ送信アーキテクチャ：</strong>すべての計算・ファイル解析・書き出し処理はお使いの端末のブラウザ内のみで完結し、入力座標が外部サーバーへ送信されることはありません。
            </span>
          </li>
        </ul>
      </section>

      <section className="space-y-2.5 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">運営情報</h2>
        <dl className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-[140px_1fr]">
          <dt className="font-bold text-slate-700">サイト名</dt>
          <dd className="text-slate-800">測量・GIS 計算ツール</dd>
          <dt className="font-bold text-slate-700">運営主体</dt>
          <dd className="text-slate-800">測量・GIS 計算ツール運営事務局</dd>
          <dt className="font-bold text-slate-700">利用料金</dt>
          <dd className="text-slate-800">完全無料・登録不要</dd>
          <dt className="font-bold text-slate-700">お問い合わせ</dt>
          <dd className="text-slate-800">
            <Link
              href="/contact/"
              className="font-semibold text-teal-700 underline"
            >
              お問い合わせページ
            </Link>{" "}
            よりご連絡ください
          </dd>
        </dl>
      </section>
    </article>
  );
}
