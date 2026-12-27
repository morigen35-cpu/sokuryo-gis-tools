import type { Metadata } from "next";
import Script from "next/script";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import "./globals.css";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://sokuryo-gis-tools.pages.dev";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "測量・GIS 計算ツール｜JGD2011座標一括変換・SIMA変換・勾配計算",
    template: "%s｜測量・GIS 計算ツール",
  },
  description:
    "日本測地系2011（JGD2011）平面直角座標系（第1〜19系 / EPSG:6669〜6687）と緯度経度の一括相互変換、SIMA（.sim）変換、距離・方向角・勾配計算をすべてブラウザ内のみで完結できる無料ツール。",
  openGraph: {
    type: "website",
    locale: "ja_JP",
    siteName: "測量・GIS 計算ツール",
    title: "測量・GIS 計算ツール｜JGD2011座標一括変換＆国土地理院地図プレビュー",
    description:
      "JGD2011平面直角座標系（第1〜19系）と緯度経度をサーバー非送信で一括変換し、国土地理院地図で確認・CSV/GeoJSON/KML出力できる無料Webツール。",
    images: [
      {
        url: "/og-image.jpg",
        width: 1280,
        height: 720,
        alt: "測量・GIS 計算ツール トポグラフィックマップ",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

  return (
    <html lang="ja">
      <body className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
        {adsenseClient && (
          <Script
            async
            strategy="afterInteractive"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
            crossOrigin="anonymous"
          />
        )}
        <SiteHeader />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
