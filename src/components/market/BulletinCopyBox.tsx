"use client";

import { useState } from "react";
import { tr, type Locale } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

export default function BulletinCopyBox({
  text,
  locale,
}: {
  text: string;
  locale: Locale;
}) {
  const [copied, setCopied] = useState(false);
  const t = (ar: string, en: string) => tr(locale, ar, en);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback for older mobile browsers
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  }

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(text)}`;
  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(`${SITE_URL}/market/bulletin`)}&text=${encodeURIComponent(text)}`;

  return (
    <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold">
          {t("نص النشرة الجاهز للمشاركة", "Ready-to-share bulletin text")}
        </h2>
        <span className="rounded-full bg-leaf/10 px-2.5 py-0.5 text-xs font-bold text-leaf">
          {t("خفيف البيانات — نص صافي", "Low-bandwidth — plain text")}
        </span>
      </div>

      <pre className="whitespace-pre-wrap rounded-lg border border-border bg-background p-4 font-sans text-sm leading-relaxed">
        {text}
      </pre>

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:opacity-90"
        >
          {copied
            ? t("✓ تم نسخ النشرة", "✓ Bulletin copied")
            : t("نسخ النشرة لواتساب والإذاعة", "Copy for WhatsApp & radio")}
        </button>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-[#25D366]/50 bg-[#25D366]/10 px-4 py-2.5 text-sm font-bold text-[#128C7E] transition hover:bg-[#25D366]/20 dark:text-[#25D366]"
        >
          {t("أرسل النشرة كاملة على واتساب", "Send full bulletin on WhatsApp")}
        </a>

        <a
          href={telegramHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2.5 text-sm font-bold transition hover:bg-surface"
        >
          {t("شارك على تيليجرام", "Share on Telegram")}
        </a>
      </div>
    </div>
  );
}
