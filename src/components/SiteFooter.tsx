import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <p className="text-sm font-bold text-slate-900">
              測量・GIS 計算ツール
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              日本測地系2011（JGD2011）平面直角座標系（第1〜19系）と緯度経度の一括相互変換、SIMAファイル変換、距離・方向角・勾配計算をすべてブラウザ内のみで完結できる無料実務ツール集です。
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              提供ツール・ガイド
            </p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link
                  href="/tools/coord-converter/"
                  className="hover:text-teal-700 hover:underline"
                >
                  JGD2011 座標一括変換＆地図プレビュー
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/slope-distance/"
                  className="hover:text-teal-700 hover:underline"
                >
                  2点座標 距離・方向角・勾配（％/‰/1:n）計算
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/sima-converter/"
                  className="hover:text-teal-700 hover:underline"
                >
                  SIMA（.sim）⇄ CSV / GeoJSON / KML 変換
                </Link>
              </li>
              <li>
                <Link
                  href="/guide/jgd2011-zones/"
                  className="hover:text-teal-700 hover:underline"
                >
                  平面直角座標系（1〜19系）・EPSGコード早見表
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              運営情報・規約
            </p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link
                  href="/about/"
                  className="hover:text-teal-700 hover:underline"
                >
                  当サイトについて・運営者情報
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy/"
                  className="hover:text-teal-700 hover:underline"
                >
                  プライバシーポリシー・免責事項
                </Link>
              </li>
              <li>
                <Link
                  href="/contact/"
                  className="hover:text-teal-700 hover:underline"
                >
                  お問い合わせ
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex sm:items-center sm:justify-between">
          <p>
            地図データ出典：
            <a
              href="https://maps.gsi.go.jp/development/ichiran.html"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-teal-700"
            >
              国土地理院（地理院タイル）
            </a>
          </p>
          <p className="mt-2 sm:mt-0">
            ※ 測量成果や登記・設計への最終利用時は、必ず公式基準および有資格者による検証を行ってください。
          </p>
        </div>
      </div>
    </footer>
  );
}
