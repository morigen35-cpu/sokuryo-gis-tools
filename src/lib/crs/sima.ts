import { xyToLatLon, decimalToDms, isWithinJapanBounds, type ConvertedPoint } from "./converter";
import { getZoneByNumber } from "./jgd2011";

export interface SimaPoint {
  number: string;
  name: string;
  x: number; // 北方向 (m)
  y: number; // 東方向 (m)
  z: number | null; // 標高 (m)
}

export interface SimaParcel {
  number: string;
  name: string;
  pointRefs: string[]; // 構成点番号または点名
}

export interface SimaParseResult {
  projectName: string | null;
  points: SimaPoint[];
  parcels: SimaParcel[];
  warnings: string[];
}

/**
 * 日本の測量CAD標準フォーマット SIMA (.sim) をパースする。
 *
 * 主なレコード形式:
 * - G00,01,<業務名>,
 * - A01,<点番号>,<点名>,<X座標(北)>,<Y座標(東)>[,<Z標高>],
 * - D00,<画地番号>,<画地名>,...
 * - B01,<点番号>,<点名>, (画地構成点)
 * - D99 (画地終了)
 */
export function parseSimaText(text: string): SimaParseResult {
  const lines = text
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  let projectName: string | null = null;
  const points: SimaPoint[] = [];
  const parcels: SimaParcel[] = [];
  const warnings: string[] = [];

  let currentParcel: SimaParcel | null = null;

  lines.forEach((line, idx) => {
    const cols = line.split(",").map((c) => c.trim());
    const recType = (cols[0] ?? "").toUpperCase();

    if (recType === "G00") {
      if (cols[2]) projectName = cols[2];
      return;
    }

    if (recType === "A01") {
      const number = cols[1] ?? String(points.length + 1);
      const name = cols[2] || number;
      const x = Number(cols[3]);
      const y = Number(cols[4]);
      const rawZ = cols[5];
      const z = rawZ !== undefined && rawZ !== "" && Number.isFinite(Number(rawZ)) ? Number(rawZ) : null;

      if (!Number.isFinite(x) || !Number.isFinite(y)) {
        warnings.push(`${idx + 1}行目 (A01): X/Y座標を数値として読み取れませんでした`);
        return;
      }

      points.push({ number, name, x, y, z });
      return;
    }

    if (recType === "D00") {
      currentParcel = {
        number: cols[1] || String(parcels.length + 1),
        name: cols[2] || `画地${parcels.length + 1}`,
        pointRefs: [],
      };
      return;
    }

    if (recType === "B01" && currentParcel) {
      const ref = cols[1] || cols[2];
      if (ref) currentParcel.pointRefs.push(ref);
      return;
    }

    if (recType === "D99" && currentParcel) {
      if (currentParcel.pointRefs.length > 0) {
        parcels.push(currentParcel);
      }
      currentParcel = null;
    }
  });

  if (currentParcel && (currentParcel as SimaParcel).pointRefs.length > 0) {
    parcels.push(currentParcel);
  }

  return { projectName, points, parcels, warnings };
}

/**
 * パース済み SIMA 座標群を指定した JGD2011 系で緯度経度変換する
 */
export function convertSimaPoints(
  simaPoints: readonly SimaPoint[],
  zoneNumber: number
): ConvertedPoint[] {
  const zone = getZoneByNumber(zoneNumber);
  return simaPoints.map((pt, idx) => {
    const { lat, lon } = xyToLatLon(pt.x, pt.y, zoneNumber);
    return {
      index: idx + 1,
      name: pt.name || pt.number || `P${idx + 1}`,
      x: pt.x,
      y: pt.y,
      lat,
      lon,
      latDms: decimalToDms(lat, 4),
      lonDms: decimalToDms(lon, 4),
      zone: zone.zone,
      epsg: zone.epsg,
      inJapanBounds: isWithinJapanBounds(lat, lon),
    };
  });
}

/**
 * 座標一覧（ConvertedPoint / SimaPoint）から SIMA (.sim) 形式テキストを生成する
 */
export function exportToSima(
  points: readonly { name: string; x: number; y: number; z?: number | null }[],
  options: { projectName?: string; includeParcel?: boolean } = {}
): string {
  const { projectName = "SOKURYO_EXPORT", includeParcel = false } = options;
  const lines: string[] = [
    `G00,01,${projectName},`,
    "Z00,座標データ,",
    "A00,",
  ];

  points.forEach((pt, idx) => {
    const no = idx + 1;
    const safeName = (pt.name || `P${no}`).replace(/,/g, "_");
    const zPart = pt.z !== undefined && pt.z !== null ? pt.z.toFixed(4) : "";
    lines.push(`A01,${no},${safeName},${pt.x.toFixed(4)},${pt.y.toFixed(4)},${zPart},`);
  });

  lines.push("A99,");

  if (includeParcel && points.length >= 3) {
    lines.push("Z00,画地データ,");
    lines.push("D00,1,画地1,1,");
    points.forEach((pt, idx) => {
      const no = idx + 1;
      const safeName = (pt.name || `P${no}`).replace(/,/g, "_");
      lines.push(`B01,${no},${safeName},`);
    });
    lines.push("D99,");
  }

  lines.push("END,");
  return `${lines.join("\r\n")}\r\n`;
}
