"use client";

import dynamic from "next/dynamic";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeftRight,
  Calculator,
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  FileUp,
  Info,
  MapPin,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  JGD2011_ZONES,
  estimateZoneFromLatLon,
  getZoneByNumber,
} from "@/lib/crs/jgd2011";
import {
  convertBatchRows,
  type ColumnMapping,
  type ConversionMode,
} from "@/lib/crs/converter";
import {
  decodeFileBytes,
  inferDefaultColumnMapping,
  parseRawCoordinateText,
  type DetectedEncoding,
} from "@/lib/crs/parser";
import { calculateCoordinateArea } from "@/lib/crs/area";
import { exportToCsv, exportToTsv } from "@/lib/exporters/csv";
import {
  exportToGeoJson,
  type GeoJsonGeometryMode,
} from "@/lib/exporters/geojson";
import { exportToKml } from "@/lib/exporters/kml";
import { AdSlot } from "./AdSlot";

const GsiMapPreview = dynamic(() => import("./GsiMapPreview"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[524px] items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-sm text-slate-500">
      国土地理院地図を読み込み中...
    </div>
  ),
});

interface SamplePreset {
  id: string;
  label: string;
  mode: ConversionMode;
  zone: number;
  enableArea: boolean;
  data: string;
}

const SAMPLE_PRESETS: readonly SamplePreset[] = [
  {
    id: "tokyo-station",
    label: "東京駅周辺4点（第9系・ポリゴン）",
    mode: "xy-to-latlon",
    zone: 9,
    enableArea: true,
    data: `測点名,X(北/m),Y(東/m)
T1,-35220.450,-6120.300
T2,-35220.450,-5920.300
T3,-35420.450,-5920.300
T4,-35420.450,-6120.300`,
  },
  {
    id: "sapporo-odori",
    label: "札幌大通4点（第12系・緯度経度）",
    mode: "latlon-to-xy",
    zone: 12,
    enableArea: true,
    data: `測点名,緯度,経度
S1,43.060450,141.351200
S2,43.060450,141.354800
S3,43.059100,141.354800
S4,43.059100,141.351200`,
  },
  {
    id: "square-100m",
    label: "100m正方形（面積10,000㎡検証）",
    mode: "xy-to-latlon",
    zone: 9,
    enableArea: true,
    data: `P1,0.000,0.000
P2,100.000,0.000
P3,100.000,100.000
P4,0.000,100.000`,
  },
];

const PAGE_SIZE = 100;

function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function ConverterWorkspace() {
  const [mode, setMode] = useState<ConversionMode>("xy-to-latlon");
  const [zoneNumber, setZoneNumber] = useState<number>(9);
  const [rawText, setRawText] = useState<string>(SAMPLE_PRESETS[0].data);
  const [mapping, setMapping] = useState<ColumnMapping>({
    hasHeader: true,
    nameCol: 0,
    col1: 1,
    col2: 2,
  });
  const [enableArea, setEnableArea] = useState<boolean>(true);
  const [geoJsonMode, setGeoJsonMode] = useState<GeoJsonGeometryMode>("Point");
  const [selectedPointIndex, setSelectedPointIndex] = useState<number | null>(
    null
  );
  const [detectedEncoding, setDetectedEncoding] =
    useState<DetectedEncoding | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [copiedFeedback, setCopiedFeedback] = useState<boolean>(false);
  const [autoZoneNotice, setAutoZoneNotice] = useState<string | null>(null);
  const [showErrors, setShowErrors] = useState<boolean>(false);
  const [tablePage, setTablePage] = useState<number>(1);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeZone = useMemo(() => getZoneByNumber(zoneNumber), [zoneNumber]);

  const parsed = useMemo(
    () => parseRawCoordinateText(rawText, mode),
    [rawText, mode]
  );

  // Sync raw text input and automatically infer mapping cleanly
  const applyNewInputText = useCallback(
    (
      nextText: string,
      nextMode: ConversionMode,
      encoding: DetectedEncoding | null = null,
      fileName: string | null = null
    ) => {
      setRawText(nextText);
      setDetectedEncoding(encoding);
      setUploadedFileName(fileName);
      setSelectedPointIndex(null);
      setTablePage(1);
      setAutoZoneNotice(null);

      const nextParsed = parseRawCoordinateText(nextText, nextMode);
      const inferred = inferDefaultColumnMapping(
        nextParsed.rows,
        nextParsed.detectedHeader,
        nextMode
      );
      setMapping({
        hasHeader: nextParsed.detectedHeader,
        nameCol: inferred.nameCol,
        col1: inferred.col1,
        col2: inferred.col2,
      });
    },
    []
  );

  const handleModeChange = (nextMode: ConversionMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setAutoZoneNotice(null);
    setSelectedPointIndex(null);
    setTablePage(1);

    const nextParsed = parseRawCoordinateText(rawText, nextMode);
    const inferred = inferDefaultColumnMapping(
      nextParsed.rows,
      nextParsed.detectedHeader,
      nextMode
    );
    setMapping({
      hasHeader: nextParsed.detectedHeader,
      nameCol: inferred.nameCol,
      col1: inferred.col1,
      col2: inferred.col2,
    });
  };

  const handleLoadSample = (preset: SamplePreset) => {
    setMode(preset.mode);
    setZoneNumber(preset.zone);
    setEnableArea(preset.enableArea);
    applyNewInputText(preset.data, preset.mode, null, null);
  };

  const handleClear = () => {
    setRawText("");
    setDetectedEncoding(null);
    setUploadedFileName(null);
    setSelectedPointIndex(null);
    setAutoZoneNotice(null);
    setTablePage(1);
  };

  const handleFileRead = useCallback(
    async (file: File) => {
      const buffer = await file.arrayBuffer();
      const { text, encoding } = decodeFileBytes(new Uint8Array(buffer));
      applyNewInputText(text, mode, encoding, file.name);
    },
    [applyNewInputText, mode]
  );

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await handleFileRead(file);
    }
  };

  const conversion = useMemo(
    () => convertBatchRows(parsed.rows, mode, zoneNumber, mapping),
    [parsed.rows, mode, zoneNumber, mapping]
  );

  const areaResult = useMemo(() => {
    if (!enableArea || conversion.points.length < 3) return null;
    return calculateCoordinateArea(conversion.points);
  }, [enableArea, conversion.points]);

  const handleSwapColumns = () => {
    setMapping((prev) => ({
      ...prev,
      col1: prev.col2,
      col2: prev.col1,
    }));
  };

  const handleEstimateZone = () => {
    if (conversion.points.length === 0) return;
    const avgLat =
      conversion.points.reduce((sum, p) => sum + p.lat, 0) /
      conversion.points.length;
    const avgLon =
      conversion.points.reduce((sum, p) => sum + p.lon, 0) /
      conversion.points.length;
    const estimated = estimateZoneFromLatLon(avgLat, avgLon);
    setZoneNumber(estimated.zone.zone);
    setAutoZoneNotice(
      `中心座標（${avgLat.toFixed(4)}, ${avgLon.toFixed(4)}）から ${estimated.zone.name} (${estimated.zone.code}) を選択しました（原点距離 約${estimated.distanceKm.toFixed(1)}km）`
    );
  };

  const handleCopyTsv = async () => {
    if (conversion.points.length === 0) return;
    const tsv = exportToTsv(conversion.points);
    await navigator.clipboard.writeText(tsv);
    setCopiedFeedback(true);
    window.setTimeout(() => setCopiedFeedback(false), 2200);
  };

  const handleDownloadCsv = () => {
    if (conversion.points.length === 0) return;
    const csv = exportToCsv(conversion.points);
    triggerDownload(
      csv,
      `jgd2011_zone${zoneNumber}_converted.csv`,
      "text/csv;charset=utf-8;"
    );
  };

  const handleDownloadGeoJson = () => {
    if (conversion.points.length === 0) return;
    const json = exportToGeoJson(
      conversion.points,
      geoJsonMode,
      geoJsonMode === "Polygon" ? areaResult : null
    );
    triggerDownload(
      json,
      `jgd2011_zone${zoneNumber}_${geoJsonMode.toLowerCase()}.geojson`,
      "application/geo+json;charset=utf-8;"
    );
  };

  const handleDownloadKml = () => {
    if (conversion.points.length === 0) return;
    const kml = exportToKml(conversion.points, {
      documentName: `JGD2011 第${zoneNumber}系 変換結果`,
      includePolygon: enableArea && conversion.points.length >= 3,
      areaResult,
    });
    triggerDownload(
      kml,
      `jgd2011_zone${zoneNumber}_converted.kml`,
      "application/vnd.google-earth.kml+xml;charset=utf-8;"
    );
  };

  const columnOptions = useMemo(() => {
    const count = Math.max(parsed.columnCount, 3);
    const headerRow = parsed.rows[0] ?? [];
    return Array.from({ length: count }, (_, idx) => {
      const sample = headerRow[idx] ? `（${headerRow[idx].slice(0, 14)}）` : "";
      return {
        value: idx,
        label: `${idx + 1}列目${sample}`,
      };
    });
  }, [parsed.columnCount, parsed.rows]);

  const totalPages = Math.max(
    1,
    Math.ceil(conversion.points.length / PAGE_SIZE)
  );
  const safePage = Math.min(tablePage, totalPages);
  const visiblePoints = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return conversion.points.slice(start, start + PAGE_SIZE);
  }, [conversion.points, safePage]);

  const col1Label =
    mode === "xy-to-latlon" ? "X（北方向 / m）列" : "緯度（Lat）列";
  const col2Label =
    mode === "xy-to-latlon" ? "Y（東方向 / m）列" : "経度（Lon）列";

  return (
    <div className="space-y-6">
      {/* Mode & Zone Control Bar */}
      <section
        aria-label="変換モード・座標系設定"
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
          {/* Conversion Mode */}
          <div className="lg:col-span-5">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">
              変換方向
            </span>
            <div
              role="tablist"
              aria-label="変換方向切替"
              className="grid grid-cols-2 rounded-lg border border-slate-200 bg-slate-100 p-1"
            >
              <button
                type="button"
                role="tab"
                id="mode-xy-to-latlon"
                aria-selected={mode === "xy-to-latlon"}
                onClick={() => handleModeChange("xy-to-latlon")}
                className={`rounded-md px-3 py-2 text-xs font-semibold transition-all sm:text-sm ${
                  mode === "xy-to-latlon"
                    ? "bg-teal-700 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                平面直角 (X,Y) → 緯度経度
              </button>
              <button
                type="button"
                role="tab"
                id="mode-latlon-to-xy"
                aria-selected={mode === "latlon-to-xy"}
                onClick={() => handleModeChange("latlon-to-xy")}
                className={`rounded-md px-3 py-2 text-xs font-semibold transition-all sm:text-sm ${
                  mode === "latlon-to-xy"
                    ? "bg-teal-700 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                緯度経度 → 平面直角 (X,Y)
              </button>
            </div>
          </div>

          {/* Zone Selector */}
          <div className="lg:col-span-7">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="jgd2011-zone-select"
                className="text-xs font-semibold text-slate-600"
              >
                JGD2011 平面直角座標系（第1系〜第19系）
              </label>
              {mode === "latlon-to-xy" && (
                <button
                  type="button"
                  id="auto-estimate-zone-btn"
                  onClick={handleEstimateZone}
                  disabled={conversion.points.length === 0}
                  className="inline-flex items-center gap-1 rounded-md border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800 transition-colors hover:bg-teal-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  中心座標から最寄りの系を自動推定
                </button>
              )}
            </div>
            <select
              id="jgd2011-zone-select"
              value={zoneNumber}
              onChange={(e) => {
                setZoneNumber(Number(e.target.value));
                setAutoZoneNotice(null);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 shadow-xs transition-colors focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
            >
              {JGD2011_ZONES.map((z) => (
                <option key={z.zone} value={z.zone}>
                  {z.label}
                </option>
              ))}
            </select>
            {autoZoneNotice && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-teal-700">
                <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {autoZoneNotice}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Axis-Swap Warning Banner */}
      {conversion.axisSwapSuspected && conversion.axisSwapReason && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950 shadow-xs sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
              aria-hidden="true"
            />
            <div className="text-sm leading-relaxed">
              <p className="font-bold">座標の軸順（X/Y・緯度経度）をご確認ください</p>
              <p className="mt-0.5 text-xs text-amber-900">
                {conversion.axisSwapReason}
              </p>
            </div>
          </div>
          <button
            type="button"
            id="swap-xy-recalculate-btn"
            onClick={handleSwapColumns}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-amber-700"
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            {mode === "xy-to-latlon"
              ? "X/Yを入れ替えて再計算"
              : "緯度・経度を入れ替えて再計算"}
          </button>
        </div>
      )}

      {/* Main Split Workspace: Input + Map */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Input & Settings */}
        <section
          aria-label="座標入力エリア"
          className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:col-span-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900">
              1. 座標データ入力（貼り付け・CSV）
            </h2>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              クリア
            </button>
          </div>

          {/* Sample buttons */}
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleLoadSample(preset)}
                className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800"
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* CSV Drag & Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`cursor-pointer rounded-lg border-2 border-dashed px-4 py-3 text-center transition-colors ${
              isDragging
                ? "border-teal-600 bg-teal-50"
                : "border-slate-300 bg-slate-50/70 hover:border-teal-500 hover:bg-teal-50/40"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.tsv,.txt"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFileRead(file);
                e.target.value = "";
              }}
            />
            <div className="flex items-center justify-center gap-2 text-xs font-medium text-slate-700">
              <FileUp className="h-4 w-4 text-teal-700" aria-hidden="true" />
              <span>
                CSV / TSV ファイルをドラッグ＆ドロップ、またはクリックして選択
              </span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              UTF-8 / Shift-JIS 自動判別・ブラウザ内処理（サーバー非送信）
            </p>
            {(uploadedFileName || detectedEncoding) && (
              <p className="mt-1.5 inline-flex items-center gap-1.5 rounded bg-white px-2 py-0.5 text-[11px] font-medium text-teal-800 shadow-xs">
                <FileSpreadsheet className="h-3 w-3" aria-hidden="true" />
                {uploadedFileName}
                {detectedEncoding ? `（${detectedEncoding} 検出）` : ""}
              </p>
            )}
          </div>

          {/* Direct Paste Textarea */}
          <div>
            <div className="mb-1 flex items-center justify-between text-[11px] text-slate-500">
              <label htmlFor="coordinate-textarea" className="font-medium">
                {mode === "xy-to-latlon"
                  ? "日本の測量軸順：X = 北方向 (m)、Y = 東方向 (m)"
                  : "10進度（35.6812）および度分秒（35°40'52.45\"）に対応"}
              </label>
              {parsed.rows.length > 0 && (
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                  {parsed.delimiterLabel}
                </span>
              )}
            </div>
            <textarea
              id="coordinate-textarea"
              value={rawText}
              onChange={(e) => applyNewInputText(e.target.value, mode)}
              rows={7}
              spellCheck={false}
              placeholder={
                mode === "xy-to-latlon"
                  ? "測点名,X(北/m),Y(東/m)\nP1,-35220.450,-6120.300\nP2,-35320.450,-6020.300"
                  : "測点名,緯度,経度\nP1,35.681236,139.767125\nP2,35°40'55.0\",139°46'05.0\""
              }
              className="w-full rounded-lg border border-slate-300 bg-white p-3 font-mono-tabular text-xs leading-relaxed text-slate-900 shadow-xs transition-colors focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
            />
          </div>

          {/* Column Mapping Controls */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">
                列マッピング設定
              </span>
              <button
                type="button"
                onClick={handleSwapColumns}
                className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:bg-slate-100"
              >
                <ArrowLeftRight className="h-3 w-3" aria-hidden="true" />
                {mode === "xy-to-latlon" ? "X/Y列を入替" : "緯度/経度を入替"}
              </button>
            </div>

            <label className="mb-3 flex cursor-pointer items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={mapping.hasHeader}
                onChange={(e) =>
                  setMapping((prev) => ({
                    ...prev,
                    hasHeader: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
              />
              <span>1行目をヘッダー行として除外する</span>
            </label>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="map-name-col"
                  className="mb-1 block text-[11px] font-medium text-slate-600"
                >
                  測点名（任意）
                </label>
                <select
                  id="map-name-col"
                  value={mapping.nameCol === null ? "auto" : String(mapping.nameCol)}
                  onChange={(e) =>
                    setMapping((prev) => ({
                      ...prev,
                      nameCol:
                        e.target.value === "auto"
                          ? null
                          : Number(e.target.value),
                    }))
                  }
                  className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800"
                >
                  <option value="auto">自動連番 (P1...)</option>
                  {columnOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="map-col1"
                  className="mb-1 block text-[11px] font-medium text-slate-600"
                >
                  {col1Label}
                </label>
                <select
                  id="map-col1"
                  value={mapping.col1}
                  onChange={(e) =>
                    setMapping((prev) => ({
                      ...prev,
                      col1: Number(e.target.value),
                    }))
                  }
                  className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800"
                >
                  {columnOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="map-col2"
                  className="mb-1 block text-[11px] font-medium text-slate-600"
                >
                  {col2Label}
                </label>
                <select
                  id="map-col2"
                  value={mapping.col2}
                  onChange={(e) =>
                    setMapping((prev) => ({
                      ...prev,
                      col2: Number(e.target.value),
                    }))
                  }
                  className="w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800"
                >
                  {columnOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Area Calculation Option */}
          <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs transition-colors hover:bg-slate-50">
            <input
              id="enable-area-checkbox"
              type="checkbox"
              checked={enableArea}
              onChange={(e) => setEnableArea(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            <div>
              <span className="font-semibold text-slate-900">
                座標面積計算（倍横距法）＋地図にポリゴン描画
              </span>
              <span className="mt-0.5 block text-[11px] text-slate-500">
                3点以上の測点を順に結んだ多角形として面積（㎡・ha・坪）と外周長（m）を算出します
              </span>
            </div>
          </label>
        </section>

        {/* Right: Map Preview & Area Summary */}
        <section
          aria-label="地図プレビューと面積計算"
          className="flex flex-col gap-4 lg:col-span-7"
        >
          <GsiMapPreview
            points={conversion.points}
            showPolygon={enableArea}
            selectedPointIndex={selectedPointIndex}
            onSelectPoint={(idx) => setSelectedPointIndex(idx)}
          />

          {/* Area Calculation Result Strip */}
          {areaResult && (
            <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-teal-900">
                  <Calculator className="h-4 w-4 text-teal-700" aria-hidden="true" />
                  <span>
                    倍横距法（座標法）面積・外周長（{areaResult.pointCount}頂点）
                  </span>
                </div>
                <span className="font-mono-tabular text-[11px] text-teal-800">
                  倍面積 2A = {areaResult.doubleArea.toLocaleString("ja-JP", { maximumFractionDigits: 3 })} ㎡
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg bg-white px-3 py-2 shadow-xs">
                  <span className="block text-[11px] text-slate-500">面積 (㎡)</span>
                  <span className="font-mono-tabular text-base font-bold text-slate-900">
                    {areaResult.areaSqm.toLocaleString("ja-JP", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
                <div className="rounded-lg bg-white px-3 py-2 shadow-xs">
                  <span className="block text-[11px] text-slate-500">面積 (ha)</span>
                  <span className="font-mono-tabular text-base font-bold text-slate-900">
                    {areaResult.areaHa.toLocaleString("ja-JP", {
                      minimumFractionDigits: 4,
                      maximumFractionDigits: 4,
                    })}
                  </span>
                </div>
                <div className="rounded-lg bg-white px-3 py-2 shadow-xs">
                  <span className="block text-[11px] text-slate-500">面積 (坪)</span>
                  <span className="font-mono-tabular text-base font-bold text-slate-900">
                    {areaResult.areaTsubo.toLocaleString("ja-JP", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
                <div className="rounded-lg bg-white px-3 py-2 shadow-xs">
                  <span className="block text-[11px] text-slate-500">外周長 (m)</span>
                  <span className="font-mono-tabular text-base font-bold text-slate-900">
                    {areaResult.perimeterM.toLocaleString("ja-JP", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Parse Error Summary (if any) */}
      {conversion.errors.length > 0 && (
        <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 text-xs text-rose-900">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold">
              読み込みをスキップした行が {conversion.errors.length} 件あります
            </span>
            <button
              type="button"
              onClick={() => setShowErrors((prev) => !prev)}
              className="font-semibold underline hover:text-rose-700"
            >
              {showErrors ? "詳細を隠す" : "詳細を表示"}
            </button>
          </div>
          {showErrors && (
            <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto border-t border-rose-200 pt-2 font-mono-tabular text-[11px]">
              {conversion.errors.slice(0, 50).map((err) => (
                <li key={`${err.rowNumber}-${err.raw}`}>
                  {err.rowNumber}行目: {err.message}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Results Table & Export Toolbar */}
      <section
        aria-label="変換結果一覧と書き出し"
        className="rounded-xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              2. 変換結果（{conversion.points.length.toLocaleString()} 点）
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              適用座標系：{activeZone.name}（{activeZone.code}） ／ 行をクリックすると地図上の該当ピンへ移動します
            </p>
          </div>

          {/* Export Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              id="copy-tsv-btn"
              onClick={() => void handleCopyTsv()}
              disabled={conversion.points.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 shadow-xs transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {copiedFeedback ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  コピー完了
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
                  Excel用にコピー (TSV)
                </>
              )}
            </button>

            <button
              type="button"
              id="download-csv-btn"
              onClick={handleDownloadCsv}
              disabled={conversion.points.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              CSV (BOM付)
            </button>

            <div className="inline-flex overflow-hidden rounded-lg border border-slate-300 bg-white shadow-xs">
              <select
                aria-label="GeoJSONジオメトリ形式"
                value={geoJsonMode}
                onChange={(e) =>
                  setGeoJsonMode(e.target.value as GeoJsonGeometryMode)
                }
                className="border-r border-slate-200 bg-slate-50 px-2 py-2 text-xs font-medium text-slate-700 focus:outline-none"
              >
                <option value="Point">Point</option>
                <option value="Polygon" disabled={conversion.points.length < 3}>
                  Polygon
                </option>
              </select>
              <button
                type="button"
                id="download-geojson-btn"
                onClick={handleDownloadGeoJson}
                disabled={conversion.points.length === 0}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                GeoJSON
              </button>
            </div>

            <button
              type="button"
              id="download-kml-btn"
              onClick={handleDownloadKml}
              disabled={conversion.points.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 shadow-xs transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
              KML
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {conversion.points.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center text-sm text-slate-500">
              <MapPin className="h-7 w-7 text-slate-300" aria-hidden="true" />
              <p>左側の入力欄に座標データを貼り付けるか、サンプルボタンをお試しください。</p>
              <button
                type="button"
                onClick={() => handleLoadSample(SAMPLE_PRESETS[0])}
                className="mt-1 inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                東京駅周辺サンプルを読み込む
              </button>
            </div>
          ) : (
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
                  <th className="px-3.5 py-2.5">#</th>
                  <th className="px-3.5 py-2.5">測点名</th>
                  <th className="px-3.5 py-2.5 text-right">X（北方向 / m）</th>
                  <th className="px-3.5 py-2.5 text-right">Y（東方向 / m）</th>
                  <th className="px-3.5 py-2.5 text-right">緯度（10進度）</th>
                  <th className="px-3.5 py-2.5 text-right">経度（10進度）</th>
                  <th className="px-3.5 py-2.5 text-right">緯度（度分秒）</th>
                  <th className="px-3.5 py-2.5 text-right">経度（度分秒）</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono-tabular">
                {visiblePoints.map((p) => {
                  const isSelected = selectedPointIndex === p.index;
                  return (
                    <tr
                      key={p.index}
                      onClick={() => setSelectedPointIndex(p.index)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-teal-50/90 text-teal-950"
                          : !p.inJapanBounds
                            ? "bg-amber-50/50 hover:bg-amber-50"
                            : "hover:bg-slate-50"
                      }`}
                    >
                      <td className="px-3.5 py-2.5 text-slate-400">{p.index}</td>
                      <td className="px-3.5 py-2.5 font-sans font-semibold text-slate-900">
                        {p.name}
                      </td>
                      <td className="px-3.5 py-2.5 text-right text-slate-800">
                        {p.x.toFixed(4)}
                      </td>
                      <td className="px-3.5 py-2.5 text-right text-slate-800">
                        {p.y.toFixed(4)}
                      </td>
                      <td className="px-3.5 py-2.5 text-right text-slate-800">
                        {p.lat.toFixed(8)}
                      </td>
                      <td className="px-3.5 py-2.5 text-right text-slate-800">
                        {p.lon.toFixed(8)}
                      </td>
                      <td className="px-3.5 py-2.5 text-right text-slate-600">
                        {p.latDms}
                      </td>
                      <td className="px-3.5 py-2.5 text-right text-slate-600">
                        {p.lonDms}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination for large batches */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-600">
            <span>
              全 {conversion.points.length.toLocaleString()} 件中{" "}
              {((safePage - 1) * PAGE_SIZE + 1).toLocaleString()}〜
              {Math.min(
                safePage * PAGE_SIZE,
                conversion.points.length
              ).toLocaleString()}{" "}
              件を表示
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setTablePage((p) => Math.max(1, p - 1))}
                className="rounded border border-slate-300 bg-white px-2.5 py-1 font-medium hover:bg-slate-50 disabled:opacity-40"
              >
                前へ
              </button>
              <span className="font-mono-tabular">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setTablePage((p) => Math.min(totalPages, p + 1))}
                className="rounded border border-slate-300 bg-white px-2.5 py-1 font-medium hover:bg-slate-50 disabled:opacity-40"
              >
                次へ
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Non-intrusive AdSense slot below results table */}
      <AdSlot slotId="coord-converter-bottom" />
    </div>
  );
}
