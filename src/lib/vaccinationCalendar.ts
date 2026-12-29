import { tr, type Locale } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

/**
 * تقويم تطعيم الماشية الموسمي في السودان (البند ٢١٣).
 *
 * Seasonal preventive vaccination calendar compiled from official FAO Sudan animal
 * health bulletins, WOAH terrestrial disease profiles, and Sudan Federal Ministry
 * of Animal Resources seasonal campaign windows.
 *
 * SAFETY RULE: This is an awareness & planning calendar only. It NEVER prescribes
 * vaccine dosages, routes, or drug brands — farmers must confirm exact schedules
 * and approved vaccines with their state veterinary unit or licensed veterinarian.
 */

export type LivestockSpecies = "cattle" | "sheep" | "goats" | "camels" | "poultry";

export type SudanSeasonWindow = "pre_rain" | "post_rain" | "winter" | "year_round";

export interface VaccinationItem {
  id: string;
  diseaseAr: string;
  diseaseEn: string;
  localNameAr: string;
  species: readonly LivestockSpecies[];
  window: SudanSeasonWindow;
  timingAr: string;
  timingEn: string;
  monthsAr: string;
  monthsEn: string;
  whyAr: string;
  whyEn: string;
  sourceAr: string;
  sourceEn: string;
  sourceUrl: string;
}

export const SPECIES_LABELS: Record<LivestockSpecies, { ar: string; en: string }> = {
  cattle: { ar: "الأبقار", en: "Cattle" },
  sheep: { ar: "الضأن", en: "Sheep" },
  goats: { ar: "الماعز", en: "Goats" },
  camels: { ar: "الإبل", en: "Camels" },
  poultry: { ar: "الدواجن", en: "Poultry" },
};

export const SEASON_LABELS: Record<SudanSeasonWindow, { ar: string; en: string }> = {
  pre_rain: { ar: "قبل الخريف", en: "Pre-rainy season" },
  post_rain: { ar: "بعد الخريف", en: "Post-rainy season" },
  winter: { ar: "الشتاء", en: "Winter" },
  year_round: { ar: "دوري / حسب الحملة", en: "Periodic / campaign-based" },
};

export const SUDAN_VACCINATION_CALENDAR: readonly VaccinationItem[] = [
  {
    id: "ppr",
    diseaseAr: "طاعون المجترات الصغيرة (PPR)",
    diseaseEn: "Peste des Petits Ruminants (PPR)",
    localNameAr: "الطاعون / أبو دميع",
    species: ["sheep", "goats"],
    window: "pre_rain",
    timingAr: "قبل بداية الخريف (وضمن حملات التطعيم القومية السنوية)",
    timingEn: "Before the rainy season (and during annual national campaigns)",
    monthsAr: "أبريل – يونيو",
    monthsEn: "April – June",
    whyAr: "أخطر أمراض الضأن والماعز في السودان؛ يسبب نفوقاً عالياً خاصة في الصغار ويؤثر على الصادر.",
    whyEn: "Major threat to sheep and goats in Sudan; causes high mortality especially in young stock and affects export readiness.",
    sourceAr: "الفاو والمنظمة العالمية لصحة الحيوان (برنامج استئصال PPR في السودان)",
    sourceEn: "FAO & WOAH (PPR Global Eradication Programme — Sudan)",
    sourceUrl: "https://www.fao.org/ppr/en/",
  },
  {
    id: "hs",
    diseaseAr: "التسمم الدموي (HS)",
    diseaseEn: "Haemorrhagic Septicaemia (HS)",
    localNameAr: "أبو لسان / التسمم الدموي",
    species: ["cattle"],
    window: "pre_rain",
    timingAr: "قبل هطول الأمطار وبداية الخريف مباشرة",
    timingEn: "Just before the onset of the rainy season",
    monthsAr: "مايو – يونيو",
    monthsEn: "May – June",
    whyAr: "تنتشر البكتيريا مع الرطوبة وتجمع القطعان حول الحفائر والمراعي المبتلة في الخريف.",
    whyEn: "Outbreaks spike with humidity and herd congregation around surface water (hafirs) and wet pastures.",
    sourceAr: "المنظمة العالمية لصحة الحيوان (WOAH) — دليل التسمم الدموي",
    sourceEn: "WOAH — Haemorrhagic Septicaemia Technical Disease Card",
    sourceUrl: "https://www.woah.org/en/disease/haemorrhagic-septicaemia/",
  },
  {
    id: "bq",
    diseaseAr: "الساق الأسود (Black Quarter)",
    diseaseEn: "Black Quarter (Blackleg)",
    localNameAr: "أبو زغيلة",
    species: ["cattle"],
    window: "pre_rain",
    timingAr: "قبل الخريف للعجول والأبقار الشابة في مناطق الرعي",
    timingEn: "Pre-rainy season for calves and young cattle in grazing belts",
    monthsAr: "أبريل – يونيو",
    monthsEn: "April – June",
    whyAr: "مرض حاد يصيب العجول السليمة غالباً عند تغير المراعي والتربة المبتلة، والوقاية بالتطعيم قبل الموسم هي الأنجع.",
    whyEn: "Acute disease often hitting healthy young cattle during seasonal pasture shifts; preventive vaccination ahead of rains is key.",
    sourceAr: "الفاو — دليل صحة الحيوان للرعاة في شرق أفريقيا والسودان",
    sourceEn: "FAO — Animal Health Manual for Pastoralists in East Africa & Sudan",
    sourceUrl: "https://www.fao.org/animal-health/en/",
  },
  {
    id: "anthrax",
    diseaseAr: "الجمرة الخبيثة (Anthrax)",
    diseaseEn: "Anthrax",
    localNameAr: "الحمى الفحمية / الجمرة",
    species: ["cattle", "sheep", "goats", "camels"],
    window: "pre_rain",
    timingAr: "قبل الخريف في المناطق التي سُجّلت بها إصابات سابقة",
    timingEn: "Before the rains in historically endemic grazing areas",
    monthsAr: "أبريل – يونيو",
    monthsEn: "April – June",
    whyAr: "تبقى الأبواغ في التربة لسنوات وتنشط مع الأمطار أو الرعي القريب من الأرض؛ كما أنه مرض مشترك مع الإنسان فيجب عدم فتح الجيفة وإبلاغ البيطري فوراً.",
    whyEn: "Spores persist in soil for years and emerge with rains or close grazing; it is zoonotic — never open carcasses and notify the vet immediately.",
    sourceAr: "المنظمة العالمية لصحة الحيوان (WOAH) والفاو — الجمرة الخبيثة",
    sourceEn: "WOAH & FAO — Anthrax in Animals",
    sourceUrl: "https://www.woah.org/en/disease/anthrax/",
  },
  {
    id: "cbpp",
    diseaseAr: "الالتهاب الرئوي البلوري الساري في الأبقار (CBPP)",
    diseaseEn: "Contagious Bovine Pleuropneumonia (CBPP)",
    localNameAr: "أبو قنيت",
    species: ["cattle"],
    window: "post_rain",
    timingAr: "ضمن الحملات السنوية (قبل الخريف أو بعده عند تجمع القطعان)",
    timingEn: "During annual campaigns (pre- or post-rains when herds gather)",
    monthsAr: "أكتوبر – ديسمبر أو مايو – يونيو",
    monthsEn: "October – December or May – June",
    whyAr: "مرض تنفسي شديد العدوى ينتقل عند اختلاط القطعان في المسارات والأسواق ويسبب خسائر كبيرة في الألبان واللحوم.",
    whyEn: "Highly contagious respiratory disease spreading where herds mix along stock routes and markets, causing heavy milk and meat losses.",
    sourceAr: "المنظمة العالمية لصحة الحيوان (WOAH) — CBPP",
    sourceEn: "WOAH — Contagious Bovine Pleuropneumonia",
    sourceUrl: "https://www.woah.org/en/disease/contagious-bovine-pleuropneumonia/",
  },
  {
    id: "sgp",
    diseaseAr: "جدري الضأن والماعز (Sheep & Goat Pox)",
    diseaseEn: "Sheep Pox and Goat Pox",
    localNameAr: "الجدري",
    species: ["sheep", "goats"],
    window: "winter",
    timingAr: "قبل دخول الشتاء وانخفاض درجات الحرارة",
    timingEn: "Ahead of winter and cooler nights",
    monthsAr: "أكتوبر – نوفمبر",
    monthsEn: "October – November",
    whyAr: "تزداد إصاباته في الأجواء الباردة وعند تجمع القطعان، ويؤدي إلى نفوق الصغار وتضرر الجلود والصادر.",
    whyEn: "Incidence rises in cooler weather and crowded pens, causing lamb/kid losses, hide damage, and export restrictions.",
    sourceAr: "المنظمة العالمية لصحة الحيوان (WOAH) — جدري الضأن والماعز",
    sourceEn: "WOAH — Sheep Pox and Goat Pox",
    sourceUrl: "https://www.woah.org/en/disease/sheep-pox-and-goat-pox/",
  },
  {
    id: "fmd",
    diseaseAr: "الحمى القلاعية (FMD)",
    diseaseEn: "Foot and Mouth Disease (FMD)",
    localNameAr: "أبو لسان / القلاعية",
    species: ["cattle", "sheep", "goats"],
    window: "year_round",
    timingAr: "وقائي دوري لمزارع الألبان والتسمين وبحسب العترة السائدة بالولاية",
    timingEn: "Periodic preventive schedule for dairy/feedlot farms matching local serotypes",
    monthsAr: "كل 6 أشهر أو حسب توجيه الولاية",
    monthsEn: "Every 6 months or per state vet guidance",
    whyAr: "يسبب انخفاضاً حاداً في إنتاج الحليب وفقدان الوزن وتعطيل حركة التصدير والأسواق.",
    whyEn: "Causes sharp drops in milk yield, weight loss, and market/export movement disruptions.",
    sourceAr: "الفاو وWOAH — الحمى القلاعية (EuFMD / GF-TADs)",
    sourceEn: "FAO & WOAH — Foot and Mouth Disease (GF-TADs)",
    sourceUrl: "https://www.woah.org/en/disease/foot-and-mouth-disease/",
  },
  {
    id: "newcastle",
    diseaseAr: "مرض النيوكاسل في الدواجن (Newcastle)",
    diseaseEn: "Newcastle Disease",
    localNameAr: "النيوكاسل / الشوطة",
    species: ["poultry"],
    window: "year_round",
    timingAr: "وقائي دوري للقطيع البلدي ومزارع اللاحم والبياض (خاصة قبل تغير الفصول)",
    timingEn: "Regular preventive vaccination for village and commercial flocks (especially before seasonal shifts)",
    monthsAr: "دوري طوال العام",
    monthsEn: "Year-round schedule",
    whyAr: "أبرز سبب للنفوق المفاجئ في الدجاج البلدي بالقرى السودانية ومزارع الدواجن.",
    whyEn: "Leading cause of sudden flock mortality in Sudanese village poultry and commercial farms.",
    sourceAr: "الفاو — دليل تطعيم الدواجن القروية ضد النيوكاسل",
    sourceEn: "FAO — Village Poultry Newcastle Disease Vaccination Guide",
    sourceUrl: "https://www.fao.org/poultry-production-products/en/",
  },
];

export function filterVaccinations(species?: LivestockSpecies | "all"): VaccinationItem[] {
  if (!species || species === "all") return [...SUDAN_VACCINATION_CALENDAR];
  return SUDAN_VACCINATION_CALENDAR.filter((item) => item.species.includes(species));
}

export function vaccinationSummaryText(locale: Locale = "ar"): string {
  const t = (ar: string, en: string) => tr(locale, ar, en);
  const lines: string[] = [
    t("💉 تقويم تطعيم الماشية الموسمي في السودان — سوداقري", "💉 Sudan Seasonal Livestock Vaccination Calendar — Sudagri"),
    "",
  ];
  for (const item of SUDAN_VACCINATION_CALENDAR) {
    lines.push(
      `• ${locale === "en" ? item.diseaseEn : item.diseaseAr} (${locale === "en" ? item.monthsEn : item.monthsAr})`,
    );
  }
  lines.push("");
  lines.push(
    t(
      "⚠️ هذا دليل توعوي فقط ولا يغني عن الطبيب البيطري أو الوحدة البيطرية بالولاية لتحديد اللقاح والجرعة.",
      "⚠️ Awareness guide only — always confirm exact vaccines and schedules with your local veterinary unit.",
    ),
  );
  lines.push(`🔗 ${SITE_URL}/herds/vaccinations`);
  return lines.join("\n");
}
