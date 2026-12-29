"use client";

import { useState } from "react";
import { tr, type Locale } from "@/lib/i18n";
import {
  FAO29_CROPS,
  FAO29_SOURCE_URL,
  assessWaterQuality,
  type WaterInputUnit,
} from "@/lib/waterQuality";

export default function WaterQualityCalculator({ locale }: { locale: Locale }) {
  const en = locale === "en";
  const t = (ar: string, enText: string) => tr(locale, ar, enText);

  const [unit, setUnit] = useState<WaterInputUnit>("ec");
  const [valueStr, setValueStr] = useState<string>("1.2");
  const [phStr, setPhStr] = useState<string>("7.4");
  const [cropId, setCropId] = useState<string>("sorghum");

  const parsedValue = valueStr.trim() === "" ? NaN : Number(valueStr);
  const parsedPh = phStr.trim() === "" ? null : Number(phStr);

  const result = assessWaterQuality({
    value: parsedValue,
    unit,
    ph: parsedPh,
    cropId,
  });

  const badgeStyle =
    result?.salinityLevel === "none"
      ? "border-leaf/40 bg-leaf/10 text-leaf"
      : result?.salinityLevel === "moderate"
        ? "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400"
        : "border-danger/40 bg-danger/10 text-danger";

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Measurement unit */}
          <div>
            <label className="mb-1.5 block text-sm font-bold">
              {t("وحدة قياس الملوحة في الفحص", "Salinity measurement unit")}
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setUnit("ec");
                  setValueStr("1.2");
                }}
                className={`flex-1 rounded-lg border px-3 py-2 text-sm font-bold transition ${
                  unit === "ec"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background hover:bg-surface"
                }`}
              >
                EC (dS/m)
              </button>
              <button
                type="button"
                onClick={() => {
                  setUnit("tds");
                  setValueStr("750");
                }}
                className={`flex-1 rounded-lg border px-3 py-2 text-sm font-bold transition ${
                  unit === "tds"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background hover:bg-surface"
                }`}
              >
                TDS (ppm / mg/L)
              </button>
            </div>
          </div>

          {/* Salinity value */}
          <div>
            <label htmlFor="wq-salinity" className="mb-1.5 block text-sm font-bold">
              {unit === "ec"
                ? t("قراءة الملوحة الكهربائية (dS/m)", "Electrical conductivity ECw (dS/m)")
                : t("الأملاح الذائبة الكلية (ppm أو mg/L)", "Total dissolved solids TDS (mg/L)")}
            </label>
            <input
              id="wq-salinity"
              type="number"
              min="0"
              step={unit === "ec" ? "0.1" : "50"}
              dir="ltr"
              value={valueStr}
              onChange={(e) => setValueStr(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-bold"
              placeholder={unit === "ec" ? "e.g. 1.2" : "e.g. 750"}
            />
          </div>

          {/* pH input */}
          <div>
            <label htmlFor="wq-ph" className="mb-1.5 block text-sm font-bold">
              {t("درجة الحموضة pH (اختياري)", "Water pH (optional)")}
            </label>
            <input
              id="wq-ph"
              type="number"
              min="0"
              max="14"
              step="0.1"
              dir="ltr"
              value={phStr}
              onChange={(e) => setPhStr(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-bold"
              placeholder="6.5 – 8.4"
            />
          </div>

          {/* Crop selector */}
          <div>
            <label htmlFor="wq-crop" className="mb-1.5 block text-sm font-bold">
              {t("المحصول المستهدف", "Target crop")}
            </label>
            <select
              id="wq-crop"
              value={cropId}
              onChange={(e) => setCropId(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-bold"
            >
              {FAO29_CROPS.map((c) => (
                <option key={c.id} value={c.id}>
                  {en ? c.nameEn : c.nameAr}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {result ? (
        <div className="space-y-4">
          {/* Overall verdict card */}
          <div className={`rounded-2xl border p-5 ${badgeStyle}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-black">
                {result.salinityLevel === "none"
                  ? t("ماء ممتاز للري — لا توجد قيود ملوحة", "Excellent irrigation water — no salinity restriction")
                  : result.salinityLevel === "moderate"
                    ? t("ماء متوسط الملوحة — يصلح للري بقيود واحتياطات", "Slight to moderate salinity — usable with management")
                    : t("ملوحة مرتفعة جداً — قيود شديدة على الري", "Severe salinity — high risk for irrigation")}
              </h2>
              <span className="rounded-full border border-current px-3 py-0.5 text-xs font-bold" dir="ltr">
                ECw {result.ecw} dS/m ≈ {result.tds} mg/L
              </span>
            </div>

            <p className="mt-2 text-sm leading-relaxed text-foreground">
              {result.salinityLevel === "none"
                ? t(
                    "الملوحة أقل من 0.7 dS/m (أقل من 450 ppm)، وهو النطاق الآمن لمعظم المحاصيل الزراعية بمعيار الفاو (FAO-29).",
                    "Salinity is below 0.7 dS/m (< 450 mg/L), within the unrestricted range for most crops under FAO-29.",
                  )
                : result.salinityLevel === "moderate"
                  ? t(
                      "الملوحة بين 0.7 و3.0 dS/m: يُنصح باختيار محاصيل تتحمل الملوحة، وضمان صرف جيد للتربة، وإعطاء ريات غسيل للأملاح بشكل دوري.",
                      "Salinity is between 0.7 and 3.0 dS/m: choose salt-tolerant crops, ensure good soil drainage, and apply periodic leaching irrigations.",
                    )
                  : t(
                      "الملوحة أعلى من 3.0 dS/m (أكثر من 2000 ppm): لا يُنصح بالري المباشر إلا لمحاصيل عالية التحمّل (مثل الشعير والقطن والنخيل) مع تربة جيدة الصرف وإشراف فني.",
                      "Salinity exceeds 3.0 dS/m (> 2000 mg/L): avoid direct irrigation except for highly salt-tolerant crops (e.g., barley, cotton, date palm) on well-drained soils with technical guidance.",
                    )}
            </p>
          </div>

          {/* Crop-specific compatibility */}
          {result.crop && result.cropFit && (
            <div className="rounded-2xl border border-border bg-surface p-5">
              <h3 className="text-base font-bold">
                {t(
                  `ملاءمة الماء لمحصول ${result.crop.nameAr}`,
                  `Suitability for ${result.crop.nameEn}`,
                )}
              </h3>
              <p className="mt-2 text-sm leading-relaxed">
                {result.cropFit === "ideal"
                  ? t(
                      `✅ مناسب جداً: يتحمّل ${result.crop.nameAr} ملوحة مياه حتى ${result.crop.ecw100} dS/m دون نقص متوقع في الإنتاجية (معيار FAO-29).`,
                      `✅ Well suited: ${result.crop.nameEn} tolerates water salinity up to ${result.crop.ecw100} dS/m for full yield potential (FAO-29).`,
                    )
                  : result.cropFit === "caution"
                    ? t(
                        `⚠️ يصلح مع احتياط: ملوحة الماء (${result.ecw} dS/m) تتجاوز حد الإنتاج الكامل (${result.crop.ecw100} dS/m) وقد تخفض الإنتاج حتى ~25% عند ${result.crop.ecw75} dS/m. يُنصح بريات غسيل وصرف جيد.`,
                        `⚠️ Usable with caution: water ECw (${result.ecw} dS/m) exceeds the 100% yield threshold (${result.crop.ecw100} dS/m) and approaches 25% yield loss at ${result.crop.ecw75} dS/m. Apply leaching and ensure drainage.`,
                      )
                    : t(
                        `❌ خطر مرتفع على المحصول: ملوحة الماء (${result.ecw} dS/m) تتجاوز حد فقدان 25% من إنتاج ${result.crop.nameAr} (${result.crop.ecw75} dS/m). يُفضل تغيير المحصول أو خلط الماء بمصدر أعذب.`,
                        `❌ High risk: water ECw (${result.ecw} dS/m) exceeds the 75% yield potential mark (${result.crop.ecw75} dS/m) for ${result.crop.nameEn}. Consider switching crops or blending with fresher water.`,
                      )}
              </p>

              {result.cropFit !== "ideal" && result.suitableAlternatives.length > 0 && (
                <div className="mt-3 rounded-xl border border-border bg-background p-3 text-sm">
                  <strong className="block mb-1">
                    {t("محاصيل بديلة تتحمل هذه الملوحة بشكل أفضل:", "More salt-tolerant crop alternatives at this level:")}
                  </strong>
                  <div className="flex flex-wrap gap-2">
                    {result.suitableAlternatives.map((alt) => (
                      <span
                        key={alt.id}
                        className="rounded-full bg-leaf/10 px-3 py-1 text-xs font-bold text-leaf"
                      >
                        {en ? alt.nameEn : alt.nameAr} (≤ {alt.ecw100} dS/m)
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* pH evaluation */}
          {result.ph !== null && result.phStatus && (
            <div className="rounded-2xl border border-border bg-surface p-5 text-sm">
              <h3 className="text-base font-bold">
                {t("تقييم درجة الحموضة (pH)", "pH assessment")}
              </h3>
              <p className="mt-1.5 leading-relaxed text-muted">
                {result.phStatus === "normal"
                  ? t(
                      `✅ درجة الحموضة (${result.ph}) ضمن النطاق الطبيعي لمياه الري في معيار الفاو (6.5 إلى 8.4).`,
                      `✅ Water pH (${result.ph}) is within the normal FAO-29 irrigation range (6.5 – 8.4).`,
                    )
                  : result.phStatus === "acidic"
                    ? t(
                        `⚠️ الماء حامضي (${result.ph} — أقل من 6.5): قد يسبب تآكل المواسير والمضخات ويحتاج مراجعة مختبر التربة قبل التسميد.`,
                        `⚠️ Acidic water (${result.ph} < 6.5): may corrode pipes/pumps and affect nutrient balance; verify with a soil lab.`,
                      )
                    : t(
                        `⚠️ الماء قلوي (${result.ph} — أعلى من 8.4): قد يسبب ترسّب الكربونات وانسداد النقاطات وضعف امتصاص العناصر الصغرى (الحديد والزنك).`,
                        `⚠️ Alkaline water (${result.ph} > 8.4): may cause carbonate scaling, drip emitter clogging, and micronutrient lockup.`,
                      )}
              </p>
            </div>
          )}

          <p className="text-xs text-muted">
            {t("المرجع العلمي:", "Scientific reference:")}{" "}
            <a
              href={FAO29_SOURCE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground"
            >
              {t(
                "منظمة الأغذية والزراعة (الفاو) — نشرة الري والصرف رقم 29 (Ayers & Westcot)",
                "FAO Irrigation and Drainage Paper 29 Rev. 1 (Ayers & Westcot)",
              )}
            </a>
          </p>
        </div>
      ) : (
        <p className="rounded-xl border border-border bg-surface p-4 text-sm text-muted">
          {t("أدخل قيمة ملوحة صحيحة (صفر فأكثر) لعرض التقييم.", "Enter a valid non-negative salinity reading to view the assessment.")}
        </p>
      )}
    </div>
  );
}
