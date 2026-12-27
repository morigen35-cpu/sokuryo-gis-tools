import proj4 from "proj4";
import {
  JGD2011_GEO_PROJ4,
  getZoneByNumber,
  haversineDistanceKm,
} from "./jgd2011";

export type ConversionMode = "xy-to-latlon" | "latlon-to-xy";

export interface ColumnMapping {
  hasHeader: boolean;
  nameCol: number | null; // 0-indexed, null = auto-generate P1, P2, ...
  col1: number; // X (North) or Lat
  col2: number; // Y (East) or Lon
}

export interface ConvertedPoint {
  index: number;
  name: string;
  x: number; // 北方向 (Northing, m)
  y: number; // 東方向 (Easting, m)
  lat: number; // 緯度 (10進度)
  lon: number; // 経度 (10進度)
  latDms: string;
  lonDms: string;
  zone: number;
  epsg: number;
  inJapanBounds: boolean;
}

export interface RowError {
  rowNumber: number; // 1-indexed line in input
  raw: string;
  message: string;
}

export interface BatchConversionResult {
  points: ConvertedPoint[];
  errors: RowError[];
  outOfJapanCount: number;
  axisSwapSuspected: boolean;
  axisSwapReason: string | null;
}

/**
 * 全角数字・記号を半角に正規化する
 */
export function normalizeFullWidth(input: string): string {
  return input
    .replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/[－−―ー]/g, "-")
    .replace(/[＋]/g, "+")
    .replace(/[．]/g, ".")
    .replace(/[：]/g, ":")
    .replace(/[　]/g, " ")
    .trim();
}

/**
 * 平面直角座標（メートル）用の数値パーサ
 */
export function parseNumericValue(input: string): number | null {
  const normalized = normalizeFullWidth(input).replace(/,/g, "").replace(/m$/i, "").trim();
  if (!normalized) return null;
  if (!/^[+-]?(\d+(\.\d+)?|\.\d+)$/.test(normalized)) return null;
  const val = Number(normalized);
  return Number.isFinite(val) ? val : null;
}

/**
 * 10進度または度分秒（DMS）文字列を10進度へ変換する。
 * 対応例:
 *  - 35.681236
 *  - 35°40'52.45" / 35°40′52.45″ / N35°40'52.45"
 *  - 35度40分52.45秒
 *  - 35:40:52.45
 *  - 35 40 52.45
 */
export function parseAngle(input: string): number | null {
  const trimmed = normalizeFullWidth(input);
  if (!trimmed) return null;

  // Sign and hemisphere detection
  let sign = 1;
  let cleaned = trimmed;
  if (/^[SW南西]/i.test(cleaned) || /[SW南西]$/i.test(cleaned)) {
    sign = -1;
  }
  cleaned = cleaned.replace(/^[NSEW北南東西]+|[NSEW北南東西]+$/gi, "").trim();

  if (cleaned.startsWith("-")) {
    sign = -1;
    cleaned = cleaned.slice(1).trim();
  } else if (cleaned.startsWith("+")) {
    cleaned = cleaned.slice(1).trim();
  }

  // Plain decimal degrees
  if (/^(\d+(\.\d+)?|\.\d+)$/.test(cleaned)) {
    const num = Number(cleaned);
    return Number.isFinite(num) ? sign * num : null;
  }

  // DMS format with delimiters (°, 度, ', ′, 分, ", ″, 秒, :, -, spaces)
  const dmsRegex =
    /^(\d+(?:\.\d+)?)\s*(?:[°度:\-\s])\s*(\d+(?:\.\d+)?)(?:\s*(?:['′’分:\-\s])\s*(\d+(?:\.\d+)?)\s*(?:["″”秒])?)?\s*(?:['′’分])?$/;
  const match = cleaned.match(dmsRegex);
  if (!match) return null;

  const deg = Number(match[1]);
  const min = Number(match[2] ?? 0);
  const sec = Number(match[3] ?? 0);

  if (!Number.isFinite(deg) || !Number.isFinite(min) || !Number.isFinite(sec)) {
    return null;
  }
  if (min >= 60 || sec >= 60) return null;

  return sign * (deg + min / 60 + sec / 3600);
}

/**
 * 10進度を度分秒（DMS）表記へフォーマットする
 */
export function decimalToDms(decimal: number, fractionDigits = 4): string {
  const isNegative = decimal < 0;
  const absVal = Math.abs(decimal);
  let deg = Math.floor(absVal);
  const minFloat = (absVal - deg) * 60;
  let min = Math.floor(minFloat);
  const scale = 10 ** fractionDigits;
  let sec = Math.round((minFloat - min) * 60 * scale) / scale;

  if (sec >= 60) {
    sec = 0;
    min += 1;
  }
  if (min >= 60) {
    min = 0;
    deg += 1;
  }

  const minStr = String(min).padStart(2, "0");
  const secParts = sec.toFixed(fractionDigits).split(".");
  const secInt = secParts[0].padStart(2, "0");
  const secStr = fractionDigits > 0 ? `${secInt}.${secParts[1]}` : secInt;

  return `${isNegative ? "-" : ""}${deg}°${minStr}'${secStr}"`;
}

/**
 * 緯度経度が日本国内および周辺海域の妥当範囲内かチェックする
 */
export function isWithinJapanBounds(lat: number, lon: number): boolean {
  return lat >= 19.5 && lat <= 46.5 && lon >= 122.0 && lon <= 155.0;
}

/**
 * 平面直角座標 (X=北, Y=東) → 緯度経度 (JGD2011 / WGS84)
 * proj4 の投影座標系は [Easting, Northing] = [Y, X] の順で渡す。
 */
export function xyToLatLon(
  x: number,
  y: number,
  zoneNumber: number
): { lat: number; lon: number } {
  const zone = getZoneByNumber(zoneNumber);
  const [lon, lat] = proj4(zone.proj4, JGD2011_GEO_PROJ4, [y, x]);
  return { lat, lon };
}

/**
 * 緯度経度 (JGD2011 / WGS84) → 平面直角座標 (X=北, Y=東)
 * proj4 から返却される [Easting, Northing] を [X=Northing, Y=Easting] へ変換する。
 */
export function latLonToXy(
  lat: number,
  lon: number,
  zoneNumber: number
): { x: number; y: number } {
  const zone = getZoneByNumber(zoneNumber);
  const [easting, northing] = proj4(JGD2011_GEO_PROJ4, zone.proj4, [lon, lat]);
  return { x: northing, y: easting };
}

/**
 * パース済みの行配列を一括変換し、X/Y（または緯度・経度）の取り違えを自動判定する
 */
export function convertBatchRows(
  rows: string[][],
  mode: ConversionMode,
  zoneNumber: number,
  mapping: ColumnMapping
): BatchConversionResult {
  const zone = getZoneByNumber(zoneNumber);
  const points: ConvertedPoint[] = [];
  const errors: RowError[] = [];

  const startIndex = mapping.hasHeader ? 1 : 0;
  let pointCounter = 0;

  // For swap detection heuristics
  let swappedInJapanBetterCount = 0;
  let latLonReverseOrderCount = 0;
  let outOfJapanCount = 0;
  let farFromOriginCount = 0;

  for (let i = startIndex; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.every((cell) => cell.trim() === "")) {
      continue;
    }

    const rowNumber = i + 1;
    const rawCol1 = row[mapping.col1] ?? "";
    const rawCol2 = row[mapping.col2] ?? "";
    const rawName =
      mapping.nameCol !== null && row[mapping.nameCol] !== undefined
        ? row[mapping.nameCol].trim()
        : "";

    if (mode === "xy-to-latlon") {
      const x = parseNumericValue(rawCol1);
      const y = parseNumericValue(rawCol2);

      if (x === null || y === null) {
        errors.push({
          rowNumber,
          raw: row.join(", "),
          message: `XまたはYの数値が解釈できません（X="${rawCol1}", Y="${rawCol2}"）`,
        });
        continue;
      }

      const { lat, lon } = xyToLatLon(x, y, zoneNumber);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        errors.push({
          rowNumber,
          raw: row.join(", "),
          message: "座標変換結果が不正な数値になりました",
        });
        continue;
      }

      pointCounter += 1;
      const inJapan = isWithinJapanBounds(lat, lon);
      if (!inJapan) outOfJapanCount += 1;

      const distNormal = haversineDistanceKm(lat, lon, zone.lat0, zone.lon0);
      if (distNormal > 350) farFromOriginCount += 1;

      // Test swapped [y, x] as X=y, Y=x
      const swapped = xyToLatLon(y, x, zoneNumber);
      const swappedInJapan = isWithinJapanBounds(swapped.lat, swapped.lon);
      const distSwapped = haversineDistanceKm(
        swapped.lat,
        swapped.lon,
        zone.lat0,
        zone.lon0
      );

      if (
        (!inJapan && swappedInJapan) ||
        (distNormal > 300 && swappedInJapan && distSwapped < distNormal * 0.6)
      ) {
        swappedInJapanBetterCount += 1;
      }

      points.push({
        index: pointCounter,
        name: rawName || `P${pointCounter}`,
        x,
        y,
        lat,
        lon,
        latDms: decimalToDms(lat, 4),
        lonDms: decimalToDms(lon, 4),
        zone: zone.zone,
        epsg: zone.epsg,
        inJapanBounds: inJapan,
      });
    } else {
      const lat = parseAngle(rawCol1);
      const lon = parseAngle(rawCol2);

      if (lat === null || lon === null) {
        errors.push({
          rowNumber,
          raw: row.join(", "),
          message: `緯度または経度が解釈できません（緯度="${rawCol1}", 経度="${rawCol2}"）`,
        });
        continue;
      }

      // Check if user accidentally put [Lon, Lat] instead of [Lat, Lon]
      if (lat >= 120 && lat <= 156 && lon >= 19 && lon <= 47) {
        latLonReverseOrderCount += 1;
      }

      if (Math.abs(lat) > 90 || Math.abs(lon) > 180) {
        // Still record reverse order if it looks like Lon/Lat, then report error
        errors.push({
          rowNumber,
          raw: row.join(", "),
          message:
            lat >= 120 && lat <= 156 && lon >= 19 && lon <= 47
              ? `緯度と経度が逆になっている可能性があります（1列目=${rawCol1}, 2列目=${rawCol2}）`
              : `緯度（-90〜90）または経度（-180〜180）の範囲外です（緯度=${rawCol1}, 経度=${rawCol2}）`,
        });
        continue;
      }

      const { x, y } = latLonToXy(lat, lon, zoneNumber);
      pointCounter += 1;
      const inJapan = isWithinJapanBounds(lat, lon);
      if (!inJapan) outOfJapanCount += 1;

      points.push({
        index: pointCounter,
        name: rawName || `P${pointCounter}`,
        x,
        y,
        lat,
        lon,
        latDms: decimalToDms(lat, 4),
        lonDms: decimalToDms(lon, 4),
        zone: zone.zone,
        epsg: zone.epsg,
        inJapanBounds: inJapan,
      });
    }
  }

  let axisSwapSuspected = false;
  let axisSwapReason: string | null = null;

  if (mode === "xy-to-latlon") {
    if (swappedInJapanBetterCount > 0) {
      axisSwapSuspected = true;
      axisSwapReason =
        "X（北方向）とY（東方向）が逆になっている可能性が高いです。入れ替えると日本国内（選択中の座標系付近）に収まります。";
    } else if (outOfJapanCount > 0) {
      axisSwapSuspected = true;
      axisSwapReason = `変換後の座標のうち ${outOfJapanCount} 点が日本国内の標準範囲外です。X/Yの列順または選択中の座標系（${zone.name}）をご確認ください。`;
    } else if (points.length > 0 && farFromOriginCount === points.length) {
      axisSwapSuspected = true;
      axisSwapReason = `すべての測点が選択中の座標系（${zone.name}）の原点から350km以上離れています。X/Yの入れ替え、または座標系の選択違いをご確認ください。`;
    }
  } else if (latLonReverseOrderCount > 0) {
    axisSwapSuspected = true;
    axisSwapReason =
      "緯度（約20°〜46°）と経度（約122°〜154°）が逆順（GIS標準の「経度, 緯度」順）になっている可能性が高いです。";
  }

  return {
    points,
    errors,
    outOfJapanCount,
    axisSwapSuspected,
    axisSwapReason,
  };
}
