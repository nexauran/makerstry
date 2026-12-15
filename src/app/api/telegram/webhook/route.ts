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
  sendCustomerTelegramUpdate,
  sendTelegramMessage,
  type TelegramOrderAlertInput,
} from "@/lib/telegram";

interface DbOrderItem {
  product_id: number;
  qty: number;
  unit_price: number;
}

interface DbOrderRow {
  id: string;
  user_id?: string | null;
  order_code: string;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  shipping_address: string | null;
  destination: string | null;
  payment_method: string | null;
  payment_status: string | null;
  telegram_chat_id?: string | null;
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
  if (!expected) return false;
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

async function toTelegramOrderInput(
  db: NonNullable<ReturnType<typeof getServiceSupabase>>,
  order: DbOrderRow
): Promise<TelegramOrderAlertInput> {
  const items = order.order_items ?? [];
  const titleMap = await resolveProductTitleMap(
    db,
    items.map((i) => i.product_id)
  );
  return {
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
  };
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

  if (!incomingChatId) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const db = getServiceSupabase();

  // --- CUSTOMER FLOW 1: Deep-link /start <ORDER_CODE> ---
  const rawMessageText = message?.text?.trim() ?? "";
  if (rawMessageText.startsWith("/start ")) {
    const startArg = rawMessageText.slice(7).trim().replace(/^#/, "").toUpperCase();
    if (startArg && db) {
      const { data: order } = await db
        .from("orders")
        .select("*, order_items(product_id, qty, unit_price)")
        .eq("order_code", startArg)
        .maybeSingle();

      if (order) {
        const orderRow = order as DbOrderRow;
        await db
          .from("orders")
          .update({ telegram_chat_id: incomingChatId })
          .eq("id", orderRow.id);

        if (orderRow.user_id) {
          await db
            .from("orders")
            .update({ telegram_chat_id: incomingChatId })
            .eq("user_id", orderRow.user_id)
            .is("telegram_chat_id", null);
        }

        const payload = await toTelegramOrderInput(db, orderRow);
        await sendCustomerTelegramUpdate(incomingChatId, payload, "order_received");
        return NextResponse.json({ ok: true, linked: orderRow.order_code });
      }
    }

    if (incomingChatId !== allowedChatId) {
      await sendTelegramMessage(
        `Welcome to <b>MakersArk Studio</b>! Use the <i>Get Live Updates on Telegram</i> button on your order page to link your order.`,
        undefined,
        incomingChatId
      );
      return NextResponse.json({ ok: true });
    }
  }

  // --- CUSTOMER FLOW 2: Customer taps "✅ Confirm Order" ---
  if (callbackQuery?.data?.startsWith("cust:confirm:") && callbackQuery.message) {
    const orderCode = callbackQuery.data.slice("cust:confirm:".length).trim();
    if (!db) {
      await answerTelegramCallback(callbackQuery.id, "Service unavailable");
      return NextResponse.json({ ok: true });
    }

    const { data: order } = await db
      .from("orders")
      .select("*, order_items(product_id, qty, unit_price)")
      .eq("order_code", orderCode)
      .maybeSingle();

    const orderRow = order as DbOrderRow | null;
    if (!orderRow || String(orderRow.telegram_chat_id ?? "") !== incomingChatId) {
      await answerTelegramCallback(callbackQuery.id, "Order not linked to this chat");
      return NextResponse.json({ ok: true, ignored: true });
    }

    await db
      .from("orders")
      .update({ status: "confirmed" })
      .eq("id", orderRow.id);
    orderRow.status = "confirmed";

    const payload = await toTelegramOrderInput(db, orderRow);
    await Promise.all([
      answerTelegramCallback(callbackQuery.id, `Order #${orderCode} confirmed!`),
      editTelegramMessage(
        incomingChatId,
        callbackQuery.message.message_id,
        `✅ <b>Order #${escapeTelegramHtml(orderCode)} Confirmed!</b>\nSending your payment / dispatch details now...`
      ),
      sendCustomerTelegramUpdate(incomingChatId, payload, "payment_info"),
      sendTelegramMessage(
        `✅ <b>CUSTOMER CONFIRMED ORDER #${escapeTelegramHtml(orderCode)}</b> via Telegram (${escapeTelegramHtml(orderRow.customer_name || "Maker")}).`,
        undefined,
        allowedChatId
      ),
    ]);
    return NextResponse.json({ ok: true });
  }

  // --- STRICT ADMIN LOCK: Ignore all other actions from non-owner chat IDs ---
  if (incomingChatId !== allowedChatId) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  if (!db) {
    if (callbackQuery) {
      await answerTelegramCallback(callbackQuery.id, "Database not configured");
    }
    return NextResponse.json({ ok: false, error: "DB unavailable" }, { status: 500 });
  }

  // 1. Handle admin inline button callbacks: ord:<action>:<orderCode>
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
      const payload = await toTelegramOrderInput(db, orderRow);

      // Auto-email customer when marked dispatched
      if (action === "shipped" && resend && orderRow.customer_email) {
        await resend.emails
          .send({
            from: EMAIL_SENDERS.order,
            to: [orderRow.customer_email],
            subject: `Your MakersArk Order #${orderRow.order_code} Has Dispatched!`,
            html: buildOrderCustomerEmail({
              orderCode: orderRow.order_code,
              name: orderRow.customer_name || undefined,
              total: orderRow.total_amount,
              items: payload.items.map((i) => ({
                title: i.title,
                qty: i.qty,
                price: i.unitPrice,
              })),
            }),
            text: `Great news! Your MakersArk order #${orderRow.order_code} has been dispatched from our Kannur studio. Track it at https://makersark.in/my-order`,
          })
          .catch((e) => console.error("Dispatch email error:", e));
      }

      // Also notify customer on Telegram if they linked their chat
      if (orderRow.telegram_chat_id) {
        if (action === "confirmed") {
          await sendCustomerTelegramUpdate(
            orderRow.telegram_chat_id,
            payload,
            "confirm_stock"
          );
        } else if (action === "shipped") {
          await sendCustomerTelegramUpdate(
            orderRow.telegram_chat_id,
            payload,
            "dispatched"
          );
        }
      }

      const content = buildOrderTelegramContent(payload);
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
  if (!rawMessageText) {
    return NextResponse.json({ ok: true });
  }

  const [cmdRaw, ...args] = rawMessageText.split(/\s+/);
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
      const payload = await toTelegramOrderInput(db, row);
      const content = buildOrderTelegramContent(payload);
      await sendTelegramMessage(content.text, content.inlineKeyboard, incomingChatId);
    }
    return NextResponse.json({ ok: true });
  }

  if (cmd === "/today") {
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

    const payload = await toTelegramOrderInput(db, order as DbOrderRow);
    const content = buildOrderTelegramContent(payload);
    await sendTelegramMessage(content.text, content.inlineKeyboard, incomingChatId);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ ok: true });
}
