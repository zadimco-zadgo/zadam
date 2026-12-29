import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildDailyBulletin, buildPricesSummary } from "../src/lib/bulletin";
import {
  classifyTelegramCommand,
  parseTelegramUpdate,
  telegramSecretMatches,
  telegramWelcomeText,
  truncateForTelegram,
} from "../src/lib/telegramBot";
import type { MarketPrices, PriceSeries } from "../src/lib/marketPrices";

const sampleSeries: PriceSeries = {
  crop: "sesame",
  market: "gedaref",
  unit: "qintar",
  history: [
    { date: "2026-12-10", price: 110000, source: "https://example.com/1" },
    { date: "2026-12-28", price: 121000, source: "https://example.com/2" },
  ],
};

const sampleData: MarketPrices = {
  checked: "2026-12-29",
  markets: {
    gedaref: {
      name_ar: "القضارف",
      name_en: "Gedaref",
      bourse_ar: "بورصة القضارف",
      bourse_en: "Gedaref Bourse",
    },
  },
  series: [sampleSeries],
};

const byCrop = new Map<string, PriceSeries[]>([["sesame", [sampleSeries]]]);

// 1. Arabic bulletin with real prices + Sudan-only alert filtering
const arBulletin = buildDailyBulletin({
  locale: "ar",
  now: new Date("2026-12-29T12:00:00Z"),
  data: sampleData,
  crops: ["sesame"],
  byCrop,
  quiet: false,
  fx: {
    bank: {
      name_ar: "بنك الخرطوم",
      name_en: "Bank of Khartoum",
      buy: 2000,
      sell: 2050,
      date: "2026-12-29",
      source: "https://example.com/bok",
    },
    parallel: { buy: 2550, sell: 2600, date: "2026-12-29", source: "https://example.com/par" },
  },
  wfp: {
    report: "WFP Sudan",
    source: "https://example.com/wfp",
    month: "2026-11",
    gedarefAuction: {
      arrivalsTonnes: 1200,
      arrivalsVsLastMonthPct: 5,
      priceVsLastMonthPct: -2,
      priceVsLastYearPct: 12,
    },
    sorghumRetailPerKg: {
      national: { price: 1850, lastMonth: 1800 },
      northKordofan: { price: 2100, lastMonth: 2050 },
    },
  },
  locusts: [
    { category: "SWARM", lat: 19.5, lng: 37.2, date: "2026-12-25", place: "Red Sea", country: "Sudan" },
    { category: "SWARM", lat: 15.0, lng: 39.0, date: "2026-12-24", place: "Massawa", country: "Eritrea" },
  ],
  diseases: [
    {
      id: "1",
      disease: "PPR",
      lat: 14.0,
      lng: 35.3,
      locality: "Gedaref",
      country: "Sudan",
      date: "2026-12-20",
      species: "Sheep",
      status: "Confirmed",
      source: "WOAH",
      state: "القضارف",
    },
    {
      id: "2",
      disease: "FMD",
      lat: 30.0,
      lng: 31.2,
      locality: "Cairo",
      country: "Egypt",
      date: "2026-12-21",
      species: "Cattle",
      status: "Confirmed",
      source: "WOAH",
      state: null,
    },
  ],
});

assert.ok(arBulletin.includes("النشرة الزراعية اليومية"), "Arabic bulletin must have Arabic title");
assert.ok(arBulletin.includes("121,000"), "Arabic bulletin must include sesame price");
assert.ok(arBulletin.includes("2,050"), "Arabic bulletin must include bank FX rate");
assert.ok(arBulletin.includes("1 مشاهدة في السودان"), "Must count Sudan locusts only");
assert.ok(!arBulletin.includes("Massawa"), "Must exclude non-Sudan locust sightings");
assert.ok(arBulletin.includes("القضارف"), "Must include Sudan disease alert");
assert.ok(!arBulletin.includes("Cairo"), "Must exclude non-Sudan disease events");
assert.ok(arBulletin.includes("/market/bulletin"), "Must include bulletin link");

// 2. English bulletin with quiet bourse & empty feeds (no invented numbers)
const enBulletin = buildDailyBulletin({
  locale: "en",
  now: new Date("2026-12-29T12:00:00Z"),
  data: null,
  crops: [],
  byCrop: new Map(),
  quiet: true,
  fx: null,
  wfp: null,
  locusts: [],
  diseases: [],
});
assert.ok(enBulletin.includes("Daily Agricultural Bulletin"), "English bulletin must have English title");
assert.ok(enBulletin.includes("quiet"), "Quiet bourse warning must appear");
assert.ok(enBulletin.includes("no sightings recorded"), "Empty locusts must be stated honestly");

// 3. Prices summary
const pricesMsg = buildPricesSummary({
  locale: "ar",
  data: sampleData,
  crops: ["sesame"],
  byCrop,
  fx: null,
  wfp: null,
});
assert.ok(pricesMsg.includes("121,000") && pricesMsg.includes("/market"));

// 4. Telegram command classification (slash + Arabic keywords)
assert.equal(classifyTelegramCommand("/start"), "start");
assert.equal(classifyTelegramCommand("/bulletin@SudagriBot"), "bulletin");
assert.equal(classifyTelegramCommand("النشرة"), "bulletin");
assert.equal(classifyTelegramCommand("أسعار"), "prices");
assert.equal(classifyTelegramCommand("تنبيهات الجراد"), "alerts");
assert.equal(classifyTelegramCommand("تطعيم الضأن"), "vaccines");
assert.equal(classifyTelegramCommand("كيف أزرع السمسم؟"), "question");

// 5. Telegram update parsing
assert.equal(parseTelegramUpdate(null), null);
assert.equal(parseTelegramUpdate({ message: { chat: { id: 123 } } }), null);
const parsed = parseTelegramUpdate({
  message: { chat: { id: 42 }, text: "النشرة", from: { first_name: "أحمد" } },
});
assert.ok(parsed && parsed.chatId === 42 && parsed.command === "bulletin" && parsed.firstName === "أحمد");

// 6. Constant-time secret matching (fail-closed)
assert.equal(telegramSecretMatches(null, "secret"), false);
assert.equal(telegramSecretMatches("", ""), false);
assert.equal(telegramSecretMatches("wrong", "secret"), false);
assert.equal(telegramSecretMatches("secret", "secret"), true);

// 7. Welcome text & truncation
assert.ok(telegramWelcomeText("أحمد").includes("أحمد"));
const longText = "أ".repeat(5000);
assert.ok(truncateForTelegram(longText).length <= 4096);

// 8. Static fail-closed verification on webhook route
const webhookSrc = readFileSync("src/app/api/telegram/webhook/route.ts", "utf8");
assert.ok(webhookSrc.includes("status: 503"), "Telegram webhook must return 503 when unconfigured");
assert.ok(webhookSrc.includes("status: 401"), "Telegram webhook must return 401 on invalid secret");
assert.ok(webhookSrc.includes("telegramSecretMatches"), "Telegram webhook must use constant-time verifier");

console.log("verify-bulletin-telegram: ok");
