import { createHash, timingSafeEqual } from "node:crypto";
import { SITE_URL } from "@/lib/site";

/**
 * موجّه أوامر بوت تيليجرام الخفيف للمزارعين (البند ٢١٢).
 *
 * Pure command router and constant-time webhook secret verifier.
 * Works with standard slash commands (`/bulletin`, `/prices`, `/alerts`, `/vaccines`)
 * as well as plain Arabic words (`نشرة`, `أسعار`, `تنبيهات`, `تطعيم`) so farmers
 * never have to switch keyboards to English.
 */

export type TelegramCommand =
  | "start"
  | "help"
  | "bulletin"
  | "prices"
  | "alerts"
  | "vaccines"
  | "question";

export interface ParsedTelegramMessage {
  chatId: number;
  text: string;
  command: TelegramCommand;
  firstName: string;
}

export interface TelegramUpdate {
  update_id?: number;
  message?: {
    message_id?: number;
    text?: string;
    chat?: { id?: number; type?: string };
    from?: { first_name?: string; language_code?: string };
  };
}

/**
 * Constant-time verification for Telegram's `x-telegram-bot-api-secret-token` header.
 * Empty secret always fails closed.
 */
export function telegramSecretMatches(header: string | null, secret: string): boolean {
  if (!secret || !header) return false;
  const digest = (v: string) => createHash("sha256").update(v).digest();
  return timingSafeEqual(digest(header), digest(secret));
}

function normalizeArabic(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ");
}

/**
 * Classifies a Telegram text message into a Sudagri bot command. Pure.
 */
export function classifyTelegramCommand(rawText: string): TelegramCommand {
  const trimmed = rawText.trim();
  const firstToken = trimmed.split(/\s+/)[0]?.toLowerCase().split("@")[0] ?? "";

  if (firstToken === "/start") return "start";
  if (firstToken === "/help") return "help";
  if (firstToken === "/bulletin" || firstToken === "/daily") return "bulletin";
  if (firstToken === "/prices" || firstToken === "/market") return "prices";
  if (firstToken === "/alerts" || firstToken === "/locust") return "alerts";
  if (firstToken === "/vaccines" || firstToken === "/herd") return "vaccines";

  const norm = normalizeArabic(trimmed);
  if (norm === "ابدا" || norm === "السلام عليكم" || norm === "مرحبا") return "start";
  if (norm === "مساعده" || norm === "الاوامر" || norm === "اوامر") return "help";
  if (norm.includes("نشره") || norm.includes("النشره")) return "bulletin";
  if (norm === "اسعار" || norm === "الاسعار" || norm === "السوق" || norm.startsWith("اسعار ")) return "prices";
  if (norm.includes("تنبيه") || norm.includes("جراد") || norm.includes("امراض الماشيه")) return "alerts";
  if (norm.includes("تطعيم") || norm.includes("التطعيم") || norm.includes("لقاح")) return "vaccines";

  return "question";
}

/**
 * Extracts a usable message from a Telegram webhook update, or returns null
 * for non-text updates (stickers, joins, edits, etc.).
 */
export function parseTelegramUpdate(raw: unknown): ParsedTelegramMessage | null {
  if (!raw || typeof raw !== "object") return null;
  const update = raw as TelegramUpdate;
  const chatId = update.message?.chat?.id;
  const text = update.message?.text?.trim();
  if (typeof chatId !== "number" || !Number.isFinite(chatId) || !text) return null;

  return {
    chatId,
    text: text.slice(0, 1000),
    command: classifyTelegramCommand(text),
    firstName: (update.message?.from?.first_name ?? "").trim(),
  };
}

/**
 * Standard welcome & help text in plain Arabic.
 */
export function telegramWelcomeText(firstName?: string): string {
  const greet = firstName ? `مرحباً بك يا ${firstName} في بوت سوداقري 🌾` : "مرحباً بك في بوت سوداقري الزراعي 🌾";
  return [
    greet,
    "",
    "خدمة خفيفة وسريعة للمزارعين ومربي الماشية في السودان. أرسل إحدى الكلمات التالية:",
    "• النشرة (أو /bulletin) — النشرة اليومية الكاملة لواتساب والإذاعة",
    "• الأسعار (أو /prices) — أحدث أسعار المحاصيل والدولار",
    "• التنبيهات (أو /alerts) — رصد الجراد الصحراوي وأمراض الماشية",
    "• التطعيمات (أو /vaccines) — تقويم تطعيم الماشية الموسمي في السودان",
    "",
    `أو زر الموقع مباشرة: ${SITE_URL}`,
  ].join("\n");
}

/**
 * Telegram Bot API hard limit is 4096 characters per message.
 */
export function truncateForTelegram(text: string, maxLen = 4000): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 20).trimEnd()}\n…\n${SITE_URL}`;
}
