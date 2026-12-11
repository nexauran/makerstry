import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

const AnalyticsSchema = z.object({
  event: z.enum(["signup", "login", "add_to_cart", "purchase", "wishlist_pin"]),
  path: z.string().max(200).optional(),
  metadata: z
    .record(z.string().max(40), z.union([z.string().max(100), z.number(), z.boolean()]))
    .optional(),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`analytics:${ip}`, 60, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  try {
    const parsed = AnalyticsSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    console.info(
      JSON.stringify({
        type: "analytics_event",
        ts: new Date().toISOString(),
        event: parsed.data.event,
        path: parsed.data.path ?? "/",
        metadata: parsed.data.metadata ?? {},
      })
    );

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
