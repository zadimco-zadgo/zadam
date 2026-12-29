import { NextRequest, NextResponse } from "next/server";
import { loadMarketBoard } from "@/lib/priceBoards";
import { fetchLocustSightings } from "@/lib/locust";
import { fetchDiseaseEvents } from "@/lib/animalDisease";
import { buildDailyBulletin, buildPricesSummary } from "@/lib/bulletin";
import { vaccinationSummaryText } from "@/lib/vaccinationCalendar";
import {
  parseTelegramUpdate,
  telegramSecretMatches,
  telegramWelcomeText,
  truncateForTelegram,
} from "@/lib/telegramBot";
import { SITE_URL } from "@/lib/site";

/**
 * بوت تيليجرام الخفيف للمزارعين (البند ٢١٢).
 *
 * Fail-closed webhook:
 * - Returns 503 if TELEGRAM_WEBHOOK_SECRET or TELEGRAM_BOT_TOKEN is unset.
 * - Returns 401 if `x-telegram-bot-api-secret-token` does not match (constant-time).
 * - Never writes to the database and never fabricates prices or dosages.
 */

export const dynamic = "force-dynamic";
export const maxDuration = 30;

async function sendTelegramReply(token: string, chatId: number, text: string): Promise<boolean> {
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: truncateForTelegram(text),
      disable_web_page_preview: true,
    }),
  });
  return res.ok;
}

export async function POST(req: NextRequest) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!secret || !token) {
    return NextResponse.json(
      { ok: false, error: "بوت تيليجرام غير مفعّل بعد على هذا النشر." },
      { status: 503 },
    );
  }

  const headerSecret = req.headers.get("x-telegram-bot-api-secret-token");
  if (!telegramSecretMatches(headerSecret, secret)) {
    return NextResponse.json({ ok: false, error: "غير مصرّح" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "طلب غير صالح" }, { status: 400 });
  }

  const msg = parseTelegramUpdate(body);
  if (!msg) {
    // Acknowledge non-text updates (stickers, joins, etc.) so Telegram does not retry.
    return NextResponse.json({ ok: true, ignored: true });
  }

  let reply: string;

  switch (msg.command) {
    case "start":
    case "help":
      reply = telegramWelcomeText(msg.firstName);
      break;

    case "bulletin": {
      const [board, locusts, diseases] = await Promise.all([
        loadMarketBoard(),
        fetchLocustSightings().catch(() => []),
        fetchDiseaseEvents().catch(() => []),
      ]);
      reply = buildDailyBulletin({
        locale: "ar",
        data: board.data,
        crops: board.crops,
        byCrop: board.byCrop,
        quiet: board.quiet,
        fx: board.fx,
        wfp: board.wfp,
        locusts: locusts ?? [],
        diseases: diseases ?? [],
      });
      break;
    }

    case "prices": {
      const board = await loadMarketBoard();
      reply = buildPricesSummary({
        locale: "ar",
        data: board.data,
        crops: board.crops,
        byCrop: board.byCrop,
        fx: board.fx,
        wfp: board.wfp,
      });
      break;
    }

    case "alerts": {
      const [locusts, diseases] = await Promise.all([
        fetchLocustSightings().catch(() => []),
        fetchDiseaseEvents().catch(() => []),
      ]);
      const sudanLocusts = (locusts ?? []).filter((s) => s.country.toLowerCase() === "sudan");
      const sudanDiseases = (diseases ?? []).filter((e) => e.country.toLowerCase() === "sudan");
      const lines = ["🚨 تنبيهات الحقل والماشية (السودان) — سوداقري", ""];
      if (sudanLocusts.length === 0) {
        lines.push("• الجراد الصحراوي: لا توجد مشاهدات مسجلة في السودان خلال آخر 30 يوماً لدى الفاو.");
      } else {
        lines.push(`• الجراد الصحراوي: ${sudanLocusts.length} مشاهدة مسجلة في السودان (آخرها ${sudanLocusts[0].date} — ${sudanLocusts[0].place || "السودان"}).`);
      }
      if (sudanDiseases.length === 0) {
        lines.push("• أمراض الماشية: لا توجد بلاغات سودانية حديثة في نظام الفاو (EMPRES-i).");
      } else {
        for (const d of sudanDiseases.slice(0, 4)) {
          lines.push(`• ${d.disease} — ${d.state || d.locality || "السودان"} (${d.date})`);
        }
      }
      lines.push("", `🔗 التفاصيل الكاملة: ${SITE_URL}/market/bulletin`);
      reply = lines.join("\n");
      break;
    }

    case "vaccines":
      reply = vaccinationSummaryText("ar");
      break;

    case "question":
    default:
      reply = [
        "وصلت رسالتك! للحصول على إجابة مفصلة من المساعد الزراعي أو صور الآفات، تفضل بزيارة سوداقري:",
        `🔗 ${SITE_URL}`,
        "",
        "أو أرسل كلمة من القائمة السريعة: «النشرة» أو «الأسعار» أو «التنبيهات» أو «التطعيمات».",
      ].join("\n");
      break;
  }

  const delivered = await sendTelegramReply(token, msg.chatId, reply).catch(() => false);
  return NextResponse.json({ ok: delivered, command: msg.command });
}
