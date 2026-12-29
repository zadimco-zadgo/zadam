import assert from "node:assert/strict";
import {
  SPECIES_LABELS,
  SUDAN_VACCINATION_CALENDAR,
  filterVaccinations,
  vaccinationSummaryText,
  type LivestockSpecies,
} from "../src/lib/vaccinationCalendar";

assert.ok(SUDAN_VACCINATION_CALENDAR.length >= 7, "Calendar must cover major Sudan livestock diseases");

const ids = new Set<string>();
const forbiddenDosagePattern = /\b(\d+\s*(ml|cc|mg|g)|مل\s*للكيلو|سم3)\b/i;

for (const item of SUDAN_VACCINATION_CALENDAR) {
  assert.ok(!ids.has(item.id), `Duplicate vaccination id: ${item.id}`);
  ids.add(item.id);
  assert.ok(item.diseaseAr.trim().length > 0 && item.diseaseEn.trim().length > 0, `Missing disease title on ${item.id}`);
  assert.ok(item.timingAr.trim().length > 0 && item.timingEn.trim().length > 0, `Missing timing on ${item.id}`);
  assert.ok(item.monthsAr.trim().length > 0 && item.monthsEn.trim().length > 0, `Missing months on ${item.id}`);
  assert.ok(item.whyAr.trim().length > 0 && item.whyEn.trim().length > 0, `Missing explanation on ${item.id}`);
  assert.ok(item.species.length > 0, `No species listed on ${item.id}`);
  for (const sp of item.species) {
    assert.ok(sp in SPECIES_LABELS, `Unknown species ${sp} on ${item.id}`);
  }
  assert.ok(/^https:\/\//.test(item.sourceUrl), `Official HTTPS source URL required on ${item.id}`);

  const allText = `${item.timingAr} ${item.timingEn} ${item.whyAr} ${item.whyEn}`;
  assert.equal(
    forbiddenDosagePattern.test(allText),
    false,
    `Calendar item ${item.id} must never prescribe dosages`,
  );
}

// Filter checks
assert.equal(filterVaccinations("all").length, SUDAN_VACCINATION_CALENDAR.length);
const allSpecies: LivestockSpecies[] = ["cattle", "sheep", "goats", "camels", "poultry"];
for (const sp of allSpecies) {
  const list = filterVaccinations(sp);
  assert.ok(list.length > 0, `Species ${sp} must have at least one vaccination entry`);
  assert.ok(list.every((i) => i.species.includes(sp)), `Filter mismatch for ${sp}`);
}

// Summary text checks (bilingual + disclaimer + link)
const arSummary = vaccinationSummaryText("ar");
assert.ok(arSummary.includes("تقويم تطعيم الماشية") && arSummary.includes("الطبيب البيطري") && arSummary.includes("/herds/vaccinations"));

const enSummary = vaccinationSummaryText("en");
assert.ok(enSummary.includes("Vaccination Calendar") && enSummary.includes("veterinary unit") && enSummary.includes("/herds/vaccinations"));

console.log("verify-vaccination-calendar: ok");
