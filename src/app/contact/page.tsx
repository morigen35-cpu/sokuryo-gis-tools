import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MessageSquare, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "お問い合わせ",
  description:
    "測量・GIS 計算ツールに関する不具合報告、機能追加のご要望、運営へのお問い合わせ窓口。",
};

export default function ContactPage() {
  const formEmbedUrl = process.env.NEXT_PUBLIC_CONTACT_FORM_URL;
  const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          お問い合わせ
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
          測量・GIS 計算ツールに関する不具合のご報告、追加してほしい計算機能のご要望、サイト運営に関するご連絡を受け付けております。
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <MessageSquare
              className="h-5 w-5 text-teal-700"
              aria-hidden="true"
            />
            <h2 className="mt-2 text-sm font-bold text-slate-900">
              不具合報告時のお願い
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              ご利用の端末・ブラウザ、選択した座標系（第1〜19系）、発生した状況をお知らせいただけると迅速に確認できます。※機密性の高い実測座標は伏せたダミー値をご記入ください。
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <ShieldCheck className="h-5 w-5 text-teal-700" aria-hidden="true" />
            <h2 className="mt-2 text-sm font-bold text-slate-900">
              個人情報の取り扱い
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              いただいたご連絡は回答およびサービス改善のみに利用いたします。詳細は{" "}
              <Link
                href="/privacy/"
                className="font-semibold text-teal-700 underline"
              >
                プライバシーポリシー
              </Link>{" "}
              をご覧ください。
            </p>
          </div>
        </div>

        <div className="mt-8">
          {formEmbedUrl ? (
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <iframe
                src={formEmbedUrl}
                title="お問い合わせフォーム"
                className="h-[680px] w-full border-0"
                loading="lazy"
              >
                お問い合わせフォームを読み込んでいます...
              </iframe>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-6">
              <div className="flex items-start gap-3">
                <Mail
                  className="mt-0.5 h-6 w-6 shrink-0 text-teal-700"
                  aria-hidden="true"
                />
                <div className="space-y-3 text-sm text-slate-700">
                  <h2 className="font-bold text-slate-900">
                    ご連絡方法・受付内容
                  </h2>
                  <p className="text-xs leading-relaxed text-slate-600">
                    現在、下記の事項についてメールまたは専用フォームにて受け付けております。通常2〜5営業日以内に内容を確認し、順次対応いたします。
                  </p>
                  <ul className="list-disc space-y-1 pl-5 text-xs text-slate-600">
                    <li>座標変換・SIMA解析・面積計算の動作に関するご質問・不具合報告</li>
                    <li>対応フォーマットや新しい測量計算ツールのご要望</li>
                    <li>サイト内の表記・権利関係・広告掲載に関するお問い合わせ</li>
                  </ul>
                  {contactEmail && (
                    <div className="pt-1">
                      <a
                        href={`mailto:${contactEmail}?subject=${encodeURIComponent("【測量・GIS 計算ツール】お問い合わせ")}`}
                        className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-teal-800"
                      >
                        <Mail className="h-4 w-4" />
                        メールでお問い合わせ ({contactEmail})
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
