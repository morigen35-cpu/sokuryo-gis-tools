import { describe, expect, it } from "vitest";
import { calculatePolylineSlopes, calculateSlopeSegment } from "./slope";
import { convertSimaPoints, exportToSima, parseSimaText } from "./sima";

describe("勾配・法面・距離方向角計算エンジン", () => {
  it("北(0°), 東(90°), 南(180°), 西(270°) の方向角と水平距離を正確に算出する", () => {
    const north = calculateSlopeSegment({
      fromName: "A",
      toName: "B",
      x1: 0,
      y1: 0,
      z1: 10,
      x2: 100,
      y2: 0,
      z2: 15,
    });
    expect(north.horizontalDist).toBeCloseTo(100, 6);
    expect(north.azimuthDeg).toBeCloseTo(0, 6);
    expect(north.gradePercent).toBeCloseTo(5.0, 6);
    expect(north.gradePermille).toBeCloseTo(50.0, 6);
    expect(north.slopeRatio).toBe("1:20.00");
    expect(north.slopeDist).toBeCloseTo(Math.hypot(100, 5), 6);

    const east = calculateSlopeSegment({
      fromName: "A",
      toName: "C",
      x1: 0,
      y1: 0,
      z1: null,
      x2: 0,
      y2: 50,
      z2: null,
    });
    expect(east.azimuthDeg).toBeCloseTo(90, 6);
    expect(east.horizontalDist).toBeCloseTo(50, 6);
    expect(east.gradePercent).toBeNull();

    const south = calculateSlopeSegment({
      fromName: "A",
      toName: "D",
      x1: 10,
      y1: 0,
      z1: null,
      x2: 0,
      y2: 0,
      z2: null,
    });
    expect(south.azimuthDeg).toBeCloseTo(180, 6);

    const west = calculateSlopeSegment({
      fromName: "A",
      toName: "E",
      x1: 0,
      y1: 20,
      z1: null,
      x2: 0,
      y2: 0,
      z2: null,
    });
    expect(west.azimuthDeg).toBeCloseTo(270, 6);
  });

  it("連続測点の一括テキスト入力から区間距離・勾配・合計延長を算出できる", () => {
    const sample = `測点名,X,Y,標高
No.0,0,0,10.000
No.1,100,0,12.000
No.2,100,100,10.000`;

    const res = calculatePolylineSlopes(sample);
    expect(res.errors).toHaveLength(0);
    expect(res.segments).toHaveLength(2);
    expect(res.totalHorizontalDist).toBeCloseTo(200, 6);
    expect(res.segments[0].gradePercent).toBeCloseTo(2.0, 6);
    expect(res.segments[1].gradePercent).toBeCloseTo(-2.0, 6);
    expect(res.segments[1].azimuthDeg).toBeCloseTo(90, 6);
  });
});

describe("SIMA (.sim) パーサ・エクスポータ", () => {
  it("SIMA形式の A01 座標レコードと D00/B01 画地データを正しく解析・変換できる", () => {
    const simaSample = `G00,01,テスト測量,
Z00,座標データ,
A00,
A01,1,T1,-35220.450,-6120.300,12.345,
A01,2,T2,-35220.450,-5920.300,12.500,
A01,3,T3,-35420.450,-5920.300,12.100,
A01,4,T4,-35420.450,-6120.300,12.000,
A99,
D00,1,画地1,1,
B01,1,T1,
B01,2,T2,
B01,3,T3,
B01,4,T4,
D99,
END,`;

    const parsed = parseSimaText(simaSample);
    expect(parsed.projectName).toBe("テスト測量");
    expect(parsed.points).toHaveLength(4);
    expect(parsed.points[0].z).toBeCloseTo(12.345, 6);
    expect(parsed.parcels).toHaveLength(1);
    expect(parsed.parcels[0].pointRefs).toEqual(["1", "2", "3", "4"]);

    const converted = convertSimaPoints(parsed.points, 9);
    expect(converted).toHaveLength(4);
    expect(converted[0].inJapanBounds).toBe(true);
    expect(converted[0].epsg).toBe(6677);

    const exported = exportToSima(parsed.points, {
      projectName: "ROUNDTRIP",
      includeParcel: true,
    });
    expect(exported).toContain("G00,01,ROUNDTRIP,");
    expect(exported).toContain("A01,1,T1,-35220.4500,-6120.3000,12.3450,");
    expect(exported).toContain("D00,1,画地1,1,");
    expect(exported).toContain("END,");
  });
});
