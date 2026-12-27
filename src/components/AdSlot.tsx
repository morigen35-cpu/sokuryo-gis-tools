"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AdSlotProps {
  slotId: string;
  label?: string;
  className?: string;
}

/**
 * Google AdSense 設置用レスポンシブ広告枠コンポーネント。
 * NEXT_PUBLIC_ADSENSE_CLIENT が未設定の場合（AdSense審査前など）は
 * ダミー枠を表示せず非表示とする（審査時の「空の広告枠」指摘を防止）。
 */
export function AdSlot({
  slotId,
  label = "スポンサーリンク",
  className = "",
}: AdSlotProps) {
  const pushedRef = useRef(false);
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

  useEffect(() => {
    if (!clientId || pushedRef.current) return;
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
      pushedRef.current = true;
    } catch {
      // AdSense script not loaded or blocked
    }
  }, [clientId]);

  if (!clientId) {
    return null;
  }

  return (
    <aside
      aria-label="広告枠"
      className={`my-6 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-center ${className}`}
    >
      <p className="mb-2 text-[11px] font-medium tracking-wider text-slate-400">
        {label}
      </p>
      <ins
        className="adsbygoogle block min-h-[90px]"
        style={{ display: "block" }}
        data-ad-client={clientId}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
