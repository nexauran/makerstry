import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`account-delete:${ip}`, 5, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  const authHeader = req.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : "";

  if (!token || !url || !publishableKey || !serviceKey) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  const userClient = createClient(url, publishableKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: userData } = await userClient.auth.getUser(token);
  const user = userData.user;
  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 }
    );
  }

  const adminDb = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Delete personal cart, saved items, reviews, and profile; anonymize order PII
  await Promise.allSettled([
    adminDb.from("user_cart_items").delete().eq("user_id", user.id),
    adminDb.from("user_saved_items").delete().eq("user_id", user.id),
    adminDb.from("product_reviews").delete().eq("user_id", user.id),
    adminDb.from("profiles").delete().eq("id", user.id),
    adminDb
      .from("orders")
      .update({
        user_id: null,
        customer_name: "Deleted Maker",
        customer_email: null,
        customer_phone: null,
        shipping_address: null,
        telegram_chat_id: null,
      })
      .eq("user_id", user.id),
  ]);

  const { error: deleteErr } = await adminDb.auth.admin.deleteUser(user.id);
  if (deleteErr) {
    console.error("Account deletion error:", deleteErr.message);
    return NextResponse.json(
      { ok: false, error: "Unable to delete account right now." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
