import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { EMAIL_SENDERS, STUDIO_INBOX, resend } from "@/lib/resend";
import { escapeTelegramHtml, sendTelegramMessage } from "@/lib/telegram";

const FeedbackSchema = z.object({
  category: z.enum(["bug", "idea", "experience"]).default("experience"),
  message: z.string().trim().min(5).max(1500),
  email: z.string().trim().email().max(180).optional(),
  page: z.string().trim().max(120).optional(),
  turnstileToken: z.string().trim().max(2048).optional(),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`feedback:${ip}`, 8, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many feedback submissions. Please wait." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  const parsed = FeedbackSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Please enter at least 5 characters of feedback." },
      { status: 400 }
    );
  }

  const { category, message, email, page, turnstileToken } = parsed.data;
  const turnstile = await verifyTurnstileToken(turnstileToken, ip);
  if (!turnstile.ok) {
    return NextResponse.json(
      { ok: false, error: turnstile.error || "Verification failed." },
      { status: 400 }
    );
  }

  await Promise.allSettled([
    sendTelegramMessage(
      [
        `🧪 <b>BETA FEEDBACK (${escapeTelegramHtml(category.toUpperCase())})</b>`,
        ...(email ? [`✉️ <b>From:</b> ${escapeTelegramHtml(email)}`] : []),
        ...(page ? [`📍 <b>Page:</b> ${escapeTelegramHtml(page)}`] : []),
        ``,
        escapeTelegramHtml(message),
      ].join("\n")
    ),
    resend
      ? resend.emails.send({
          from: EMAIL_SENDERS.contact,
          to: [STUDIO_INBOX],
          replyTo: email || undefined,
          subject: `[Beta Feedback · ${category}] MakersArk`,
          text: `Category: ${category}\nFrom: ${email || "Anonymous"}\nPage: ${page || "/"}\n\n${message}`,
        })
      : Promise.resolve(),
  ]);

  return NextResponse.json({ ok: true });
}
