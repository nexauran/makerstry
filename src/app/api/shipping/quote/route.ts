import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { calculateShippingQuote } from "@/lib/shipping";

const QuoteQuerySchema = z.object({
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/),
  subtotal: z.coerce.number().min(0).max(5_000_000),
  paymentMethod: z.enum(["cod", "upi", "card"]).optional(),
});

export async function GET(req: Request) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`shipping-quote:${ip}`, 60, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many shipping quote requests." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  const { searchParams } = new URL(req.url);
  const parsed = QuoteQuerySchema.safeParse({
    pincode: searchParams.get("pincode") ?? "",
    subtotal: searchParams.get("subtotal") ?? "0",
    paymentMethod: searchParams.get("paymentMethod") || undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Enter a valid 6-digit Indian pincode." },
      { status: 400 }
    );
  }

  const quote = await calculateShippingQuote(parsed.data);
  return NextResponse.json({ ok: true, quote });
}
