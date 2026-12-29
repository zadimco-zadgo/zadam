import { ageInDays, type FxReference } from "@/lib/fxRates";
import { tr, type Locale } from "@/lib/i18n";
import {
  BOURSE_QUIET_DAYS,
  UNIT_NAME,
  cropName,
  latest,
  money,
  type MarketPrices,
  type PriceSeries,
  type WfpMonthly,
} from "@/lib/marketPrices";
import type { LocustSighting } from "@/lib/locust";
import type { DiseaseEvent } from "@/lib/animalDisease";
import { SITE_URL } from "@/lib/site";

/**
 * النشرة الزراعيّة اليوميّة الجاهزة لواتساب وتيليجرام والإذاعات المحليّة (البند ٢١٢).
 *
 * Designed for Sudan's low-bandwidth reality: plain UTF-8 text, zero heavy assets,
 * every number tied to its unit and date, and honest about quiet bourses or missing feeds.
 */

export interface BulletinInput {
  locale: Locale;
  now?: Date;
  data: MarketPrices | null;
  crops: string[];
  byCrop: Map<string, PriceSeries[]>;
  quiet: boolean;
  fx: FxReference | null;
  wfp: WfpMonthly | null;
  locusts: LocustSighting[];
  diseases: DiseaseEvent[];
}

const MAX_CROPS_IN_BULLETIN = 6;
const MAX_ALERTS_IN_BULLETIN = 3;

function formatIsoDay(iso: string, locale: Locale): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString(
    locale === "en" ? "en-GB" : "ar-SD-u-nu-latn",
    { day: "numeric", month: "long", year: "numeric" },
  );
}

/**
 * Builds the full WhatsApp / Telegram / Radio agricultural bulletin as plain text.
 * Pure function so both `/market/bulletin` and `/api/telegram/webhook` output the exact same text.
 */
export function buildDailyBulletin(input: BulletinInput): string {
  const { locale, data, crops, byCrop, quiet, fx, wfp, locusts, diseases } = input;
  const now = input.now ?? new Date();
  const en = locale === "en";
  const t = (ar: string, enText: string) => tr(locale, ar, enText);
  const todayIso = now.toISOString().slice(0, 10);

  const lines: string[] = [];

  lines.push(t("🌾 النشرة الزراعية اليومية — سوداقري", "🌾 Daily Agricultural Bulletin — Sudagri"));
  lines.push(`📅 ${formatIsoDay(todayIso, locale)}`);
  lines.push("");

  // 1) Exchange rate (bank & parallel)
  if (fx) {
    lines.push(t("💱 سعر الدولار المرجعي:", "💱 Reference USD exchange rate:"));
    lines.push(
      t(
        `• بنك الخرطوم (بيع): ${money(fx.bank.sell)} جنيه (${fx.bank.date})`,
        `• Bank of Khartoum (sell): ${money(fx.bank.sell)} SDG (${fx.bank.date})`,
      ),
    );
    lines.push(
      t(
        `• السوق الموازي (بيع): ${money(fx.parallel.sell)} جنيه (${fx.parallel.date})`,
        `• Parallel market (sell): ${money(fx.parallel.sell)} SDG (${fx.parallel.date})`,
      ),
    );
    lines.push("");
  }

  // 2) Crop prices (bourse or WFP monthly when quiet)
  lines.push(t("📊 أسعار المحاصيل:", "📊 Crop prices:"));
  if (quiet) {
    lines.push(
      t(
        `• البورصات هادئة منذ أكثر من ${BOURSE_QUIET_DAYS} أيام — راجع المرجع الشهري أدناه وتحقق قبل البيع.`,
        `• Bourses have been quiet for over ${BOURSE_QUIET_DAYS} days — see the monthly reference below and verify before trading.`,
      ),
    );
  }

  if (data && crops.length > 0) {
    const shown = crops.slice(0, MAX_CROPS_IN_BULLETIN);
    for (const crop of shown) {
      const list = byCrop.get(crop) ?? [];
      if (list.length === 0) continue;
      // Pick the freshest series for this crop
      const sorted = [...list].sort((a, b) => latest(b).last.date.localeCompare(latest(a).last.date));
      const s = sorted[0];
      const market = data.markets[s.market];
      const { last, changePct } = latest(s);
      const unitLabel = en ? UNIT_NAME[s.unit].en : UNIT_NAME[s.unit].ar;
      const marketLabel = market ? (en ? market.name_en : market.name_ar) : s.market;
      const delta =
        changePct !== null && changePct !== 0
          ? ` (${changePct > 0 ? "+" : ""}${money(changePct, 1)}%)`
          : "";
      const age = ageInDays(last.date, now);
      const ageNote = age > BOURSE_QUIET_DAYS ? t(` [منذ ${age} يوماً]`, ` [${age}d ago]`) : "";
      lines.push(
        `• ${cropName(crop, locale)} (${marketLabel}): ${money(last.price)} ${t("جنيه", "SDG")} / ${unitLabel}${delta} — ${last.date}${ageNote}`,
      );
    }
  } else {
    lines.push(
      t(
        "• لا تتوفر نشرة بورصة منشورة حالياً.",
        "• No published bourse bulletin is currently available.",
      ),
    );
  }

  if (wfp) {
    lines.push(
      t(
        `• مرجع برنامج الأغذية العالمي (${wfp.month}): الذرة بالتجزئة ${money(wfp.sorghumRetailPerKg.national.price)} جنيه/كجم (متوسط وطني).`,
        `• WFP reference (${wfp.month}): retail sorghum ${money(wfp.sorghumRetailPerKg.national.price)} SDG/kg (national average).`,
      ),
    );
  }
  lines.push("");

  // 3) Field & livestock alerts (Sudan only)
  const sudanLocusts = locusts.filter((s) => s.country.toLowerCase() === "sudan");
  const sudanDiseases = diseases.filter((e) => e.country.toLowerCase() === "sudan");

  lines.push(t("🚨 تنبيهات الحقل والقطيع (السودان):", "🚨 Field & livestock watch (Sudan):"));
  if (sudanLocusts.length === 0) {
    lines.push(
      t(
        "• الجراد الصحراوي: لا توجد مشاهدات مسجلة في السودان خلال آخر 30 يوماً لدى الفاو.",
        "• Desert locust: no sightings recorded in Sudan over the last 30 days on FAO.",
      ),
    );
  } else {
    const places = [...new Set(sudanLocusts.map((s) => s.place).filter(Boolean))].slice(0, MAX_ALERTS_IN_BULLETIN);
    lines.push(
      t(
        `• الجراد الصحراوي: ${sudanLocusts.length} مشاهدة في السودان (آخرها ${sudanLocusts[0].date}${places.length ? ` — ${places.join("، ")}` : ""}).`,
        `• Desert locust: ${sudanLocusts.length} sightings in Sudan (latest ${sudanLocusts[0].date}${places.length ? ` — ${places.join(", ")}` : ""}).`,
      ),
    );
  }

  if (sudanDiseases.length === 0) {
    lines.push(
      t(
        "• أمراض الماشية: لا توجد بلاغات سودانية حديثة مسجلة لدى نظام الفاو (EMPRES-i).",
        "• Livestock diseases: no recent Sudan reports recorded on FAO EMPRES-i.",
      ),
    );
  } else {
    const top = sudanDiseases.slice(0, MAX_ALERTS_IN_BULLETIN);
    for (const d of top) {
      const place = d.state || d.locality || t("السودان", "Sudan");
      lines.push(
        t(
          `• بلاغ بيطري: ${d.disease} — ${place} (${d.date}). راجع الوحدة البيطرية المحلية.`,
          `• Vet report: ${d.disease} — ${place} (${d.date}). Check with your local veterinary unit.`,
        ),
      );
    }
  }
  lines.push("");

  // 4) Footer & link
  lines.push(
    t(
      "ℹ️ الأرقام من مصادرها الرسمية المعلنة، تحقّق من السوق المحلي قبل البيع والشراء.",
      "ℹ️ Figures are from published official sources; verify locally before trading.",
    ),
  );
  lines.push(`🔗 ${SITE_URL}/market/bulletin`);

  return lines.join("\n");
}

/**
 * Compact price-only summary for quick Telegram `/prices` replies.
 */
export function buildPricesSummary(input: Pick<BulletinInput, "locale" | "data" | "crops" | "byCrop" | "fx" | "wfp">): string {
  const { locale, data, crops, byCrop, fx, wfp } = input;
  const en = locale === "en";
  const t = (ar: string, enText: string) => tr(locale, ar, enText);
  const lines: string[] = [t("📊 أحدث أسعار السوق — سوداقري", "📊 Latest market prices — Sudagri")];

  if (fx) {
    lines.push(
      t(
        `💱 الدولار: البنك ${money(fx.bank.sell)} | الموازي ${money(fx.parallel.sell)} جنيه`,
        `💱 USD: Bank ${money(fx.bank.sell)} | Parallel ${money(fx.parallel.sell)} SDG`,
      ),
    );
  }

  if (data && crops.length > 0) {
    for (const crop of crops.slice(0, MAX_CROPS_IN_BULLETIN)) {
      const list = byCrop.get(crop) ?? [];
      if (!list.length) continue;
      const s = [...list].sort((a, b) => latest(b).last.date.localeCompare(latest(a).last.date))[0];
      const { last } = latest(s);
      const unitLabel = en ? UNIT_NAME[s.unit].en : UNIT_NAME[s.unit].ar;
      lines.push(`• ${cropName(crop, locale)}: ${money(last.price)} ${t("جنيه", "SDG")} / ${unitLabel} (${last.date})`);
    }
  }

  if (wfp) {
    lines.push(
      t(
        `• ذرة WFP (${wfp.month}): ${money(wfp.sorghumRetailPerKg.national.price)} جنيه/كجم`,
        `• WFP sorghum (${wfp.month}): ${money(wfp.sorghumRetailPerKg.national.price)} SDG/kg`,
      ),
    );
  }

  lines.push(`🔗 ${SITE_URL}/market`);
  return lines.join("\n");
}
