import assert from "node:assert/strict";
import {
  FAO29_CROPS,
  FAO29_SOURCE_URL,
  assessWaterQuality,
} from "../src/lib/waterQuality";

assert.ok(/^https:\/\//.test(FAO29_SOURCE_URL), "FAO-29 source URL must be HTTPS");
assert.ok(FAO29_CROPS.length >= 10, "Must include major Sudan-relevant FAO-29 crops");

// 1. Invalid inputs return null
assert.equal(assessWaterQuality({ value: -1, unit: "ec" }), null);
assert.equal(assessWaterQuality({ value: Number.NaN, unit: "tds" }), null);

// 2. FAO-29 Table 1 thresholds (ECw)
const clean = assessWaterQuality({ value: 0.5, unit: "ec", ph: 7.2, cropId: "onion" });
assert.ok(clean && clean.salinityLevel === "none" && clean.phStatus === "normal" && clean.cropFit === "ideal");

const moderate = assessWaterQuality({ value: 1.8, unit: "ec", ph: 8.7, cropId: "onion" });
assert.ok(moderate && moderate.salinityLevel === "moderate" && moderate.phStatus === "alkaline" && moderate.cropFit === "caution");
assert.ok(moderate.suitableAlternatives.some((c) => c.id === "sorghum" || c.id === "barley"), "Should suggest more tolerant crops");

const severe = assessWaterQuality({ value: 3.5, unit: "ec", ph: 5.9, cropId: "tomato" });
assert.ok(severe && severe.salinityLevel === "severe" && severe.phStatus === "acidic" && severe.cropFit === "high_risk");
assert.ok(severe.suitableAlternatives.some((c) => c.id === "barley" && c.ecw100 >= 3.5));

// 3. TDS to ECw conversion (640 mg/L per dS/m)
const fromTds = assessWaterQuality({ value: 640, unit: "tds", cropId: "sorghum" });
assert.ok(fromTds && fromTds.ecw === 1 && fromTds.tds === 640 && fromTds.salinityLevel === "moderate" && fromTds.cropFit === "ideal");

console.log("verify-water-quality: ok");
