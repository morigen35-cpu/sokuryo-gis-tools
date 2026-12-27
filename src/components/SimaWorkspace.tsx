"use client";

import dynamic from "next/dynamic";
import { useMemo, useRef, useState } from "react";
import {
  Check,
  Copy,
  Download,
  FileUp,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { JGD2011_ZONES } from "@/lib/crs/jgd2011";
import { decodeFileBytes, type DetectedEncoding } from "@/lib/crs/parser";
import {
  convertSimaPoints,
  exportToSima,
  parseSimaText,
} from "@/lib/crs/sima";
import { calculateCoordinateArea } from "@/lib/crs/area";
import { exportToCsv, exportToTsv } from "@/lib/exporters/csv";
import { exportToGeoJson } from "@/lib/exporters/geojson";
import { exportToKml } from "@/lib/exporters/kml";
import { AdSlot } from "./AdSlot";

const GsiMapPreview = dynamic(() => import("./GsiMapPreview"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[460px] items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-sm text-slate-500">
      国土地理院地図を読み込み中...
    </div>
  ),
});

const SAMPLE_SIMA = `G00,01,東京丸の内サンプル画地,
Z00,座標データ,
A00,
A01,1,K1,-35220.4500,-6120.3000,5.2000,
A01,2,K2,-35220.4500,-5920.3000,5.3500,
A01,3,K3,-35420.4500,-5920.3000,5.1000,
A01,4,K4,-35420.4500,-6120.3000,5.0500,
A99,
Z00,画地データ,
D00,1,サンプル画地,1,
B01,1,K1,
B01,2,K2,
B01,3,K3,
B01,4,K4,
D99,
END,`;

function triggerDownload(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function SimaWorkspace() {
  const [zoneNumber, setZoneNumber] = useState(9);
  const [simaText, setSimaText] = useState(SAMPLE_SIMA);
  const [encoding, setEncoding] = useState<DetectedEncoding | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const parsed = useMemo(() => parseSimaText(simaText), [simaText]);
  const converted = useMemo(
    () => convertSimaPoints(parsed.points, zoneNumber),
    [parsed.points, zoneNumber]
  );
  const area = useMemo(
    () => (converted.length >= 3 ? calculateCoordinateArea(converted) : null),
    [converted]
  );

  const handleFile = async (file: File) => {
    const buf = await file.arrayBuffer();
    const decoded = decodeFileBytes(new Uint8Array(buf));
    setSimaText(decoded.text);
    setEncoding(decoded.encoding);
    setFileName(file.name);
    setSelectedIdx(null);
  };

  const handleCopyTsv = async () => {
    if (converted.length === 0) return;
    await navigator.clipboard.writeText(exportToTsv(converted));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Zone bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <label
          htmlFor="sima-zone-select"
          className="mb-1.5 block text-xs font-semibold text-slate-600"
        >
          SIMA座標の基準座標系（JGD2011 第1系〜第19系）
        </label>
        <select
          id="sima-zone-select"
          value={zoneNumber}
          onChange={(e) => setZoneNumber(Number(e.target.value))}
          className="w-full max-w-2xl rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
        >
          {JGD2011_ZONES.map((z) => (
            <option key={z.zone} value={z.zone}>
              {z.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: SIMA file drop + editor */}
        <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              1. SIMA（.sim）読み込み・貼り付け
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSimaText(SAMPLE_SIMA);
                  setZoneNumber(9);
                  setFileName(null);
                  setEncoding(null);
                }}
                className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-800"
              >
                <RotateCcw className="h-3 w-3" />
                サンプル
              </button>
              <button
                type="button"
                onClick={() => {
                  setSimaText("");
                  setFileName(null);
                  setEncoding(null);
                }}
                className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-slate-500 hover:bg-slate-100"
              >
                <Trash2 className="h-3 w-3" />
                クリア
              </button>
            </div>
          </div>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const f = e.dataTransfer.files?.[0];
              if (f) void handleFile(f);
            }}
            onClick={() => fileRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileRef.current?.click();
              }
            }}
            className="cursor-pointer rounded-lg border-2 border-dashed border-slate-300 bg-slate-50/70 px-4 py-3 text-center transition-colors hover:border-teal-600 hover:bg-teal-50/40"
          >
            <input
              ref={fileRef}
              type="file"
              accept=".sim,.sima,.txt,.csv"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleFile(f);
                e.target.value = "";
              }}
            />
            <div className="flex items-center justify-center gap-2 text-xs font-medium text-slate-700">
              <FileUp className="h-4 w-4 text-teal-700" />
              <span>.sim ファイルをドロップ、またはクリックして選択</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              Shift-JIS / UTF-8 自動判別・ブラウザ内処理（サーバー非送信）
            </p>
            {fileName && (
              <p className="mt-1 text-[11px] font-semibold text-teal-800">
                {fileName}
                {encoding ? `（${encoding}）` : ""}
              </p>
            )}
          </div>

          <textarea
            id="sima-textarea"
            rows={11}
            value={simaText}
            onChange={(e) => setSimaText(e.target.value)}
            spellCheck={false}
            className="w-full rounded-lg border border-slate-300 bg-white p-3 font-mono-tabular text-xs leading-relaxed text-slate-900 focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
          />

          <div className="flex flex-wrap gap-2 text-[11px] text-slate-600">
            <span className="rounded bg-slate-100 px-2 py-0.5 font-medium">
              業務名：{parsed.projectName ?? "未指定"}
            </span>
            <span className="rounded bg-teal-50 px-2 py-0.5 font-semibold text-teal-800">
              座標点 (A01)：{parsed.points.length} 点
            </span>
            <span className="rounded bg-slate-100 px-2 py-0.5 font-medium">
              画地 (D00)：{parsed.parcels.length} 件
            </span>
          </div>
        </section>

        {/* Right: Map preview */}
        <section className="flex flex-col gap-4 lg:col-span-7">
          <GsiMapPreview
            points={converted}
            showPolygon={parsed.parcels.length > 0 || converted.length >= 3}
            selectedPointIndex={selectedIdx}
            onSelectPoint={setSelectedIdx}
          />

          {area && (
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-teal-200 bg-teal-50/70 p-3.5 sm:grid-cols-4">
              <div className="rounded-lg bg-white px-3 py-2">
                <span className="block text-[11px] text-slate-500">面積 (㎡)</span>
                <span className="font-mono-tabular text-sm font-bold text-slate-900">
                  {area.areaSqm.toLocaleString("ja-JP", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>
              <div className="rounded-lg bg-white px-3 py-2">
                <span className="block text-[11px] text-slate-500">面積 (ha)</span>
                <span className="font-mono-tabular text-sm font-bold text-slate-900">
                  {area.areaHa.toFixed(4)}
                </span>
              </div>
              <div className="rounded-lg bg-white px-3 py-2">
                <span className="block text-[11px] text-slate-500">面積 (坪)</span>
                <span className="font-mono-tabular text-sm font-bold text-slate-900">
                  {area.areaTsubo.toLocaleString("ja-JP", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>
              <div className="rounded-lg bg-white px-3 py-2">
                <span className="block text-[11px] text-slate-500">外周長 (m)</span>
                <span className="font-mono-tabular text-sm font-bold text-slate-900">
                  {area.perimeterM.toLocaleString("ja-JP", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Export bar & table */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 p-4">
          <h2 className="text-sm font-bold text-slate-900">
            2. 解析結果・各種フォーマット書き出し（{converted.length} 点）
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleCopyTsv()}
              disabled={converted.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  コピー完了
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Excelコピー
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() =>
                triggerDownload(
                  exportToCsv(converted),
                  `sima_zone${zoneNumber}.csv`,
                  "text/csv;charset=utf-8;"
                )
              }
              disabled={converted.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              CSV (BOM付)
            </button>
            <button
              type="button"
              onClick={() =>
                triggerDownload(
                  exportToGeoJson(
                    converted,
                    converted.length >= 3 ? "Polygon" : "Point",
                    area
                  ),
                  `sima_zone${zoneNumber}.geojson`,
                  "application/geo+json;charset=utf-8;"
                )
              }
              disabled={converted.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5 text-teal-700" />
              GeoJSON
            </button>
            <button
              type="button"
              onClick={() =>
                triggerDownload(
                  exportToKml(converted, {
                    documentName: parsed.projectName ?? "SIMA変換データ",
                    includePolygon: converted.length >= 3,
                    areaResult: area,
                  }),
                  `sima_zone${zoneNumber}.kml`,
                  "application/vnd.google-earth.kml+xml;charset=utf-8;"
                )
              }
              disabled={converted.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5 text-teal-700" />
              KML
            </button>
            <button
              type="button"
              onClick={() =>
                triggerDownload(
                  exportToSima(parsed.points, {
                    projectName: parsed.projectName ?? "EXPORT",
                    includeParcel: parsed.points.length >= 3,
                  }),
                  "cleaned.sim",
                  "text/plain;charset=utf-8;"
                )
              }
              disabled={parsed.points.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5 text-teal-700" />
              SIMA整形出力 (.sim)
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
                <th className="px-3.5 py-2.5">#</th>
                <th className="px-3.5 py-2.5">点名</th>
                <th className="px-3.5 py-2.5 text-right">X (北/m)</th>
                <th className="px-3.5 py-2.5 text-right">Y (東/m)</th>
                <th className="px-3.5 py-2.5 text-right">標高 H (m)</th>
                <th className="px-3.5 py-2.5 text-right">緯度 (10進度)</th>
                <th className="px-3.5 py-2.5 text-right">経度 (10進度)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono-tabular">
              {converted.map((p, idx) => (
                <tr
                  key={p.index}
                  onClick={() => setSelectedIdx(p.index)}
                  className={`cursor-pointer ${
                    selectedIdx === p.index ? "bg-teal-50" : "hover:bg-slate-50"
                  }`}
                >
                  <td className="px-3.5 py-2.5 text-slate-400">{p.index}</td>
                  <td className="px-3.5 py-2.5 font-sans font-semibold text-slate-900">
                    {p.name}
                  </td>
                  <td className="px-3.5 py-2.5 text-right">{p.x.toFixed(4)}</td>
                  <td className="px-3.5 py-2.5 text-right">{p.y.toFixed(4)}</td>
                  <td className="px-3.5 py-2.5 text-right text-slate-600">
                    {parsed.points[idx]?.z !== null && parsed.points[idx]?.z !== undefined
                      ? parsed.points[idx].z!.toFixed(4)
                      : "—"}
                  </td>
                  <td className="px-3.5 py-2.5 text-right">{p.lat.toFixed(8)}</td>
                  <td className="px-3.5 py-2.5 text-right">{p.lon.toFixed(8)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <AdSlot slotId="sima-converter-bottom" />
    </div>
  );
}
