import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

const UnsubscribeSchema = z.object({
  email: z.string().trim().email().max(180),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`unsub:${ip}`, 10, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many requests." },
      { status: 429 }
    );
  }

  try {
    const parsed = UnsubscribeSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Valid email is required." },
        { status: 400 }
      );
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
    if (!url || !serviceKey) {
      return NextResponse.json(
        { ok: false, error: "Service unavailable." },
        { status: 503 }
      );
    }

    const supabaseAdmin = createClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    await supabaseAdmin
      .from("newsletter_subscribers")
      .delete()
      .ilike("email", parsed.data.email.toLowerCase());

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to unsubscribe." },
      { status: 500 }
    );
  }
}
