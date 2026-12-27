import { parseNumericValue } from "./converter";

export interface SlopeSegmentInput {
  fromName: string;
  toName: string;
  x1: number; // 始点 X (北/m)
  y1: number; // 始点 Y (東/m)
  z1: number | null; // 始点 標高 H (m)
  x2: number; // 終点 X (北/m)
  y2: number; // 終点 Y (東/m)
  z2: number | null; // 終点 標高 H (m)
}

export interface SlopeSegmentResult {
  index: number;
  fromName: string;
  toName: string;
  dx: number; // 北方向差 (m)
  dy: number; // 東方向差 (m)
  dz: number | null; // 高低差 (m)
  horizontalDist: number; // 水平距離 (m)
  slopeDist: number | null; // 斜距離 (m)
  azimuthDeg: number; // 方向角 (10進度, 北=0° 時計回り 0〜360°)
  azimuthDms: string; // 方向角 (度分秒)
  gradePercent: number | null; // 勾配 (%)
  gradePermille: number | null; // 勾配 (‰)
  slopeRatio: string | null; // 法勾配 (1:n)
  elevationAngleDeg: number | null; // 仰俯角 (度)
}

function formatAzimuthDms(deg: number): string {
  const norm = ((deg % 360) + 360) % 360;
  let d = Math.floor(norm);
  const mFloat = (norm - d) * 60;
  let m = Math.floor(mFloat);
  let s = Math.round((mFloat - m) * 60 * 10) / 10;
  if (s >= 60) {
    s = 0;
    m += 1;
  }
  if (m >= 60) {
    m = 0;
    d = (d + 1) % 360;
  }
  const mStr = String(m).padStart(2, "0");
  const sParts = s.toFixed(1).split(".");
  const sStr = `${sParts[0].padStart(2, "0")}.${sParts[1]}`;
  return `${d}°${mStr}'${sStr}"`;
}

/**
 * 測量座標（X=北, Y=東, 任意で標高H）の2点間から
 * 水平距離・斜距離・方向角（北を0°として時計回り）・勾配（% / ‰ / 法勾配 1:n）を算出する。
 */
export function calculateSlopeSegment(
  input: SlopeSegmentInput,
  index = 1
): SlopeSegmentResult {
  const dx = input.x2 - input.x1;
  const dy = input.y2 - input.y1;
  const horizontalDist = Math.hypot(dx, dy);

  // 日本の測量方向角: 北(+X)を0°とし東(+Y)方向へ時計回り
  // atan2(dy, dx) がちょうど北=0, 東=90°, 南=180°, 西=270° になる
  const rawAzimuthRad = Math.atan2(dy, dx);
  const azimuthDeg = (((rawAzimuthRad * 180) / Math.PI) + 360) % 360;
  const azimuthDms = formatAzimuthDms(azimuthDeg);

  let dz: number | null = null;
  let slopeDist: number | null = null;
  let gradePercent: number | null = null;
  let gradePermille: number | null = null;
  let slopeRatio: string | null = null;
  let elevationAngleDeg: number | null = null;

  if (input.z1 !== null && input.z2 !== null) {
    dz = input.z2 - input.z1;
    slopeDist = Math.hypot(horizontalDist, dz);

    if (horizontalDist > 1e-12) {
      const ratio = dz / horizontalDist;
      gradePercent = ratio * 100;
      gradePermille = ratio * 1000;
      elevationAngleDeg = (Math.atan2(dz, horizontalDist) * 180) / Math.PI;

      if (Math.abs(dz) > 1e-12) {
        const n = horizontalDist / Math.abs(dz);
        slopeRatio = `1:${n.toFixed(2)}`;
      } else {
        slopeRatio = "水平 (0%)";
      }
    } else {
      slopeRatio = Math.abs(dz) > 1e-12 ? "鉛直 (∞)" : "同一地点";
    }
  }

  return {
    index,
    fromName: input.fromName,
    toName: input.toName,
    dx,
    dy,
    dz,
    horizontalDist,
    slopeDist,
    azimuthDeg,
    azimuthDms,
    gradePercent,
    gradePermille,
    slopeRatio,
    elevationAngleDeg,
  };
}

export interface BatchSlopeResult {
  segments: SlopeSegmentResult[];
  totalHorizontalDist: number;
  totalSlopeDist: number | null;
  errors: { rowNumber: number; message: string }[];
}

/**
 * 連続測点リスト（測点名, X, Y[, H]）から隣接区間ごとの距離・方向角・勾配を一括計算する。
 */
export function calculatePolylineSlopes(rawText: string): BatchSlopeResult {
  const lines = rawText
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const parsedPoints: { name: string; x: number; y: number; z: number | null }[] = [];
  const errors: { rowNumber: number; message: string }[] = [];

  lines.forEach((line, idx) => {
    const cells = line.includes("\t")
      ? line.split("\t").map((c) => c.trim())
      : line.includes(",")
        ? line.split(",").map((c) => c.trim())
        : line.split(/[\s\u3000]+/).map((c) => c.trim());

    // Skip obvious header row on line 0
    if (idx === 0) {
      const numericCount = cells.filter((c) => parseNumericValue(c) !== null).length;
      if (numericCount < 2) return;
    }

    // Format either: [name, x, y, z?] or [x, y, z?]
    let name = `P${parsedPoints.length + 1}`;
    let x: number | null = null;
    let y: number | null = null;
    let z: number | null = null;

    if (cells.length >= 3 && parseNumericValue(cells[0]) === null) {
      name = cells[0] || name;
      x = parseNumericValue(cells[1]);
      y = parseNumericValue(cells[2]);
      z = cells[3] !== undefined && cells[3] !== "" ? parseNumericValue(cells[3]) : null;
    } else if (cells.length >= 4) {
      // Could be numeric point name + x + y + z
      name = cells[0] || name;
      x = parseNumericValue(cells[1]);
      y = parseNumericValue(cells[2]);
      z = parseNumericValue(cells[3]);
    } else if (cells.length === 3) {
      // Heuristic: if col 0 is small integer and col 1/2 are larger coords, treat as Name,X,Y; otherwise X,Y,H
      const v0 = parseNumericValue(cells[0]);
      const v1 = parseNumericValue(cells[1]);
      const v2 = parseNumericValue(cells[2]);
      if (v0 !== null && v1 !== null && v2 !== null) {
        x = v0;
        y = v1;
        z = v2;
      }
    } else if (cells.length === 2) {
      x = parseNumericValue(cells[0]);
      y = parseNumericValue(cells[1]);
    }

    if (x === null || y === null) {
      errors.push({
        rowNumber: idx + 1,
        message: `座標（X, Y）を数値として読み取れませんでした: "${line}"`,
      });
      return;
    }

    parsedPoints.push({ name, x, y, z });
  });

  const segments: SlopeSegmentResult[] = [];
  let totalHorizontalDist = 0;
  let totalSlopeDist = 0;
  let allHaveSlopeDist = parsedPoints.length >= 2;

  for (let i = 0; i < parsedPoints.length - 1; i++) {
    const a = parsedPoints[i];
    const b = parsedPoints[i + 1];
    const seg = calculateSlopeSegment(
      {
        fromName: a.name,
        toName: b.name,
        x1: a.x,
        y1: a.y,
        z1: a.z,
        x2: b.x,
        y2: b.y,
        z2: b.z,
      },
      i + 1
    );
    segments.push(seg);
    totalHorizontalDist += seg.horizontalDist;
    if (seg.slopeDist !== null) {
      totalSlopeDist += seg.slopeDist;
    } else {
      allHaveSlopeDist = false;
    }
  }

  return {
    segments,
    totalHorizontalDist,
    totalSlopeDist: allHaveSlopeDist && segments.length > 0 ? totalSlopeDist : null,
    errors,
  };
}
