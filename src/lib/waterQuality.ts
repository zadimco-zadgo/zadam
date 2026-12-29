/**
 * أداة فحص وتقييم جودة وملوحة مياه الري بمعيار الفاو (FAO-29) — البند ٢١٤.
 *
 * All thresholds and crop salt-tolerance figures come strictly from:
 * Ayers, R.S. & Westcot, D.W. (1985), "Water Quality for Agriculture",
 * FAO Irrigation and Drainage Paper 29 Rev. 1, Tables 1 & 4.
 * https://www.fao.org/4/t0234e/t0234e00.htm
 *
 * Crops not listed in FAO-29 Table 4 are intentionally omitted rather than estimated.
 */

export const FAO29_SOURCE_URL = "https://www.fao.org/4/t0234e/t0234e00.htm";
export const FAO29_TDS_FACTOR = 640; // mg/L per dS/m (standard FAO-29 conversion for EC < 5 dS/m)

export type WaterInputUnit = "ec" | "tds";
export type RestrictionLevel = "none" | "moderate" | "severe";
export type PhStatus = "normal" | "acidic" | "alkaline";
export type CropFit = "ideal" | "caution" | "high_risk";

export interface CropSalinityRule {
  id: string;
  nameAr: string;
  nameEn: string;
  /** Max irrigation water ECw (dS/m) for 100% yield potential (FAO-29 Table 4). */
  ecw100: number;
  /** Irrigation water ECw (dS/m) at 75% yield potential (FAO-29 Table 4). */
  ecw75: number;
  toleranceAr: string;
  toleranceEn: string;
}

/**
 * Sudan-relevant crops directly tabulated in FAO-29 Table 4 (Ayers & Westcot 1985).
 */
export const FAO29_CROPS: readonly CropSalinityRule[] = [
  { id: "barley", nameAr: "الشعير", nameEn: "Barley", ecw100: 5.3, ecw75: 8.7, toleranceAr: "متحمّل جداً", toleranceEn: "Tolerant" },
  { id: "cotton", nameAr: "القطن", nameEn: "Cotton", ecw100: 5.1, ecw75: 8.4, toleranceAr: "متحمّل جداً", toleranceEn: "Tolerant" },
  { id: "sorghum", nameAr: "الذرة الرفيعة", nameEn: "Sorghum", ecw100: 4.5, ecw75: 5.6, toleranceAr: "متوسط التحمّل", toleranceEn: "Moderately tolerant" },
  { id: "wheat", nameAr: "القمح", nameEn: "Wheat", ecw100: 4.0, ecw75: 6.3, toleranceAr: "متوسط التحمّل", toleranceEn: "Moderately tolerant" },
  { id: "date_palm", nameAr: "النخيل", nameEn: "Date Palm", ecw100: 2.7, ecw75: 7.3, toleranceAr: "متحمّل", toleranceEn: "Tolerant" },
  { id: "groundnut", nameAr: "الفول السوداني", nameEn: "Groundnut (Peanut)", ecw100: 2.1, ecw75: 2.7, toleranceAr: "متوسط الحساسية", toleranceEn: "Moderately sensitive" },
  { id: "tomato", nameAr: "الطماطم", nameEn: "Tomato", ecw100: 1.7, ecw75: 3.4, toleranceAr: "متوسط الحساسية", toleranceEn: "Moderately sensitive" },
  { id: "alfalfa", nameAr: "البرسيم الحجازي", nameEn: "Alfalfa", ecw100: 1.3, ecw75: 3.6, toleranceAr: "متوسط الحساسية", toleranceEn: "Moderately sensitive" },
  { id: "faba_bean", nameAr: "الفول المصري", nameEn: "Broad Bean (Faba Bean)", ecw100: 1.1, ecw75: 2.8, toleranceAr: "متوسط الحساسية", toleranceEn: "Moderately sensitive" },
  { id: "potato", nameAr: "البطاطس", nameEn: "Potato", ecw100: 1.1, ecw75: 2.5, toleranceAr: "متوسط الحساسية", toleranceEn: "Moderately sensitive" },
  { id: "citrus", nameAr: "الموالح (البرتقال/الليمون)", nameEn: "Citrus", ecw100: 1.1, ecw75: 2.2, toleranceAr: "حسّاس", toleranceEn: "Sensitive" },
  { id: "onion", nameAr: "البصل", nameEn: "Onion", ecw100: 0.8, ecw75: 1.8, toleranceAr: "حسّاس", toleranceEn: "Sensitive" },
];

export interface WaterQualityInput {
  value: number;
  unit: WaterInputUnit;
  ph?: number | null;
  cropId?: string | null;
}

export interface WaterQualityAssessment {
  ecw: number;
  tds: number;
  salinityLevel: RestrictionLevel;
  ph: number | null;
  phStatus: PhStatus | null;
  crop: CropSalinityRule | null;
  cropFit: CropFit | null;
  suitableAlternatives: CropSalinityRule[];
}

/**
 * Evaluates irrigation water salinity (ECw / TDS) and pH against FAO-29 Table 1 & Table 4.
 * Returns null if input value is invalid (NaN or negative). Pure.
 */
export function assessWaterQuality(input: WaterQualityInput): WaterQualityAssessment | null {
  if (!Number.isFinite(input.value) || input.value < 0) return null;

  const ecw =
    input.unit === "ec"
      ? Math.round(input.value * 100) / 100
      : Math.round((input.value / FAO29_TDS_FACTOR) * 100) / 100;
  const tds =
    input.unit === "tds"
      ? Math.round(input.value)
      : Math.round(input.value * FAO29_TDS_FACTOR);

  // FAO-29 Table 1 general salinity thresholds
  const salinityLevel: RestrictionLevel =
    ecw < 0.7 ? "none" : ecw <= 3.0 ? "moderate" : "severe";

  // FAO-29 Table 1 normal pH range: 6.5 - 8.4
  let ph: number | null = null;
  let phStatus: PhStatus | null = null;
  if (input.ph !== null && input.ph !== undefined && Number.isFinite(input.ph) && input.ph >= 0 && input.ph <= 14) {
    ph = Math.round(input.ph * 10) / 10;
    phStatus = ph < 6.5 ? "acidic" : ph > 8.4 ? "alkaline" : "normal";
  }

  const crop = input.cropId ? FAO29_CROPS.find((c) => c.id === input.cropId) ?? null : null;
  let cropFit: CropFit | null = null;
  if (crop) {
    cropFit = ecw <= crop.ecw100 ? "ideal" : ecw <= crop.ecw75 ? "caution" : "high_risk";
  }

  // Suggest FAO-29 crops that achieve 100% yield potential at this ECw
  const suitableAlternatives = FAO29_CROPS.filter(
    (c) => c.ecw100 >= ecw && c.id !== crop?.id,
  ).slice(0, 5);

  return {
    ecw,
    tds,
    salinityLevel,
    ph,
    phStatus,
    crop,
    cropFit,
    suitableAlternatives,
  };
}
