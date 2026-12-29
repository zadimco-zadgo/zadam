import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import MarketTabs from "@/components/market/MarketTabs";
import BulletinCopyBox from "@/components/market/BulletinCopyBox";
import { loadMarketBoard } from "@/lib/priceBoards";
import { fetchLocustSightings } from "@/lib/locust";
import { fetchDiseaseEvents } from "@/lib/animalDisease";
import { buildDailyBulletin } from "@/lib/bulletin";
import { getLocale } from "@/lib/locale";
import { tr } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const locale = await getLocale();
  return {
    title: tr(locale, "النشرة الزراعية اليومية | سوداقري", "Daily agricultural bulletin | Sudagri"),
    description: tr(
      locale,
      "نشرة نصية خفيفة تجمع أسعار المحاصيل وسعر الدولار وتنبيهات الجراد وأمراض الماشية، جاهزة للنسخ والإرسال عبر مجموعات واتساب وتيليجرام والإذاعات المحلية.",
      "Lightweight plain-text bulletin combining crop prices, USD rates, and locust & livestock disease alerts, ready to copy for WhatsApp groups, Telegram, and local radio.",
    ),
  };
}

export default async function MarketBulletinPage() {
  const locale = await getLocale();
  const t = (ar: string, en: string) => tr(locale, ar, en);

  const [board, locusts, diseases] = await Promise.all([
    loadMarketBoard(),
    fetchLocustSightings().catch(() => []),
    fetchDiseaseEvents().catch(() => []),
  ]);

  const bulletinText = buildDailyBulletin({
    locale,
    data: board.data,
    crops: board.crops,
    byCrop: board.byCrop,
    quiet: board.quiet,
    fx: board.fx,
    wfp: board.wfp,
    locusts: locusts ?? [],
    diseases: diseases ?? [],
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <MarketTabs active="/market" locale={locale} />

      <PageHeader
        eyebrow={t("السوق · النشرة اليومية", "Market · Daily bulletin")}
        title={t("النشرة الزراعية اليومية", "Daily Agricultural Bulletin")}
      >
        <p>
          {t(
            "ملخص نصّي خفيف مصمَّم للجمعيات الزراعية، والوكلاء، ومجموعات واتساب، والإذاعات المحلية — يجمع أحدث أسعار السوق وسعر الصرف وتنبيهات الجراد والماشية في رسالة واحدة جاهزة للإرسال بضغطة زر.",
            "A lightweight plain-text digest built for cooperatives, agents, WhatsApp groups, and local radio — combining latest market prices, FX rates, and field alerts in one ready-to-share message.",
          )}
        </p>
      </PageHeader>

      <BulletinCopyBox text={bulletinText} locale={locale} />

      <section className="mt-6 rounded-xl border border-border bg-surface/60 p-5 text-sm leading-relaxed text-muted">
        <h2 className="mb-2 text-base font-bold text-foreground">
          {t("كيف تستفيد منها الجمعيات والإذاعات؟", "How cooperatives and local radio use it")}
        </h2>
        <ul className="list-disc space-y-1.5 ps-5">
          <li>
            {t(
              "تعمل بأقل قدر من الإنترنت وتُنسخ كنص صافي بلا صور ثقيلة، فتصل المزارعين حتى على الشبكات الضعيفة.",
              "Uses minimal data as pure text with no heavy images, reaching farmers even on weak connections.",
            )}
          </li>
          <li>
            {t(
              "كل رقم في النشرة مرتبط بتاريخه ومصدره الرسمي، ولا تُختلق أي أسعار عند هدوء البورصات.",
              "Every figure carries its official date and source, and no prices are invented when bourses are quiet.",
            )}
          </li>
          <li>
            {t(
              "يمكن أيضاً استقبال نفس النشرة والأسعار والتنبيهات تلقائياً عبر بوت سوداقري على تيليجرام عند تفعيله.",
              "The same bulletin, prices, and alerts are also served through Sudagri's lightweight Telegram bot once enabled.",
            )}
          </li>
        </ul>

        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/market" className="text-sm font-bold text-primary underline">
            {t("← العودة إلى سوق المحاصيل الكامل", "← Back to full crop market")}
          </Link>
          <Link href="/herds/vaccinations" className="text-sm font-bold text-primary underline">
            {t("تقويم تطعيم الماشية الموسمي ←", "Seasonal livestock vaccination calendar →")}
          </Link>
        </div>
      </section>
    </div>
  );
}
