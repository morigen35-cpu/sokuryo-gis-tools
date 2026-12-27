import { describe, expect, it } from "vitest";
import {
  JGD2011_ZONES,
  estimateZoneFromLatLon,
  getZoneByNumber,
} from "./jgd2011";
import {
  convertBatchRows,
  decimalToDms,
  latLonToXy,
  parseAngle,
  xyToLatLon,
} from "./converter";
import { calculateCoordinateArea } from "./area";
import { decodeFileBytes, parseRawCoordinateText } from "./parser";
import { exportToCsv, exportToTsv } from "../exporters/csv";
import { exportToGeoJson } from "../exporters/geojson";
import { exportToKml } from "../exporters/kml";

describe("JGD2011 平面直角座標系 変換エンジン", () => {
  it("全19系の原点緯度経度 (lat_0, lon_0) が X=0.000m, Y=0.000m（許容誤差 1e-6m 未満）に変換される", () => {
    expect(JGD2011_ZONES).toHaveLength(19);

    for (const z of JGD2011_ZONES) {
      const xy = latLonToXy(z.lat0, z.lon0, z.zone);
      expect(Math.abs(xy.x)).toBeLessThan(1e-6);
      expect(Math.abs(xy.y)).toBeLessThan(1e-6);

      const ll = xyToLatLon(0, 0, z.zone);
      expect(Math.abs(ll.lat - z.lat0)).toBeLessThan(1e-9);
      expect(Math.abs(ll.lon - z.lon0)).toBeLessThan(1e-9);
    }
  });

  it("軸方向テスト: 第12系（札幌付近）で北へ動かすと X > 0、東へ動かすと Y > 0 になる", () => {
    const zone12 = getZoneByNumber(12);

    // 北へ +0.01度
    const north = latLonToXy(zone12.lat0 + 0.01, zone12.lon0, 12);
    expect(north.x).toBeGreaterThan(1000); // 約1,111m
    expect(Math.abs(north.y)).toBeLessThan(1e-3);

    // 東へ +0.01度
    const east = latLonToXy(zone12.lat0, zone12.lon0 + 0.01, 12);
    expect(east.y).toBeGreaterThan(700); // cos(44°) * 111km * 0.01 ≈ 800m
    expect(Math.abs(east.x)).toBeLessThan(10);

    // 逆変換でも軸方向が一致すること
    const northLl = xyToLatLon(1000, 0, 12);
    expect(northLl.lat).toBeGreaterThan(zone12.lat0);
    expect(Math.abs(northLl.lon - zone12.lon0)).toBeLessThan(1e-7);

    const eastLl = xyToLatLon(0, 1000, 12);
    expect(eastLl.lon).toBeGreaterThan(zone12.lon0);
  });

  it("往復変換テスト: 全19系で 平面直角座標 → 緯度経度 → 平面直角座標 の誤差が 0.001m (1mm) 未満である", () => {
    const sampleOffsets = [
      { x: -35432.1234, y: 28910.4567 },
      { x: 52100.5, y: -41200.25 },
      { x: 1200.001, y: 3400.002 },
    ];

    for (const z of JGD2011_ZONES) {
      for (const sample of sampleOffsets) {
        const ll = xyToLatLon(sample.x, sample.y, z.zone);
        const back = latLonToXy(ll.lat, ll.lon, z.zone);
        const dx = Math.abs(back.x - sample.x);
        const dy = Math.abs(back.y - sample.y);
        const err = Math.hypot(dx, dy);
        expect(err).toBeLessThan(0.001);
      }
    }
  });

  it("主要都市の緯度経度から最寄りの座標系を正しく推定できる", () => {
    expect(estimateZoneFromLatLon(35.681236, 139.767125).zone.zone).toBe(9); // 東京駅
    expect(estimateZoneFromLatLon(43.068661, 141.350755).zone.zone).toBe(12); // 札幌駅
    expect(estimateZoneFromLatLon(34.702485, 135.495951).zone.zone).toBe(6); // 大阪駅
    expect(estimateZoneFromLatLon(33.589728, 130.420727).zone.zone).toBe(2); // 博多駅
    expect(estimateZoneFromLatLon(26.212401, 127.680932).zone.zone).toBe(15); // 那覇
  });
});

describe("倍横距法（ガウス面積公式）面積・外周長計算", () => {
  it("100m × 100m の正方形4点座標で 面積=10000.00㎡, 外周長=400.00m になる", () => {
    const square = [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 100, y: 100 },
      { x: 0, y: 100 },
    ];

    const result = calculateCoordinateArea(square);
    expect(result).not.toBeNull();
    expect(result!.pointCount).toBe(4);
    expect(result!.areaSqm).toBeCloseTo(10000.0, 6);
    expect(result!.areaHa).toBeCloseTo(1.0, 6);
    expect(result!.areaTsubo).toBeCloseTo(3025.0, 6);
    expect(result!.perimeterM).toBeCloseTo(400.0, 6);
  });

  it("閉合済み（5点目が1点目と同一）の座標列や逆順でも同一の面積・外周長になる", () => {
    const closedReverse = [
      { x: 0, y: 0 },
      { x: 0, y: 100 },
      { x: 100, y: 100 },
      { x: 100, y: 0 },
      { x: 0, y: 0 },
    ];

    const result = calculateCoordinateArea(closedReverse);
    expect(result).not.toBeNull();
    expect(result!.isClosedInput).toBe(true);
    expect(result!.pointCount).toBe(4);
    expect(result!.areaSqm).toBeCloseTo(10000.0, 6);
    expect(result!.perimeterM).toBeCloseTo(400.0, 6);
  });
});

describe("DMS解析・軸順誤り自動判定・文字コード・エクスポート", () => {
  it("度分秒（DMS）表記と10進度の相互変換が正確に行える", () => {
    expect(parseAngle("35.681236")).toBeCloseTo(35.681236, 8);
    expect(parseAngle(`35°40'52.45"`)).toBeCloseTo(35 + 40 / 60 + 52.45 / 3600, 8);
    expect(parseAngle("35度40分52.45秒")).toBeCloseTo(35 + 40 / 60 + 52.45 / 3600, 8);
    expect(parseAngle("１３９°４６′０１．６５″")).toBeCloseTo(
      139 + 46 / 60 + 1.65 / 3600,
      8
    );
    expect(decimalToDms(35.5, 2)).toBe(`35°30'00.00"`);
  });

  it("XY逆転（日本国外に飛ぶケース）および緯度経度逆転を自動検知できる", () => {
    // 第9系で X=-35000(南), Y=-800000 ではなく、実際に東京付近を遠くに飛ばす逆転ケース:
    // 例: 沖縄・東京の大きく偏った座標、または第18系等でXとYが逆
    // 第9系: X = -650000 (南650km, 緯度約30度), Y = 5000 (東5km) を逆にすると X=5000, Y=-650000(西650km)
    // さらに明確な例: 第9系で X = -1900000 (緯度18.8°=日本外), Y = 1000 → 逆にすると X=1000, Y=-1900000
    // 第19系(lat_0=26, lon_0=154)や第9系(lat_0=36, lon_0=139.833):
    // 正常: X = -400000, Y = 50000 (緯度32.39, 経度140.36: 日本国内)
    // しかし、X = -35000, Y = 1500000 → 範囲外(outOfJapan)になる。
    const swappedXy = convertBatchRows(
      [["P1", "10000", "-1800000"]],
      "xy-to-latlon",
      9,
      { hasHeader: false, nameCol: 0, col1: 1, col2: 2 }
    );
    expect(swappedXy.axisSwapSuspected).toBe(true);

    // 緯度・経度が [経度, 緯度] で入っているケース
    const swappedLatLon = convertBatchRows(
      [["P1", "139.767125", "35.681236"]],
      "latlon-to-xy",
      9,
      { hasHeader: false, nameCol: 0, col1: 1, col2: 2 }
    );
    expect(swappedLatLon.axisSwapSuspected).toBe(true);
  });

  it("UTF-8 BOM と Shift-JIS バイト列を自動判別し、TSV/CSVをパースできる", () => {
    const utf8BomBytes = new Uint8Array([
      0xef, 0xbb, 0xbf,
      ...new TextEncoder().encode("点名,X,Y\nP1,-35000,1000\n"),
    ]);
    const decodedUtf8 = decodeFileBytes(utf8BomBytes);
    expect(decodedUtf8.encoding).toBe("UTF-8");
    expect(decodedUtf8.text.startsWith("点名")).toBe(true);

    // Shift-JIS bytes for "測点" = 0x91 0xAA 0x93 0x5F
    const sjisBytes = new Uint8Array([0x91, 0xaa, 0x93, 0x5f, 0x2c, 0x58, 0x2c, 0x59]);
    const decodedSjis = decodeFileBytes(sjisBytes);
    expect(decodedSjis.encoding).toBe("Shift-JIS");
    expect(decodedSjis.text).toBe("測点,X,Y");

    const parsedTsv = parseRawCoordinateText("P1\t-35000\t1000\nP2\t-35100\t1100", "xy-to-latlon");
    expect(parsedTsv.delimiter).toBe("\t");
    expect(parsedTsv.rows).toHaveLength(2);
  });

  it("CSV(UTF-8 BOM付)・TSV・GeoJSON(Point/Polygon)・KMLを正常に書き出せる", () => {
    const batch = convertBatchRows(
      [
        ["T1", "-35300", "-6000"],
        ["T2", "-35200", "-6000"],
        ["T3", "-35200", "-5900"],
        ["T4", "-35300", "-5900"],
      ],
      "xy-to-latlon",
      9,
      { hasHeader: false, nameCol: 0, col1: 1, col2: 2 }
    );
    expect(batch.points).toHaveLength(4);

    const area = calculateCoordinateArea(batch.points);
    expect(area!.areaSqm).toBeCloseTo(10000, 4);

    const csv = exportToCsv(batch.points);
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain("EPSG:6677");

    const tsv = exportToTsv(batch.points);
    expect(tsv).toContain("\t");

    const geojsonPoints = JSON.parse(exportToGeoJson(batch.points, "Point"));
    expect(geojsonPoints.type).toBe("FeatureCollection");
    expect(geojsonPoints.features).toHaveLength(4);
    expect(geojsonPoints.features[0].geometry.type).toBe("Point");

    const geojsonPoly = JSON.parse(exportToGeoJson(batch.points, "Polygon", area));
    expect(geojsonPoly.features).toHaveLength(1);
    expect(geojsonPoly.features[0].geometry.type).toBe("Polygon");
    expect(geojsonPoly.features[0].geometry.coordinates[0]).toHaveLength(5);

    const kml = exportToKml(batch.points, { includePolygon: true, areaResult: area });
    expect(kml).toContain("<kml xmlns=\"http://www.opengis.net/kml/2.2\">");
    expect(kml).toContain("<Polygon>");
  });
});
