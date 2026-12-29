"use client";

import { useState } from "react";
import { tr, type Locale } from "@/lib/i18n";
import {
  SEASON_LABELS,
  SPECIES_LABELS,
  filterVaccinations,
  type LivestockSpecies,
} from "@/lib/vaccinationCalendar";

const SPECIES_TABS: readonly (LivestockSpecies | "all")[] = [
  "all",
  "cattle",
  "sheep",
  "goats",
  "camels",
  "poultry",
];

export default function VaccinationCalendarView({ locale }: { locale: Locale }) {
  const [selected, setSelected] = useState<LivestockSpecies | "all">("all");
  const en = locale === "en";
  const t = (ar: string, enText: string) => tr(locale, ar, enText);

  const items = filterVaccinations(selected);

  return (
    <div>
      {/* Species filter pills */}
      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label={t("تصفية حسب نوع الثروة الحيوانية", "Filter by livestock species")}>
        {SPECIES_TABS.map((sp) => {
          const active = selected === sp;
          const label =
            sp === "all"
              ? t("الكل", "All")
              : en
                ? SPECIES_LABELS[sp].en
                : SPECIES_LABELS[sp].ar;
          return (
            <button
              key={sp}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelected(sp)}
              className={`rounded-full px-4 py-1.5 text-sm font-bold transition ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-surface text-foreground hover:bg-surface/80"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Vaccination cards */}
      <div className="space-y-4">
        {items.map((item) => (
          <article
            key={item.id}
            className="rounded-xl border border-border bg-surface p-5 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold">
                  {en ? item.diseaseEn : item.diseaseAr}
                </h2>
                {!en && (
                  <p className="text-xs font-medium text-muted">
                    الاسم الدارج: {item.localNameAr}
                  </p>
                )}
              </div>
              <span className="rounded-full bg-leaf/10 px-3 py-1 text-xs font-bold text-leaf">
                {en ? SEASON_LABELS[item.window].en : SEASON_LABELS[item.window].ar}
                {" · "}
                {en ? item.monthsEn : item.monthsAr}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {item.species.map((sp) => (
                <span
                  key={sp}
                  className="rounded-full border border-border bg-background px-2.5 py-0.5 text-xs font-medium"
                >
                  {en ? SPECIES_LABELS[sp].en : SPECIES_LABELS[sp].ar}
                </span>
              ))}
            </div>

            <p className="mt-3 text-sm leading-relaxed text-foreground">
              <strong>{t("التوقيت الموصى به:", "Recommended timing:")}</strong>{" "}
              {en ? item.timingEn : item.timingAr}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              {en ? item.whyEn : item.whyAr}
            </p>

            <div className="mt-3 border-t border-border pt-2.5 text-xs text-muted">
              {t("المصدر:", "Source:")}{" "}
              <a
                href={item.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-foreground"
              >
                {en ? item.sourceEn : item.sourceAr}
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
