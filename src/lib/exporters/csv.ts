import type { ConvertedPoint } from "../crs/converter";

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

const HEADERS = [
  "測点名",
  "座標系",
  "EPSG",
  "X(北/m)",
  "Y(東/m)",
  "緯度(10進度)",
  "経度(10進度)",
  "緯度(度分秒)",
  "経度(度分秒)",
] as const;

function pointToRow(p: ConvertedPoint): string[] {
  return [
    p.name,
    `第${p.zone}系`,
    `EPSG:${p.epsg}`,
    p.x.toFixed(4),
    p.y.toFixed(4),
    p.lat.toFixed(8),
    p.lon.toFixed(8),
    p.latDms,
    p.lonDms,
  ];
}

/**
 * Excelで文字化けせずに開ける UTF-8 BOM付き CSV を生成する
 */
export function exportToCsv(points: readonly ConvertedPoint[]): string {
  const headerLine = HEADERS.map(escapeCsvCell).join(",");
  const bodyLines = points.map((p) => pointToRow(p).map(escapeCsvCell).join(","));
  return `\uFEFF${[headerLine, ...bodyLines].join("\r\n")}\r\n`;
}

/**
 * Excelへ直接貼り付け可能なタブ区切りテキスト（TSV）を生成する
 */
export function exportToTsv(points: readonly ConvertedPoint[]): string {
  const headerLine = HEADERS.join("\t");
  const bodyLines = points.map((p) =>
    pointToRow(p)
      .map((cell) => cell.replace(/[\t\r\n]/g, " "))
      .join("\t")
  );
  return [headerLine, ...bodyLines].join("\n");
}
