import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sendTelegramMessage } from "@/lib/telegram";

export async function GET(req: Request) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (cronSecret) {
    const auth = req.headers.get("authorization") ?? "";
    if (auth !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey) {
    return NextResponse.json({ ok: false, error: "DB not configured" }, { status: 500 });
  }

  const db = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Compute start of today in IST (UTC+5:30)
  const now = new Date();
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const istNow = new Date(now.getTime() + istOffsetMs);
  const istMidnightUtcMs =
    Date.UTC(istNow.getUTCFullYear(), istNow.getUTCMonth(), istNow.getUTCDate()) -
    istOffsetMs;
  const startIso = new Date(istMidnightUtcMs).toISOString();

  const [{ data: todayOrders }, { count: pendingTotal }] = await Promise.all([
    db
      .from("orders")
      .select("order_code, total_amount, status")
      .gte("created_at", startIso),
    db
      .from("orders")
      .select("id", { count: "exact", head: true })
      .in("status", ["order_placed", "confirmed"]),
  ]);

  const rows = (todayOrders ?? []) as Array<{
    order_code: string;
    total_amount: number;
    status: string;
  }>;
  const activeRows = rows.filter((r) => r.status !== "cancelled");
  const revenue = activeRows.reduce((sum, r) => sum + Number(r.total_amount), 0);

  const dateLabel = istNow.toISOString().slice(0, 10);
  const text = [
    `🌙 <b>MAKERSARK DAILY STUDIO DIGEST (${dateLabel})</b>`,
    ``,
    `• <b>Orders Today:</b> ${activeRows.length} (${rows.length - activeRows.length} cancelled)`,
    `• <b>Revenue Today:</b> ₹${revenue.toLocaleString("en-IN")}`,
    `• <b>Total Pending Dispatch:</b> ${pendingTotal ?? 0}`,
    ``,
    `Send /pending to review or update pending orders.`,
  ].join("\n");

  const result = await sendTelegramMessage(text, [
    [{ text: "📦 Open Admin Orders", url: "https://makersark.in/admin/orders" }],
  ]);

  return NextResponse.json({ ok: result.ok, skipped: result.skipped ?? false });
}
