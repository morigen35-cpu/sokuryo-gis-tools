import type { AreaCalculationResult } from "../crs/area";
import type { ConvertedPoint } from "../crs/converter";

export type GeoJsonGeometryMode = "Point" | "Polygon";

export interface GeoJsonFeatureCollection {
  type: "FeatureCollection";
  name: string;
  features: Array<{
    type: "Feature";
    geometry:
      | { type: "Point"; coordinates: [number, number] }
      | { type: "Polygon"; coordinates: [number, number][][] };
    properties: Record<string, string | number | boolean | null>;
  }>;
}

/**
 * QGIS等にそのままドラッグ＆ドロップ可能な GeoJSON (RFC 7946, [lon, lat]順) を生成する
 */
export function exportToGeoJson(
  points: readonly ConvertedPoint[],
  mode: GeoJsonGeometryMode = "Point",
  areaResult?: AreaCalculationResult | null
): string {
  const features: GeoJsonFeatureCollection["features"] = [];

  if (mode === "Polygon" && points.length >= 3) {
    const ring: [number, number][] = points.map((p) => [
      Number(p.lon.toFixed(8)),
      Number(p.lat.toFixed(8)),
    ]);
    const first = ring[0];
    const last = ring[ring.length - 1];
    if (first[0] !== last[0] || first[1] !== last[1]) {
      ring.push([first[0], first[1]]);
    }

    features.push({
      type: "Feature",
      geometry: {
        type: "Polygon",
        coordinates: [ring],
      },
      properties: {
        name: "変換ポリゴン",
        zone: points[0] ? `JGD2011 第${points[0].zone}系` : "",
        epsg: points[0] ? `EPSG:${points[0].epsg}` : "",
        vertex_count: areaResult?.pointCount ?? points.length,
        area_sqm: areaResult ? Number(areaResult.areaSqm.toFixed(3)) : null,
        area_ha: areaResult ? Number(areaResult.areaHa.toFixed(6)) : null,
        area_tsubo: areaResult ? Number(areaResult.areaTsubo.toFixed(3)) : null,
        perimeter_m: areaResult ? Number(areaResult.perimeterM.toFixed(3)) : null,
      },
    });
  } else {
    for (const p of points) {
      features.push({
        type: "Feature",
        geometry: {
          type: "Point",
          coordinates: [Number(p.lon.toFixed(8)), Number(p.lat.toFixed(8))],
        },
        properties: {
          index: p.index,
          name: p.name,
          zone: `JGD2011 第${p.zone}系`,
          epsg: `EPSG:${p.epsg}`,
          x_north_m: Number(p.x.toFixed(4)),
          y_east_m: Number(p.y.toFixed(4)),
          lat_deg: Number(p.lat.toFixed(8)),
          lon_deg: Number(p.lon.toFixed(8)),
          lat_dms: p.latDms,
          lon_dms: p.lonDms,
        },
      });
    }
  }

  const collection: GeoJsonFeatureCollection = {
    type: "FeatureCollection",
    name: mode === "Polygon" ? "jgd2011_polygon" : "jgd2011_points",
    features,
  };

  return JSON.stringify(collection, null, 2);
}
