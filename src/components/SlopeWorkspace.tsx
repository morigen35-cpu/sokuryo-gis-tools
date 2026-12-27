"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Download, RotateCcw, Trash2 } from "lucide-react";
import { calculatePolylineSlopes } from "@/lib/crs/slope";
import { AdSlot } from "./AdSlot";

const SAMPLE_SLOPE_DATA = `測点名,X(北/m),Y(東/m),標高H(m)
No.0,0.000,0.000,12.500
No.1,20.000,0.000,13.100
No.2,40.000,15.000,13.850
No.3,65.000,35.000,12.950
No.4,95.000,35.000,12.950`;

function downloadCsv(content: string, filename: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function SlopeWorkspace() {
  const [rawText, setRawText] = useState(SAMPLE_SLOPE_DATA);
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => calculatePolylineSlopes(rawText), [rawText]);

  const buildDelimited = (sep: "," | "\t") => {
    const header = [
      "区間",
      "始点",
      "終点",
      "水平距離(m)",
      "斜距離(m)",
      "高低差(m)",
      "方向角(度分秒)",
      "方向角(10進度)",
      "勾配(%)",
      "勾配(‰)",
      "法勾配(1:n)",
    ].join(sep);

    const rows = result.segments.map((s) =>
      [
        s.index,
        s.fromName,
        s.toName,
        s.horizontalDist.toFixed(4),
        s.slopeDist !== null ? s.slopeDist.toFixed(4) : "",
        s.dz !== null ? s.dz.toFixed(4) : "",
        s.azimuthDms,
        s.azimuthDeg.toFixed(6),
        s.gradePercent !== null ? s.gradePercent.toFixed(3) : "",
        s.gradePermille !== null ? s.gradePermille.toFixed(2) : "",
        s.slopeRatio ?? "",
      ].join(sep)
    );

    return [header, ...rows].join(sep === "," ? "\r\n" : "\n");
  };

  const handleCopyTsv = async () => {
    if (result.segments.length === 0) return;
    await navigator.clipboard.writeText(buildDelimited("\t"));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCsv = () => {
    if (result.segments.length === 0) return;
    downloadCsv(`\uFEFF${buildDelimited(",")}\r\n`, "slope_distance_result.csv");
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Input */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              1. 測点座標・標高の入力（Excelコピペ対応）
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setRawText(SAMPLE_SLOPE_DATA)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-800"
              >
                <RotateCcw className="h-3 w-3" />
                サンプル
              </button>
              <button
                type="button"
                onClick={() => setRawText("")}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-slate-500 hover:bg-slate-100"
              >
                <Trash2 className="h-3 w-3" />
                クリア
              </button>
            </div>
          </div>

          <p className="mb-2 text-xs text-slate-500">
            形式：<code className="rounded bg-slate-100 px-1 font-mono-tabular">測点名, X(北/m), Y(東/m), 標高H(m)</code>（標高は省略可・タブ/カンマ/スペース自動判別）
          </p>

          <textarea
            id="slope-input-textarea"
            rows={10}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            spellCheck={false}
            placeholder="No.0,0.000,0.000,10.000&#10;No.1,50.000,0.000,11.500"
            className="w-full rounded-lg border border-slate-300 bg-white p-3 font-mono-tabular text-xs leading-relaxed text-slate-900 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
          />

          {result.errors.length > 0 && (
            <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-800">
              {result.errors.map((err) => (
                <p key={err.rowNumber}>
                  {err.rowNumber}行目：{err.message}
                </p>
              ))}
            </div>
          )}
        </section>

        {/* Summary & Table */}
        <section className="flex flex-col gap-4 lg:col-span-7">
          {/* Totals strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <span className="block text-[11px] font-medium text-slate-500">
                計算区間数
              </span>
              <span className="mt-1 block font-mono-tabular text-xl font-bold text-slate-900">
                {result.segments.length} 区間
              </span>
            </div>
            <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 shadow-xs">
              <span className="block text-[11px] font-medium text-teal-800">
                合計 水平延長
              </span>
              <span className="mt-1 block font-mono-tabular text-xl font-bold text-teal-950">
                {result.totalHorizontalDist.toLocaleString("ja-JP", {
                  minimumFractionDigits: 3,
                  maximumFractionDigits: 3,
                })}{" "}
                m
              </span>
            </div>
            <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:col-span-1">
              <span className="block text-[11px] font-medium text-slate-500">
                合計 斜距離
              </span>
              <span className="mt-1 block font-mono-tabular text-xl font-bold text-slate-900">
                {result.totalSlopeDist !== null
                  ? `${result.totalSlopeDist.toLocaleString("ja-JP", {
                      minimumFractionDigits: 3,
                      maximumFractionDigits: 3,
                    })} m`
                  : "—"}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
              <h2 className="text-sm font-bold text-slate-900">
                2. 区間計算結果一覧
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyTsv()}
                  disabled={result.segments.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      コピー完了
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-slate-600" />
                      Excelコピー
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  disabled={result.segments.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  CSV (BOM付)
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              {result.segments.length === 0 ? (
                <p className="px-4 py-10 text-center text-xs text-slate-500">
                  2点以上の座標を入力すると区間ごとの距離・方向角・勾配が自動計算されます。
                </p>
              ) : (
                <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
                      <th className="px-3 py-2.5">区間</th>
                      <th className="px-3 py-2.5 text-right">水平距離 (m)</th>
                      <th className="px-3 py-2.5 text-right">斜距離 (m)</th>
                      <th className="px-3 py-2.5 text-right">高低差 (m)</th>
                      <th className="px-3 py-2.5 text-right">方向角 (北=0°)</th>
                      <th className="px-3 py-2.5 text-right">勾配 (%)</th>
                      <th className="px-3 py-2.5 text-right">勾配 (‰)</th>
                      <th className="px-3 py-2.5 text-right">法勾配 (1:n)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono-tabular">
                    {result.segments.map((s) => (
                      <tr key={s.index} className="hover:bg-slate-50">
                        <td className="px-3 py-2.5 font-sans font-semibold text-slate-900">
                          {s.fromName} → {s.toName}
                        </td>
                        <td className="px-3 py-2.5 text-right text-slate-800">
                          {s.horizontalDist.toFixed(3)}
                        </td>
                        <td className="px-3 py-2.5 text-right text-slate-600">
                          {s.slopeDist !== null ? s.slopeDist.toFixed(3) : "—"}
                        </td>
                        <td className="px-3 py-2.5 text-right text-slate-800">
                          {s.dz !== null
                            ? `${s.dz >= 0 ? "+" : ""}${s.dz.toFixed(3)}`
                            : "—"}
                        </td>
                        <td className="px-3 py-2.5 text-right text-teal-800">
                          {s.azimuthDms}
                        </td>
                        <td className="px-3 py-2.5 text-right text-slate-800">
                          {s.gradePercent !== null
                            ? `${s.gradePercent >= 0 ? "+" : ""}${s.gradePercent.toFixed(2)}%`
                            : "—"}
                        </td>
                        <td className="px-3 py-2.5 text-right text-slate-600">
                          {s.gradePermille !== null
                            ? `${s.gradePermille >= 0 ? "+" : ""}${s.gradePermille.toFixed(1)}‰`
                            : "—"}
                        </td>
                        <td className="px-3 py-2.5 text-right font-semibold text-slate-900">
                          {s.slopeRatio ?? "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </section>
      </div>

      <AdSlot slotId="slope-distance-bottom" />
    </div>
  );
}
