import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { EMAIL_SENDERS, STUDIO_INBOX, resend } from "@/lib/resend";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { verifyTurnstileToken } from "@/lib/turnstile";
import {
  buildContactAdminEmail,
  buildCreatorAdminEmail,
  buildNewsletterEmail,
  buildWelcomeEmail,
} from "@/lib/email-templates";
import {
  sendTelegramContactAlert,
  sendTelegramCreatorAlert,
  sendTelegramErrorAlert,
  sendTelegramNewsletterAlert,
  sendTelegramSignupAlert,
} from "@/lib/telegram";

const EmailSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("welcome"),
    name: z.string().trim().min(1).max(100),
    email: z.string().trim().email().max(180),
  }),
  z.object({
    type: z.literal("newsletter"),
    email: z.string().trim().email().max(180),
    turnstileToken: z.string().trim().max(2048).optional(),
  }),
  z.object({
    type: z.literal("contact"),
    topic: z.string().trim().min(1).max(80),
    name: z.string().trim().min(1).max(100),
    email: z.string().trim().email().max(180),
    orderId: z.string().trim().max(40).optional(),
    message: z.string().trim().min(1).max(3000),
    turnstileToken: z.string().trim().max(2048).optional(),
  }),
  z.object({
    type: z.literal("creator"),
    specialty: z.string().trim().min(1).max(80),
    name: z.string().trim().min(1).max(100),
    email: z.string().trim().email().max(180),
    handle: z.string().trim().min(1).max(120),
    pitch: z.string().trim().max(2000).optional(),
    turnstileToken: z.string().trim().max(2048).optional(),
  }),
]);

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const ipRate = checkRateLimit(`email:ip:${ip}`, 10, 15 * 60 * 1000);
    if (!ipRate.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many requests. Please wait a moment." },
        { status: 429, headers: { "Retry-After": String(ipRate.retryAfterSec) } }
      );
    }

    const parsed = EmailSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Invalid email request payload." },
        { status: 400 }
      );
    }

    const body = parsed.data;
    const targetEmail = body.email.toLowerCase();

    if (body.type !== "welcome") {
      const turnstile = await verifyTurnstileToken(body.turnstileToken, ip);
      if (!turnstile.ok) {
        return NextResponse.json(
          { ok: false, error: turnstile.error || "Verification failed." },
          { status: 400 }
        );
      }
    }

    // Require authenticated user matching targetEmail for welcome emails
    if (body.type === "welcome") {
      const authHeader = req.headers.get("authorization");
      const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : "";
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
      const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
      if (!token || !url || !key) {
        return NextResponse.json(
          { ok: false, error: "Authentication required." },
          { status: 401 }
        );
      }
      const supabase = createClient(url, key, {
        global: { headers: { Authorization: `Bearer ${token}` } },
        auth: { autoRefreshToken: false, persistSession: false },
      });
      const { data: userData } = await supabase.auth.getUser(token);
      if (userData.user?.email?.toLowerCase() !== targetEmail) {
        return NextResponse.json(
          { ok: false, error: "Forbidden." },
          { status: 403 }
        );
      }
    }

    const emailRate = checkRateLimit(
      `email:addr:${targetEmail}`,
      3,
      15 * 60 * 1000
    );
    if (!emailRate.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many emails sent to this address recently." },
        {
          status: 429,
          headers: { "Retry-After": String(emailRate.retryAfterSec) },
        }
      );
    }

    if (!resend) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    if (body.type === "welcome") {
      const { error } = await resend.emails.send({
        from: EMAIL_SENDERS.welcome,
        to: [targetEmail],
        subject: "Welcome to MakersArk Studio",
        html: buildWelcomeEmail(body.name),
        text: `Hi ${body.name}, welcome to MakersArk Studio!`,
      });
      if (error) {
        console.error("Resend welcome error:", error.message);
        void sendTelegramErrorAlert({
          source: "/api/email (welcome)",
          message: error.message,
        });
        return NextResponse.json(
          { ok: false, error: "Unable to send email right now." },
          { status: 502 }
        );
      }
      await sendTelegramSignupAlert({ name: body.name, email: targetEmail });
    } else if (body.type === "newsletter") {
      const { error } = await resend.emails.send({
        from: EMAIL_SENDERS.newsletter,
        to: [targetEmail],
        subject: "You're on the MakersArk Studio Dispatch",
        html: buildNewsletterEmail(),
        text: "Thank you for subscribing to Letters from the Ark.",
      });
      if (error) {
        console.error("Resend newsletter error:", error.message);
        void sendTelegramErrorAlert({
          source: "/api/email (newsletter)",
          message: error.message,
        });
        return NextResponse.json(
          { ok: false, error: "Unable to send email right now." },
          { status: 502 }
        );
      }
      await sendTelegramNewsletterAlert({ email: targetEmail });
    } else if (body.type === "contact") {
      const { error } = await resend.emails.send({
        from: EMAIL_SENDERS.contact,
        to: [STUDIO_INBOX],
        replyTo: targetEmail,
        subject: `[Contact · ${body.topic}] from ${body.name}`,
        html: buildContactAdminEmail({
          topic: body.topic,
          name: body.name,
          email: targetEmail,
          orderId: body.orderId || undefined,
          message: body.message,
        }),
        text: `${body.topic} inquiry from ${body.name} (${targetEmail}): ${body.message}`,
      });
      if (error) {
        console.error("Resend contact error:", error.message);
        void sendTelegramErrorAlert({
          source: "/api/email (contact)",
          message: error.message,
        });
        return NextResponse.json(
          { ok: false, error: "Unable to send email right now." },
          { status: 502 }
        );
      }
      await sendTelegramContactAlert({
        topic: body.topic,
        name: body.name,
        email: targetEmail,
        orderId: body.orderId || undefined,
        message: body.message,
      });
    } else if (body.type === "creator") {
      const { error } = await resend.emails.send({
        from: EMAIL_SENDERS.creator,
        to: [STUDIO_INBOX],
        replyTo: targetEmail,
        subject: `[Creator Application · ${body.specialty}] ${body.name}`,
        html: buildCreatorAdminEmail({
          specialty: body.specialty,
          name: body.name,
          email: targetEmail,
          handle: body.handle,
          pitch: body.pitch || undefined,
        }),
        text: `Creator application from ${body.name} (${body.handle}, ${body.specialty})`,
      });
      if (error) {
        console.error("Resend creator error:", error.message);
        void sendTelegramErrorAlert({
          source: "/api/email (creator)",
          message: error.message,
        });
        return NextResponse.json(
          { ok: false, error: "Unable to send email right now." },
          { status: 502 }
        );
      }
      await sendTelegramCreatorAlert({
        specialty: body.specialty,
        name: body.name,
        email: targetEmail,
        handle: body.handle,
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Resend email error:", error);
    return NextResponse.json(
      { ok: false, error: "Failed to send email." },
      { status: 500 }
    );
  }
}
