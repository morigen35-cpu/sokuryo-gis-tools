"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Search } from "lucide-react";
import { JGD2011_ZONES } from "@/lib/crs/jgd2011";

export function ZoneGuideTable() {
  const [query, setQuery] = useState("");
  const [copiedZone, setCopiedZone] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return JGD2011_ZONES;
    return JGD2011_ZONES.filter(
      (z) =>
        z.name.includes(q) ||
        z.code.toLowerCase().includes(q) ||
        String(z.epsg).includes(q) ||
        z.region.toLowerCase().includes(q) ||
        z.prefectures.some((p) => p.toLowerCase().includes(q))
    );
  }, [query]);

  const handleCopyProj4 = async (zone: number, proj4Str: string) => {
    await navigator.clipboard.writeText(proj4Str);
    setCopiedZone(zone);
    window.setTimeout(() => setCopiedZone(null), 1800);
  };

  return (
    <div className="space-y-4">
      <div className="relative max-w-md">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="都道府県名・地域名・EPSGコードで絞り込み（例：東京、札幌、6677）"
          className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3 pl-9 text-sm text-slate-900 shadow-xs focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 focus:outline-none"
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[820px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
              <th className="px-3.5 py-3 font-bold">系</th>
              <th className="px-3.5 py-3 font-bold">EPSGコード</th>
              <th className="px-3.5 py-3 font-bold">対象地域・都道府県</th>
              <th className="px-3.5 py-3 text-right font-bold">原点緯度 (lat_0)</th>
              <th className="px-3.5 py-3 text-right font-bold">原点経度 (lon_0)</th>
              <th className="px-3.5 py-3 font-bold">proj4 定義</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((z) => (
              <tr key={z.zone} className="hover:bg-slate-50/80">
                <td className="px-3.5 py-3 font-bold whitespace-nowrap text-slate-900">
                  {z.name}
                </td>
                <td className="px-3.5 py-3 font-mono-tabular font-bold whitespace-nowrap text-teal-800">
                  {z.code}
                </td>
                <td className="px-3.5 py-3 text-slate-700">{z.region}</td>
                <td className="px-3.5 py-3 text-right font-mono-tabular whitespace-nowrap text-slate-700">
                  <div>{z.lat0Dms}</div>
                  <div className="text-[11px] text-slate-400">
                    {z.lat0.toFixed(6)}°
                  </div>
                </td>
                <td className="px-3.5 py-3 text-right font-mono-tabular whitespace-nowrap text-slate-700">
                  <div>{z.lon0Dms}</div>
                  <div className="text-[11px] text-slate-400">
                    {z.lon0.toFixed(6)}°
                  </div>
                </td>
                <td className="px-3.5 py-3">
                  <div className="flex items-center gap-2">
                    <code className="max-w-[260px] truncate rounded bg-slate-100 px-2 py-1 font-mono-tabular text-[11px] text-slate-700">
                      {z.proj4}
                    </code>
                    <button
                      type="button"
                      onClick={() => void handleCopyProj4(z.zone, z.proj4)}
                      className="inline-flex shrink-0 items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100"
                    >
                      {copiedZone === z.zone ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600" />
                          済
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          コピー
                        </>
                      )}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-sm text-slate-500"
                >
                  該当する座標系が見つかりませんでした。
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
