import type { Metadata } from "next";
import { SlopeWorkspace } from "@/components/SlopeWorkspace";

export const metadata: Metadata = {
  title: "2点座標 距離・方向角・勾配（％・‰・法勾配1:n）一括計算ツール",
  description:
    "測量座標（X=北, Y=東, 標高H）の連続測点から水平距離・斜距離・方向角（度分秒）・勾配（％・‰・法勾配1:n）をブラウザ内のみで一括算出。Excelコピペ・CSV出力対応。",
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "2点座標 距離・方向角・勾配（％・‰・法勾配1:n）一括計算ツール",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Web Browser",
  inLanguage: "ja",
  offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
};

export default function SlopeDistancePage() {
  return (
    <div className="space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />

      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
          2点座標 距離・方向角・勾配（％・‰・法勾配 1:n）一括計算
        </h1>
        <p className="mt-1 text-xs text-slate-600 sm:text-sm">
          測量座標（X=北・Y=東）と標高Hから、各区間の水平距離・斜距離・方向角（北=0°時計回り）・縦断勾配・法勾配をブラウザ内のみで一括計算します。
        </p>
      </div>

      <SlopeWorkspace />

      <article className="grid gap-6 border-t border-slate-200 pt-8 md:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900">
            測量における方向角・勾配の計算式
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed text-slate-700">
            <li>
              <strong>水平距離</strong>：<code className="rounded bg-slate-100 px-1 font-mono-tabular">L = √((X₂ − X₁)² + (Y₂ − Y₁)²)</code>
            </li>
            <li>
              <strong>方向角（北を0°とし時計回り）</strong>：日本の測量座標（X=北, Y=東）では <code className="rounded bg-slate-100 px-1 font-mono-tabular">atan2(ΔY, ΔX)</code> により 0°〜360° の方向角を一意に算出します。
            </li>
            <li>
              <strong>パーセント勾配（%）</strong>：<code className="rounded bg-slate-100 px-1 font-mono-tabular">(ΔH / L) × 100</code>（道路・造成工事で多用）
            </li>
            <li>
              <strong>パーミル勾配（‰）</strong>：<code className="rounded bg-slate-100 px-1 font-mono-tabular">(ΔH / L) × 1000</code>（下水道・河川・鉄道で多用）
            </li>
            <li>
              <strong>法勾配（1:n）</strong>：<code className="rounded bg-slate-100 px-1 font-mono-tabular">n = L / |ΔH|</code>（1割5分法面なら 1:1.50）
            </li>
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900">
            よくある用途・実務での活用例
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed text-slate-700">
            <li>中心線測量・縦断測量の測点リスト（No.0〜No.n）をExcelからそのまま貼り付けて、区間延長と縦断勾配を検算</li>
            <li>盛土・切土法面の天端と法尻の2点座標から、法勾配（1:n）と斜距離（法長）を即座にチェック</li>
            <li>排水側溝・下水道管路のインバート高と距離からパーミル（‰）勾配を確認し、CSVで成果表へ転記</li>
          </ul>
        </section>
      </article>
    </div>
  );
}
