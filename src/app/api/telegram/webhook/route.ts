import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { FEATURED_PRODUCTS } from "@/lib/catalog";
import { buildOrderCustomerEmail } from "@/lib/email-templates";
import { EMAIL_SENDERS, resend } from "@/lib/resend";
import {
  answerTelegramCallback,
  buildOrderTelegramContent,
  editTelegramMessage,
  escapeTelegramHtml,
  sendTelegramMessage,
} from "@/lib/telegram";

interface DbOrderItem {
  product_id: number;
  qty: number;
  unit_price: number;
}

interface DbOrderRow {
  id: string;
  order_code: string;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  shipping_address: string | null;
  destination: string | null;
  payment_method: string | null;
  payment_status: string | null;
  status: string;
  total_amount: number;
  created_at: string;
  order_items?: DbOrderItem[];
}

function getServiceSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

function isValidSecretToken(req: Request): boolean {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  if (!expected) return true;
  const provided = req.headers.get("x-telegram-bot-api-secret-token") ?? "";
  if (!provided) return false;
  const expectedBuf = Buffer.from(expected, "utf8");
  const providedBuf = Buffer.from(provided, "utf8");
  if (expectedBuf.length !== providedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

async function resolveProductTitleMap(
  db: NonNullable<ReturnType<typeof getServiceSupabase>>,
  productIds: number[]
): Promise<Map<number, string>> {
  const map = new Map<number, string>();
  for (const p of FEATURED_PRODUCTS) {
    map.set(p.id, p.title);
  }
  if (productIds.length > 0) {
    const { data } = await db
      .from("cms_products")
      .select("id, title")
      .in("id", productIds);
    if (data) {
      for (const row of data) {
        map.set(Number(row.id), String(row.title));
      }
    }
  }
  return map;
}

async function formatOrderForTelegram(
  db: NonNullable<ReturnType<typeof getServiceSupabase>>,
  order: DbOrderRow
) {
  const items = order.order_items ?? [];
  const titleMap = await resolveProductTitleMap(
    db,
    items.map((i) => i.product_id)
  );
  return buildOrderTelegramContent({
    orderCode: order.order_code,
    customerName: order.customer_name,
    customerEmail: order.customer_email,
    customerPhone: order.customer_phone,
    shippingAddress: order.shipping_address,
    destination: order.destination,
    paymentMethod: order.payment_method,
    status: order.status,
    paymentStatus: order.payment_status,
    totalAmount: order.total_amount,
    items: items.map((i) => ({
      productId: i.product_id,
      title: titleMap.get(i.product_id) ?? `Product #${i.product_id}`,
      qty: i.qty,
      unitPrice: i.unit_price,
    })),
  });
}

export async function POST(req: Request) {
  if (!isValidSecretToken(req)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const allowedChatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!allowedChatId) {
    return NextResponse.json({ ok: false, error: "Not configured" }, { status: 500 });
  }

  let update: Record<string, unknown>;
  try {
    update = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const callbackQuery = update.callback_query as
    | {
        id: string;
        data?: string;
        message?: { message_id: number; chat: { id: number | string } };
      }
    | undefined;

  const message = update.message as
    | { text?: string; chat: { id: number | string } }
    | undefined;

  const incomingChatId = String(
    callbackQuery?.message?.chat?.id ?? message?.chat?.id ?? ""
  );

  // Strict lock: ignore any user other than the owner's TELEGRAM_CHAT_ID
  if (!incomingChatId || incomingChatId !== allowedChatId) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const db = getServiceSupabase();
  if (!db) {
    if (callbackQuery) {
      await answerTelegramCallback(callbackQuery.id, "Database not configured");
    }
    return NextResponse.json({ ok: false, error: "DB unavailable" }, { status: 500 });
  }

  // 1. Handle inline button callbacks: ord:<action>:<orderCode>
  if (callbackQuery?.data && callbackQuery.message) {
    const parts = callbackQuery.data.split(":");
    if (parts[0] === "ord" && parts.length === 3) {
      const action = parts[1];
      const orderCode = parts[2];

      const updateFields: Record<string, string> = {};
      let feedback = "Updated";
      if (action === "confirmed") {
        updateFields.status = "confirmed";
        feedback = `Order #${orderCode} confirmed`;
      } else if (action === "paid") {
        updateFields.payment_status = "paid";
        feedback = `Order #${orderCode} marked paid`;
      } else if (action === "shipped") {
        updateFields.status = "shipped";
        feedback = `Order #${orderCode} marked dispatched`;
      } else if (action === "cancelled") {
        updateFields.status = "cancelled";
        feedback = `Order #${orderCode} cancelled`;
      } else {
        await answerTelegramCallback(callbackQuery.id, "Unknown action");
        return NextResponse.json({ ok: true });
      }

      const { data: updated, error } = await db
        .from("orders")
        .update(updateFields)
        .eq("order_code", orderCode)
        .select("*, order_items(product_id, qty, unit_price)")
        .single();

      if (error || !updated) {
        await answerTelegramCallback(callbackQuery.id, `Order #${orderCode} not found`);
        return NextResponse.json({ ok: true });
      }

      const orderRow = updated as DbOrderRow;

      // Auto-email customer when marked dispatched
      if (action === "shipped" && resend && orderRow.customer_email) {
        const items = orderRow.order_items ?? [];
        const titleMap = await resolveProductTitleMap(
          db,
          items.map((i) => i.product_id)
        );
        await resend.emails
          .send({
            from: EMAIL_SENDERS.order,
            to: [orderRow.customer_email],
            subject: `Your MakersArk Order #${orderRow.order_code} Has Dispatched!`,
            html: buildOrderCustomerEmail({
              orderCode: orderRow.order_code,
              name: orderRow.customer_name || undefined,
              total: orderRow.total_amount,
              items: items.map((i) => ({
                title: titleMap.get(i.product_id) ?? `Product #${i.product_id}`,
                qty: i.qty,
                price: i.unit_price,
              })),
            }),
            text: `Great news! Your MakersArk order #${orderRow.order_code} has been dispatched from our Kannur studio. Track it at https://makersark.in/my-order`,
          })
          .catch((e) => console.error("Dispatch email error:", e));
      }

      const content = await formatOrderForTelegram(db, orderRow);
      await Promise.all([
        editTelegramMessage(
          callbackQuery.message.chat.id,
          callbackQuery.message.message_id,
          content.text,
          content.inlineKeyboard
        ),
        answerTelegramCallback(callbackQuery.id, feedback),
      ]);
      return NextResponse.json({ ok: true });
    }
  }

  // 2. Handle admin commands
  const rawText = message?.text?.trim() ?? "";
  if (!rawText) {
    return NextResponse.json({ ok: true });
  }

  const [cmdRaw, ...args] = rawText.split(/\s+/);
  const cmd = cmdRaw.toLowerCase().split("@")[0];

  if (cmd === "/start" || cmd === "/help") {
    await sendTelegramMessage(
      [
        `✦ <b>MAKERSARK STUDIO BOT</b>`,
        ``,
        `Available admin commands (locked to your account):`,
        `• /pending — Pending orders with 1-tap buttons`,
        `• /today — Today's order & revenue summary (IST)`,
        `• /order &lt;CODE&gt; — Look up a specific order`,
        `• /help — Show this menu`,
      ].join("\n"),
      undefined,
      incomingChatId
    );
    return NextResponse.json({ ok: true });
  }

  if (cmd === "/pending") {
    const { data: pendingOrders } = await db
      .from("orders")
      .select("*, order_items(product_id, qty, unit_price)")
      .in("status", ["order_placed", "confirmed"])
      .order("created_at", { ascending: false })
      .limit(5);

    if (!pendingOrders || pendingOrders.length === 0) {
      await sendTelegramMessage(
        `✅ <b>No pending orders!</b> All orders are fulfilled or closed.`,
        undefined,
        incomingChatId
      );
      return NextResponse.json({ ok: true });
    }

    for (const row of pendingOrders as DbOrderRow[]) {
      const content = await formatOrderForTelegram(db, row);
      await sendTelegramMessage(content.text, content.inlineKeyboard, incomingChatId);
    }
    return NextResponse.json({ ok: true });
  }

  if (cmd === "/today") {
    // Compute start of today in IST (UTC+5:30)
    const now = new Date();
    const istOffsetMs = 5.5 * 60 * 60 * 1000;
    const istNow = new Date(now.getTime() + istOffsetMs);
    const istMidnightUtcMs =
      Date.UTC(istNow.getUTCFullYear(), istNow.getUTCMonth(), istNow.getUTCDate()) -
      istOffsetMs;
    const startIso = new Date(istMidnightUtcMs).toISOString();

    const { data: todayOrders } = await db
      .from("orders")
      .select("order_code, total_amount, status, payment_status")
      .gte("created_at", startIso);

    const rows = (todayOrders ?? []) as Array<{
      order_code: string;
      total_amount: number;
      status: string;
      payment_status: string | null;
    }>;
    const activeRows = rows.filter((r) => r.status !== "cancelled");
    const revenue = activeRows.reduce((sum, r) => sum + Number(r.total_amount), 0);
    const pendingCount = activeRows.filter(
      (r) => r.status === "order_placed" || r.status === "confirmed"
    ).length;

    await sendTelegramMessage(
      [
        `📊 <b>MAKERSARK TODAY (IST)</b>`,
        `• <b>Orders:</b> ${activeRows.length} (${rows.length - activeRows.length} cancelled)`,
        `• <b>Revenue:</b> ₹${revenue.toLocaleString("en-IN")}`,
        `• <b>Pending Fulfillment:</b> ${pendingCount}`,
      ].join("\n"),
      undefined,
      incomingChatId
    );
    return NextResponse.json({ ok: true });
  }

  if (cmd === "/order") {
    const code = (args[0] ?? "").replace(/^#/, "").trim().toUpperCase();
    if (!code) {
      await sendTelegramMessage(
        `Usage: <code>/order MA-XXXX</code>`,
        undefined,
        incomingChatId
      );
      return NextResponse.json({ ok: true });
    }

    const { data: order } = await db
      .from("orders")
      .select("*, order_items(product_id, qty, unit_price)")
      .eq("order_code", code)
      .single();

    if (!order) {
      await sendTelegramMessage(
        `❌ Order <code>#${escapeTelegramHtml(code)}</code> not found.`,
        undefined,
        incomingChatId
      );
      return NextResponse.json({ ok: true });
    }

    const content = await formatOrderForTelegram(db, order as DbOrderRow);
    await sendTelegramMessage(content.text, content.inlineKeyboard, incomingChatId);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ ok: true });
}
