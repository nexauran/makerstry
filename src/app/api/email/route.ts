import { NextResponse } from "next/server";
import { EMAIL_SENDERS, STUDIO_INBOX, resend } from "@/lib/resend";
import {
  buildContactAdminEmail,
  buildCreatorAdminEmail,
  buildNewsletterEmail,
  buildOrderAdminEmail,
  buildOrderCustomerEmail,
  buildWelcomeEmail,
} from "@/lib/email-templates";

type EmailPayload =
  | {
      type: "welcome";
      name: string;
      email: string;
    }
  | {
      type: "newsletter";
      email: string;
    }
  | {
      type: "contact";
      topic: string;
      name: string;
      email: string;
      orderId?: string;
      message: string;
    }
  | {
      type: "creator";
      specialty: string;
      name: string;
      email: string;
      handle: string;
      pitch?: string;
    }
  | {
      type: "order";
      orderCode: string;
      email?: string;
      name?: string;
      total: number;
      items?: { title: string; qty: number; price: number }[];
    };

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as EmailPayload;

    if (!resend) {
      return NextResponse.json({
        ok: true,
        skipped: true,
        reason: "RESEND_API_KEY is not configured yet in .env.local",
      });
    }

    if (body.type === "welcome") {
      const { error } = await resend.emails.send({
        from: EMAIL_SENDERS.welcome,
        to: [body.email],
        subject: "Welcome to MakersArk Studio",
        html: buildWelcomeEmail(body.name),
        text: `Hi ${body.name || "Maker"}, welcome to MakersArk Studio!`,
      });
      if (error) {
        return NextResponse.json({ ok: false, error: error.message }, { status: 502 });
      }
    } else if (body.type === "newsletter") {
      const { error } = await resend.emails.send({
        from: EMAIL_SENDERS.newsletter,
        to: [body.email],
        subject: "You're on the MakersArk Studio Dispatch",
        html: buildNewsletterEmail(),
        text: "Thank you for subscribing to Letters from the Ark.",
      });
      if (error) {
        return NextResponse.json({ ok: false, error: error.message }, { status: 502 });
      }
    } else if (body.type === "contact") {
      const { error } = await resend.emails.send({
        from: EMAIL_SENDERS.contact,
        to: [STUDIO_INBOX],
        replyTo: body.email,
        subject: `[Contact · ${body.topic}] from ${body.name}`,
        html: buildContactAdminEmail(body),
        text: `${body.topic} inquiry from ${body.name} (${body.email}): ${body.message}`,
      });
      if (error) {
        return NextResponse.json({ ok: false, error: error.message }, { status: 502 });
      }
    } else if (body.type === "creator") {
      const { error } = await resend.emails.send({
        from: EMAIL_SENDERS.creator,
        to: [STUDIO_INBOX],
        replyTo: body.email,
        subject: `[Creator Application · ${body.specialty}] ${body.name}`,
        html: buildCreatorAdminEmail(body),
        text: `Creator application from ${body.name} (${body.handle}, ${body.specialty})`,
      });
      if (error) {
        return NextResponse.json({ ok: false, error: error.message }, { status: 502 });
      }
    } else if (body.type === "order") {
      const itemsText =
        body.items && body.items.length > 0
          ? body.items
              .map(
                (it) => `- ${it.title} × ${it.qty} (₹${it.price * it.qty})`
              )
              .join("\n")
          : "";

      const sends = [
        resend.emails.send({
          from: EMAIL_SENDERS.order,
          to: [STUDIO_INBOX],
          replyTo: body.email || undefined,
          subject: `[New Order #${body.orderCode}] ₹${body.total}`,
          html: buildOrderAdminEmail(body),
          text: `New order #${body.orderCode} from ${body.name || "Guest"} (${body.email || "N/A"}) · ₹${body.total}\n${itemsText}`,
        }),
      ];

      if (body.email) {
        sends.push(
          resend.emails.send({
            from: EMAIL_SENDERS.order,
            to: [body.email],
            subject: `MakersArk Order #${body.orderCode} Confirmed`,
            html: buildOrderCustomerEmail(body),
            text: `Thank you for your MakersArk order #${body.orderCode} (₹${body.total}).\n${itemsText}`,
          })
        );
      }

      const results = await Promise.all(sends);
      const firstError = results.find((r) => r.error !== null);
      if (firstError?.error) {
        return NextResponse.json(
          { ok: false, error: firstError.error.message },
          { status: 502 }
        );
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Resend email error:", error);
    return NextResponse.json(
      { ok: false, error: "Failed to send email" },
      { status: 500 }
    );
  }
}
