export interface PlanarPoint {
  x: number; // 北方向 (m)
  y: number; // 東方向 (m)
}

export interface PolygonEdge {
  fromIndex: number; // 1-based
  toIndex: number; // 1-based
  lengthM: number;
}

export interface AreaCalculationResult {
  pointCount: number;
  doubleArea: number; // 倍面積 |2A| (㎡)
  areaSqm: number; // 面積 (㎡)
  areaHa: number; // ヘクタール (ha)
  areaTsubo: number; // 坪 (1坪 = 400/121 ㎡)
  perimeterM: number; // 外周長 (m)
  edges: PolygonEdge[];
  isClosedInput: boolean;
}

const CLOSING_EPSILON = 1e-9;

/**
 * 倍横距法（座標法 / ガウス面積公式）による多角形の面積・外周長計算。
 *
 * 2A = |Σ_{i=0}^{n-1} X_i * (Y_{i+1} - Y_{i-1})|
 * A  = 2A / 2
 *
 * 入力の終点が始点と同一座標の場合は重複頂点を自動的に除外して計算する。
 */
export function calculateCoordinateArea(
  points: readonly PlanarPoint[]
): AreaCalculationResult | null {
  if (points.length < 3) return null;

  const first = points[0];
  const last = points[points.length - 1];
  const isClosedInput =
    points.length >= 4 &&
    Math.abs(first.x - last.x) < CLOSING_EPSILON &&
    Math.abs(first.y - last.y) < CLOSING_EPSILON;

  const vertices = isClosedInput ? points.slice(0, -1) : [...points];
  const n = vertices.length;
  if (n < 3) return null;

  let signedDoubleArea = 0;
  let perimeterM = 0;
  const edges: PolygonEdge[] = [];

  for (let i = 0; i < n; i++) {
    const prev = vertices[(i - 1 + n) % n];
    const curr = vertices[i];
    const next = vertices[(i + 1) % n];

    // 座標法（倍横距法と数学的に同値）
    signedDoubleArea += curr.x * (next.y - prev.y);

    const dx = next.x - curr.x;
    const dy = next.y - curr.y;
    const lengthM = Math.hypot(dx, dy);
    perimeterM += lengthM;

    edges.push({
      fromIndex: i + 1,
      toIndex: ((i + 1) % n) + 1,
      lengthM,
    });
  }

  const doubleArea = Math.abs(signedDoubleArea);
  const areaSqm = doubleArea / 2;
  const areaHa = areaSqm / 10000;
  // 計量法に基づく定義: 1坪 = 400 / 121 ㎡
  const areaTsubo = (areaSqm * 121) / 400;

  return {
    pointCount: n,
    doubleArea,
    areaSqm,
    areaHa,
    areaTsubo,
    perimeterM,
    edges,
    isClosedInput,
  };
}
