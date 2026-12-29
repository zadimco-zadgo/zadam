import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import ShareWhatsApp from "@/components/ShareWhatsApp";
import VaccinationCalendarView from "@/components/herds/VaccinationCalendarView";
import { getLocale } from "@/lib/locale";
import { tr } from "@/lib/i18n";

export async function generateMetadata() {
  const locale = await getLocale();
  return {
    title: tr(locale, "تقويم تطعيم الماشية الموسمي | سوداقري", "Seasonal livestock vaccination calendar | Sudagri"),
    description: tr(
      locale,
      "دليل مواسم تطعيم الأبقار والضأن والماعز والإبل والدواجن في السودان قبل الخريف والشتاء، بمصادر الفاو والمنظمة العالمية لصحة الحيوان.",
      "Seasonal preventive vaccination guide for cattle, sheep, goats, camels, and poultry in Sudan ahead of rains and winter, sourced from FAO and WOAH.",
    ),
  };
}

export default async function HerdsVaccinationsPage() {
  const locale = await getLocale();
  const t = (ar: string, en: string) => tr(locale, ar, en);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <PageHeader
        eyebrow={t("الثروة الحيوانية · الوقاية", "Livestock · Prevention")}
        title={t("تقويم تطعيم الماشية الموسمي في السودان", "Sudan Seasonal Livestock Vaccination Calendar")}
      >
        <p>
          {t(
            "مرجع سريع لمربي الأبقار والضأن والماعز والإبل والدواجن لمعرفة مواسم التطعيم الوقائي الأساسية قبل الخريف والشتاء، حتى يجهّز المربي قطيعه بالتنسيق مع الوحدة البيطرية في ولايته.",
            "A practical seasonal calendar for cattle, sheep, goat, camel, and poultry keepers to prepare preventive vaccinations ahead of the rains and winter with their state veterinary unit.",
          )}
        </p>
      </PageHeader>

      <div className="mb-6 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm leading-relaxed">
        <strong>{t("تنبيه بيطري مهم:", "Important veterinary notice:")}</strong>{" "}
        {t(
          "هذا التقويم للتوعية والتخطيط الموسمي فقط، ولا يصف جرعات أو أدوية. يجب دائماً مراجعة الطبيب البيطري أو الوحدة البيطرية بالولاية لاعتماد اللقاح المناسب والعترة السائدة وحفظ سلسلة التبريد.",
          "This calendar is for seasonal awareness and planning only and never prescribes dosages or drugs. Always consult a licensed veterinarian or your state veterinary unit for approved vaccines, local serotypes, and cold-chain handling.",
        )}
      </div>

      <VaccinationCalendarView locale={locale} />

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
        <ShareWhatsApp
          path="/herds/vaccinations"
          locale={locale}
          text={t(
            "تقويم تطعيم الماشية الموسمي في السودان (قبل الخريف والشتاء) على سوداقري:",
            "Sudan seasonal livestock vaccination calendar on Sudagri:",
          )}
        />
        <div className="flex flex-wrap gap-4 text-sm font-bold">
          <Link href="/herds" className="text-primary underline">
            {t("← دورات الإنتاج الحيواني", "← Livestock cycles")}
          </Link>
          <Link href="/market/bulletin" className="text-primary underline">
            {t("النشرة الزراعية اليومية ←", "Daily bulletin →")}
          </Link>
        </div>
      </div>
    </div>
  );
}
