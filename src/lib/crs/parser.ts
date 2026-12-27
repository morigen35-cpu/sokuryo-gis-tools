import Papa from "papaparse";
import { parseAngle, parseNumericValue, type ConversionMode } from "./converter";

export type DetectedEncoding = "UTF-8" | "Shift-JIS";

export interface ParsedTable {
  rows: string[][];
  delimiter: string;
  delimiterLabel: string;
  detectedHeader: boolean;
  columnCount: number;
}

/**
 * バイナリ配列から UTF-8（BOM対応）または Shift-JIS を自動判別してデコードする
 */
export function decodeFileBytes(bytes: Uint8Array): {
  text: string;
  encoding: DetectedEncoding;
} {
  // Check UTF-8 BOM (EF BB BF)
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    const decoder = new TextDecoder("utf-8");
    return { text: decoder.decode(bytes.subarray(3)), encoding: "UTF-8" };
  }

  // Try strict UTF-8 decoding first
  try {
    const utf8Decoder = new TextDecoder("utf-8", { fatal: true });
    const text = utf8Decoder.decode(bytes);
    return { text, encoding: "UTF-8" };
  } catch {
    // Fall back to Shift-JIS (standard for Japanese Excel/surveying CSV files)
    const sjisDecoder = new TextDecoder("shift_jis");
    return { text: sjisDecoder.decode(bytes), encoding: "Shift-JIS" };
  }
}

/**
 * テキストの区切り文字（タブ・カンマ・スペース）を自動判別して2次元配列にパースする
 */
export function parseRawCoordinateText(
  rawText: string,
  mode: ConversionMode
): ParsedTable {
  const cleanedText = rawText.replace(/^\uFEFF/, "").trim();
  if (!cleanedText) {
    return {
      rows: [],
      delimiter: ",",
      delimiterLabel: "カンマ区切り (CSV)",
      detectedHeader: false,
      columnCount: 0,
    };
  }

  const lines = cleanedText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const sampleLines = lines.slice(0, 5);
  const tabScore = sampleLines.reduce(
    (sum, line) => sum + (line.match(/\t/g)?.length ?? 0),
    0
  );
  const commaScore = sampleLines.reduce(
    (sum, line) => sum + (line.match(/,/g)?.length ?? 0),
    0
  );

  let rows: string[][] = [];
  let delimiter = ",";
  let delimiterLabel = "カンマ区切り (CSV)";

  if (tabScore > 0 && tabScore >= commaScore) {
    delimiter = "\t";
    delimiterLabel = "タブ区切り (TSV / Excelコピペ)";
    const parsed = Papa.parse<string[]>(cleanedText, {
      delimiter: "\t",
      skipEmptyLines: "greedy",
    });
    rows = parsed.data.map((r) => r.map((c) => (c ?? "").trim()));
  } else if (commaScore > 0) {
    delimiter = ",";
    delimiterLabel = "カンマ区切り (CSV)";
    const parsed = Papa.parse<string[]>(cleanedText, {
      delimiter: ",",
      skipEmptyLines: "greedy",
    });
    rows = parsed.data.map((r) => r.map((c) => (c ?? "").trim()));
  } else {
    delimiter = " ";
    delimiterLabel = "スペース区切り";
    rows = lines.map((line) => line.split(/[\s\u3000]+/).map((c) => c.trim()));
  }

  const columnCount = rows.reduce((max, row) => Math.max(max, row.length), 0);
  const detectedHeader = detectHeaderRow(rows, mode);

  return {
    rows,
    delimiter,
    delimiterLabel,
    detectedHeader,
    columnCount,
  };
}

function detectHeaderRow(rows: string[][], mode: ConversionMode): boolean {
  if (rows.length < 2) return false;
  const firstRow = rows[0];
  const secondRow = rows[1];

  const parser = mode === "xy-to-latlon" ? parseNumericValue : parseAngle;
  const numericCountFirst = firstRow.filter((cell) => parser(cell) !== null).length;
  const numericCountSecond = secondRow.filter((cell) => parser(cell) !== null).length;

  // Row 0 has fewer than 2 numeric values while row 1 has >= 2
  if (numericCountFirst < 2 && numericCountSecond >= 2) {
    return true;
  }

  return false;
}

/**
 * パースされたテーブルから推奨の列マッピング（測点名・第1座標・第2座標）を自動推定する
 */
export function inferDefaultColumnMapping(
  rows: string[][],
  hasHeader: boolean,
  mode: ConversionMode
): { nameCol: number | null; col1: number; col2: number } {
  const sampleRow = rows[hasHeader ? 1 : 0] ?? rows[0];
  if (!sampleRow || sampleRow.length < 2) {
    return { nameCol: null, col1: 0, col2: 1 };
  }

  // If header exists, check header labels first
  if (hasHeader && rows[0]) {
    const headers = rows[0].map((h) => h.toLowerCase().trim());
    const nameIdx = headers.findIndex((h) =>
      /^(name|id|no|pt|point|測点|点名|番号|名称)/.test(h)
    );

    if (mode === "xy-to-latlon") {
      const xIdx = headers.findIndex((h) => /^x($|[^a-z])|北|northing/.test(h));
      const yIdx = headers.findIndex((h) => /^y($|[^a-z])|東|easting/.test(h));
      if (xIdx !== -1 && yIdx !== -1 && xIdx !== yIdx) {
        return {
          nameCol: nameIdx !== -1 && nameIdx !== xIdx && nameIdx !== yIdx ? nameIdx : null,
          col1: xIdx,
          col2: yIdx,
        };
      }
    } else {
      const latIdx = headers.findIndex((h) => /lat|緯度|^b$/.test(h));
      const lonIdx = headers.findIndex((h) => /lon|lng|経度|^l$/.test(h));
      if (latIdx !== -1 && lonIdx !== -1 && latIdx !== lonIdx) {
        return {
          nameCol: nameIdx !== -1 && nameIdx !== latIdx && nameIdx !== lonIdx ? nameIdx : null,
          col1: latIdx,
          col2: lonIdx,
        };
      }
    }
  }

  // Fallback by inspecting data types in the first data row
  const parser = mode === "xy-to-latlon" ? parseNumericValue : parseAngle;
  const numericIndices: number[] = [];
  for (let i = 0; i < sampleRow.length; i++) {
    if (parser(sampleRow[i]) !== null) {
      numericIndices.push(i);
    }
  }

  if (sampleRow.length >= 3 && numericIndices.length >= 2) {
    // If column 0 is non-numeric or there are 3+ columns with col 0 looking like point label
    if (parser(sampleRow[0]) === null) {
      return {
        nameCol: 0,
        col1: numericIndices[0],
        col2: numericIndices[1],
      };
    }
    // Common surveying format: PointNo, X, Y (even if PointNo is numeric like "1", "2", "101")
    if (sampleRow.length >= 3 && numericIndices.length >= 3) {
      return { nameCol: 0, col1: 1, col2: 2 };
    }
  }

  if (numericIndices.length >= 2) {
    return { nameCol: null, col1: numericIndices[0], col2: numericIndices[1] };
  }

  return { nameCol: sampleRow.length >= 3 ? 0 : null, col1: sampleRow.length >= 3 ? 1 : 0, col2: sampleRow.length >= 3 ? 2 : 1 };
}
