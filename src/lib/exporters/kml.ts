import type { AreaCalculationResult } from "../crs/area";
import type { ConvertedPoint } from "../crs/converter";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export interface KmlExportOptions {
  documentName?: string;
  includePolygon?: boolean;
  areaResult?: AreaCalculationResult | null;
}

/**
 * Google Earth Pro 互換の KML 2.2 ファイルを生成する
 */
export function exportToKml(
  points: readonly ConvertedPoint[],
  options: KmlExportOptions = {}
): string {
  const {
    documentName = "JGD2011 座標変換結果",
    includePolygon = false,
    areaResult = null,
  } = options;

  const placemarks = points
    .map((p) => {
      const desc = [
        `座標系: JGD2011 第${p.zone}系 (EPSG:${p.epsg})`,
        `X(北): ${p.x.toFixed(4)} m`,
        `Y(東): ${p.y.toFixed(4)} m`,
        `緯度: ${p.lat.toFixed(8)} (${p.latDms})`,
        `経度: ${p.lon.toFixed(8)} (${p.lonDms})`,
      ].join("\n");

      return `    <Placemark>
      <name>${escapeXml(p.name)}</name>
      <description>${escapeXml(desc)}</description>
      <styleUrl>#surveyPoint</styleUrl>
      <Point>
        <coordinates>${p.lon.toFixed(8)},${p.lat.toFixed(8)},0</coordinates>
      </Point>
    </Placemark>`;
    })
    .join("\n");

  let polygonXml = "";
  if (includePolygon && points.length >= 3) {
    const ringCoords = [...points, points[0]]
      .map((p) => `${p.lon.toFixed(8)},${p.lat.toFixed(8)},0`)
      .join(" ");

    const areaDesc = areaResult
      ? `面積: ${areaResult.areaSqm.toFixed(2)} ㎡ (${areaResult.areaHa.toFixed(4)} ha / ${areaResult.areaTsubo.toFixed(2)} 坪)\n外周長: ${areaResult.perimeterM.toFixed(2)} m`
      : "座標ポリゴン";

    polygonXml = `
    <Placemark>
      <name>計測ポリゴン</name>
      <description>${escapeXml(areaDesc)}</description>
      <styleUrl>#surveyPolygon</styleUrl>
      <Polygon>
        <tessellate>1</tessellate>
        <outerBoundaryIs>
          <LinearRing>
            <coordinates>${ringCoords}</coordinates>
          </LinearRing>
        </outerBoundaryIs>
      </Polygon>
    </Placemark>`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>${escapeXml(documentName)}</name>
    <Style id="surveyPoint">
      <IconStyle>
        <color>ff88940d</color>
        <scale>1.0</scale>
      </IconStyle>
    </Style>
    <Style id="surveyPolygon">
      <LineStyle>
        <color>ff6e760f</color>
        <width>2.5</width>
      </LineStyle>
      <PolyStyle>
        <color>4d88940d</color>
      </PolyStyle>
    </Style>
${placemarks}${polygonXml}
  </Document>
</kml>
`;
}
