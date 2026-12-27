import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "プライバシーポリシー・免責事項",
  description:
    "測量・GIS 座標変換ツールのプライバシーポリシー（入力座標データの非送信、Cookie・Google AdSenseの利用について）および測量精度に関する免責事項。",
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
      <header className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          プライバシーポリシー・免責事項
        </h1>
        <p className="mt-2 text-xs text-slate-500">
          最終更新日：2026年12月27日
        </p>
      </header>

      <section className="space-y-2.5 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">
          1. 入力座標データの取り扱い（完全クライアント処理・ゼロ送信）
        </h2>
        <p>
          当サイト（測量・GIS 座標変換ツール）で入力・貼り付け・ファイル読み込みされた座標データ、測点名、および変換・エクスポート結果は、<strong>すべてご利用者様のWebブラウザ内（クライアントサイド）のみで処理されます</strong>。
        </p>
        <p>
          入力された測量座標やCSVファイルの内容が当サイトのサーバーや第三者のサーバーへ送信・保存・記録されることは一切ありません。なお、地図プレビュー表示のために、表示範囲に対応する地図タイル画像のみが国土地理院（地理院タイル）サーバーからブラウザへ直接取得されます。
        </p>
      </section>

      <section className="space-y-2.5 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">
          2. 広告の配信（Google AdSense）とCookieについて
        </h2>
        <p>
          当サイトでは、第三者配信の広告サービス（Google AdSense）を利用する場合があります。広告配信事業者は、ユーザーの興味に応じた広告を表示するために Cookie（クッキー）を使用することがあります。
        </p>
        <p>
          Cookie を使用することで当サイトはご利用者様のコンピュータを識別できるようになりますが、ご利用者様個人を特定できるものではありません。Cookie を無効にする方法や Google アドセンスに関する詳細、パーソナライズ広告のオプトアウトについては、
          <a
            href="https://policies.google.com/technologies/ads?hl=ja"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-teal-700 underline hover:text-teal-800"
          >
            Google ポリシーと規約（広告）
          </a>
          および
          <a
            href="https://adssettings.google.com/authenticated"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-teal-700 underline hover:text-teal-800"
          >
            Google 広告設定
          </a>
          をご確認ください。
        </p>
      </section>

      <section className="space-y-2.5 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">
          3. アクセス解析ツールについて
        </h2>
        <p>
          当サイトでは、サイトの利便性向上と利用状況把握のため、アクセス解析ツールを使用する場合があります。アクセス解析ツールはトラフィックデータの収集のために Cookie 等を使用することがありますが、データは匿名で収集されており、個人や入力座標データを特定するものではありません。
        </p>
      </section>

      <section className="space-y-2.5 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">
          4. 免責事項（測量精度・成果利用に関するご注意）
        </h2>
        <p>
          当サイトの座標変換エンジンおよび倍横距法による面積計算は、公開されている JGD2011（GRS80楕円体）の投影パラメータに基づき厳密に検証・実装しておりますが、出力結果の完全性・正確性・特定の業務目的への適合性を保証するものではありません。
        </p>
        <p>
          公共測量・用地測量・境界確定・登記・土木設計等の公式成果としてご利用になる際は、<strong>必ず国土地理院の公式測量計算サイトや認定ソフトウェア等を用いて、測量士・実務責任者による最終検証を行ってください</strong>。当サイトの利用により生じたいかなる損害についても、運営者は一切の責任を負いかねます。
        </p>
      </section>

      <section className="space-y-2.5 text-sm leading-relaxed text-slate-700">
        <h2 className="text-base font-bold text-slate-900">
          5. 地図タイル出典・著作権
        </h2>
        <p>
          地図プレビュー機能では、国土地理院が提供する「
          <a
            href="https://maps.gsi.go.jp/development/ichiran.html"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-teal-700 underline hover:text-teal-800"
          >
            地理院タイル
          </a>
          」（標準地図・淡色地図・全国最新写真）を利用しています。地図タイルの利用規約および著作権は国土地理院に帰属します。
        </p>
      </section>

      <div className="border-t border-slate-200 pt-5 text-xs text-slate-500">
        本ポリシーに関するご質問は{" "}
        <Link href="/contact/" className="font-semibold text-teal-700 underline">
          お問い合わせページ
        </Link>{" "}
        よりご連絡ください。
      </div>
    </article>
  );
}
