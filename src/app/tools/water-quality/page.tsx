import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import ShareWhatsApp from "@/components/ShareWhatsApp";
import WaterQualityCalculator from "@/components/tools/WaterQualityCalculator";
import { getLocale } from "@/lib/locale";
import { tr } from "@/lib/i18n";

export async function generateMetadata() {
  const locale = await getLocale();
  return {
    title: tr(locale, "فحص جودة وملوحة مياه الري | سوداقري", "Irrigation water quality & salinity test | Sudagri"),
    description: tr(
      locale,
      "أدخل قراءة الملوحة (EC أو TDS) ودرجة الحموضة (pH) لتعرف فوراً مدى ملاءمة مياه البئر أو الترعة لمحصولك بمعيار منظمة الأغذية والزراعة (FAO-29).",
      "Enter salinity (EC or TDS) and pH readings to check irrigation water suitability for your crop using the FAO-29 standard.",
    ),
  };
}

export default async function WaterQualityPage() {
  const locale = await getLocale();
  const t = (ar: string, en: string) => tr(locale, ar, en);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <PageHeader
        eyebrow={t("الأدوات الزراعية · المياه", "Agricultural tools · Water")}
        title={t("فحص جودة وملوحة مياه الري", "Irrigation Water Quality & Salinity Test")}
      >
        <p>
          {t(
            "أدخل قراءة الملوحة من جهاز القياس اليدوي أو ورقة فحص المختبر، واختر محصولك لتعرف مدى صلاحية ماء البئر أو الترعة للري والبدائل الأنسب بمعيار الفاو (FAO-29).",
            "Enter your salinity reading from a handheld meter or lab sheet and select your crop to evaluate irrigation suitability and tolerant alternatives using FAO-29.",
          )}
        </p>
      </PageHeader>

      <WaterQualityCalculator locale={locale} />

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
        <ShareWhatsApp
          path="/tools/water-quality"
          locale={locale}
          text={t(
            "افحص ملوحة وحموضة مياه البئر أو الري ومدى ملاءمتها لمحصولك مجاناً على سوداقري:",
            "Check your irrigation water salinity and crop suitability on Sudagri:",
          )}
        />
        <Link href="/tools/water" className="text-sm font-bold text-primary underline">
          {t("← حاسبة الاحتياج المائي (FAO-56)", "← Water requirement calculator (FAO-56)")}
        </Link>
      </div>
    </div>
  );
}
