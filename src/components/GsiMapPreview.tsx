"use client";

import { useEffect, useMemo, useState } from "react";
import L from "leaflet";
import {
  MapContainer,
  Marker,
  Polygon,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import { Layers, Maximize2 } from "lucide-react";
import type { ConvertedPoint } from "@/lib/crs/converter";

type GsiLayerId = "std" | "pale" | "seamlessphoto";

const GSI_LAYERS: Record<
  GsiLayerId,
  { label: string; url: string; maxZoom: number; maxNativeZoom: number }
> = {
  std: {
    label: "標準地図",
    url: "https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png",
    maxZoom: 20,
    maxNativeZoom: 18,
  },
  pale: {
    label: "淡色地図",
    url: "https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png",
    maxZoom: 20,
    maxNativeZoom: 18,
  },
  seamlessphoto: {
    label: "航空写真",
    url: "https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/{z}/{x}/{y}.jpg",
    maxZoom: 20,
    maxNativeZoom: 18,
  },
};

const JAPAN_DEFAULT_CENTER: [number, number] = [35.681236, 139.767125];
const GSI_ATTRIBUTION =
  '<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener noreferrer">地理院タイル</a>';

function createSurveyPinIcon(
  index: number,
  isSelected: boolean,
  isWarning: boolean
): L.DivIcon {
  const classes = [
    "survey-pin",
    isSelected ? "survey-pin-selected" : "",
    isWarning ? "survey-pin-warning" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const label = index > 999 ? "•" : String(index);
  return L.divIcon({
    className: "survey-pin-wrapper",
    html: `<div class="${classes}">${label}</div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -14],
  });
}

function MapViewportController({
  points,
  selectedPointIndex,
  fitTrigger,
}: {
  points: readonly ConvertedPoint[];
  selectedPointIndex: number | null;
  fitTrigger: number;
}) {
  const map = useMap();

  useEffect(() => {
    if (points.length === 0) return;

    if (points.length === 1) {
      map.setView([points[0].lat, points[0].lon], 16, { animate: true });
      return;
    }

    const bounds = L.latLngBounds(
      points.map((p) => [p.lat, p.lon] as [number, number])
    );
    if (bounds.isValid()) {
      map.fitBounds(bounds, {
        padding: [42, 42],
        maxZoom: 17,
        animate: true,
      });
    }
  }, [map, points, fitTrigger]);

  useEffect(() => {
    if (selectedPointIndex === null) return;
    const found = points.find((p) => p.index === selectedPointIndex);
    if (!found) return;
    map.panTo([found.lat, found.lon], { animate: true });
  }, [map, points, selectedPointIndex]);

  return null;
}

export interface GsiMapPreviewProps {
  points: readonly ConvertedPoint[];
  showPolygon: boolean;
  selectedPointIndex: number | null;
  onSelectPoint: (index: number) => void;
}

export default function GsiMapPreview({
  points,
  showPolygon,
  selectedPointIndex,
  onSelectPoint,
}: GsiMapPreviewProps) {
  const [layerId, setLayerId] = useState<GsiLayerId>("std");
  const [fitTrigger, setFitTrigger] = useState(0);

  const activeLayer = GSI_LAYERS[layerId];

  // Limit direct DOM marker rendering to 1,000 points for smooth browser performance
  const displayPoints = useMemo(() => points.slice(0, 1000), [points]);
  const isTruncated = points.length > 1000;

  const polygonPositions = useMemo<[number, number][]>(() => {
    if (!showPolygon || points.length < 3) return [];
    return points.map((p) => [p.lat, p.lon]);
  }, [points, showPolygon]);

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-sm">
      {/* Top map toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3.5 py-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
          <Layers className="h-4 w-4 text-teal-700" aria-hidden="true" />
          <span>国土地理院地図プレビュー</span>
          {points.length > 0 && (
            <span className="rounded-full bg-teal-50 px-2 py-0.5 font-mono-tabular text-[11px] font-semibold text-teal-800">
              {points.length.toLocaleString()} 点プロット
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <div
            role="group"
            aria-label="背景地図切替"
            className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5"
          >
            {(Object.keys(GSI_LAYERS) as GsiLayerId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setLayerId(id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  layerId === id
                    ? "bg-teal-700 text-white shadow-xs"
                    : "text-slate-600 hover:bg-white hover:text-slate-900"
                }`}
              >
                {GSI_LAYERS[id].label}
              </button>
            ))}
          </div>

          {points.length > 0 && (
            <button
              type="button"
              onClick={() => setFitTrigger((t) => t + 1)}
              title="全測点が収まる範囲へ移動"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">全体表示</span>
            </button>
          )}
        </div>
      </div>

      {/* Leaflet map container */}
      <div className="relative h-[420px] w-full sm:h-[480px]">
        <MapContainer
          center={JAPAN_DEFAULT_CENTER}
          zoom={5}
          scrollWheelZoom={true}
          className="h-full w-full z-0"
        >
          <TileLayer
            key={layerId}
            url={activeLayer.url}
            attribution={GSI_ATTRIBUTION}
            maxZoom={activeLayer.maxZoom}
            maxNativeZoom={activeLayer.maxNativeZoom}
          />

          <MapViewportController
            points={points}
            selectedPointIndex={selectedPointIndex}
            fitTrigger={fitTrigger}
          />

          {polygonPositions.length >= 3 && (
            <Polygon
              positions={polygonPositions}
              pathOptions={{
                color: "#0f766e",
                weight: 2.5,
                fillColor: "#14b8a6",
                fillOpacity: 0.2,
              }}
            />
          )}

          {displayPoints.map((p) => (
            <Marker
              key={`${p.index}-${p.lat}-${p.lon}`}
              position={[p.lat, p.lon]}
              icon={createSurveyPinIcon(
                p.index,
                selectedPointIndex === p.index,
                !p.inJapanBounds
              )}
              eventHandlers={{
                click: () => onSelectPoint(p.index),
              }}
            >
              <Popup minWidth={230}>
                <div className="space-y-1.5 text-xs text-slate-800">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-1">
                    <span className="font-bold text-slate-900">
                      #{p.index} {p.name}
                    </span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono-tabular text-[10px] text-slate-600">
                      第{p.zone}系 / EPSG:{p.epsg}
                    </span>
                  </div>
                  <div className="grid grid-cols-[64px_1fr] gap-y-0.5 font-mono-tabular">
                    <span className="text-slate-500">X (北)</span>
                    <span className="font-medium">{p.x.toFixed(4)} m</span>
                    <span className="text-slate-500">Y (東)</span>
                    <span className="font-medium">{p.y.toFixed(4)} m</span>
                    <span className="text-slate-500">緯度</span>
                    <span className="font-medium">{p.lat.toFixed(8)}</span>
                    <span className="text-slate-500">経度</span>
                    <span className="font-medium">{p.lon.toFixed(8)}</span>
                    <span className="text-slate-500">緯度DMS</span>
                    <span>{p.latDms}</span>
                    <span className="text-slate-500">経度DMS</span>
                    <span>{p.lonDms}</span>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {isTruncated && (
          <div className="pointer-events-none absolute bottom-8 left-3 z-[400] rounded-md bg-slate-900/80 px-2.5 py-1 text-[11px] text-white backdrop-blur">
            地図上のマーカーは先頭1,000点まで表示（書き出しは全{points.length.toLocaleString()}点が対象）
          </div>
        )}
      </div>
    </div>
  );
}
