import {
  buildConfirmStockMessage,
  buildDispatchMessage,
  buildOrderReceivedMessage,
  buildPaymentMessage,
  buildWaLink,
  formatOrderMethod,
  type WhatsAppOrderPayload,
} from "@/lib/whatsapp-templates";

export interface TelegramOrderAlertInput {
  orderCode: string;
  customerName?: string | null;
  customerEmail?: string | null;
  customerPhone?: string | null;
  shippingAddress?: string | null;
  destination?: string | null;
  paymentMethod?: string | null;
  totalAmount: number;
  items: Array<{
    productId: number;
    title: string;
    qty: number;
    unitPrice: number;
  }>;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export async function sendTelegramOrderAlert(
  input: TelegramOrderAlertInput
): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!botToken || !chatId) {
    return { ok: false, skipped: true };
  }

  const orderPayload: WhatsAppOrderPayload = {
    order_code: input.orderCode,
    customer_name: input.customerName,
    total_amount: input.totalAmount,
    payment_method: input.paymentMethod,
    order_items: input.items.map((i) => ({
      product_id: i.productId,
      qty: i.qty,
      unit_price: i.unitPrice,
      title: i.title,
    })),
  };

  const itemLines = input.items.map(
    (item) =>
      `• ${escapeHtml(item.title)} × ${item.qty} — ₹${(item.unitPrice * item.qty).toLocaleString("en-IN")}`
  );

  const lines = [
    `🛍 <b>NEW MAKERSARK ORDER · #${escapeHtml(input.orderCode)}</b>`,
    ``,
    `👤 <b>Customer:</b> ${escapeHtml(input.customerName?.trim() || "Maker")}`,
    ...(input.customerPhone
      ? [`📱 <b>Phone:</b> ${escapeHtml(input.customerPhone)}`]
      : []),
    ...(input.customerEmail
      ? [`✉️ <b>Email:</b> ${escapeHtml(input.customerEmail)}`]
      : []),
    ...(input.shippingAddress
      ? [`📍 <b>Address:</b> ${escapeHtml(input.shippingAddress)}`]
      : input.destination
        ? [`📍 <b>Destination:</b> ${escapeHtml(input.destination)}`]
        : []),
    `💳 <b>Payment:</b> ${escapeHtml(formatOrderMethod(input.paymentMethod))}`,
    `💰 <b>Total:</b> <b>₹${input.totalAmount.toLocaleString("en-IN")}</b>`,
    ...(itemLines.length > 0 ? [``, `<b>Items:</b>`, ...itemLines] : []),
    ``,
    `Tap a button below to open WhatsApp with the message pre-filled:`,
  ];

  const inlineKeyboard: Array<Array<{ text: string; url: string }>> = [];
  if (input.customerPhone?.trim()) {
    const phone = input.customerPhone.trim();
    inlineKeyboard.push([
      {
        text: "📩 WA: Order Received",
        url: buildWaLink(phone, buildOrderReceivedMessage(orderPayload)),
      },
      {
        text: "✅ WA: Confirm Stock",
        url: buildWaLink(phone, buildConfirmStockMessage(orderPayload)),
      },
    ]);
    inlineKeyboard.push([
      {
        text: "💳 WA: Payment Info",
        url: buildWaLink(phone, buildPaymentMessage(orderPayload)),
      },
      {
        text: "🚚 WA: Dispatched",
        url: buildWaLink(phone, buildDispatchMessage(orderPayload)),
      },
    ]);
  }
  inlineKeyboard.push([
    {
      text: "📦 Open Admin Orders",
      url: "https://makersark.in/admin/orders",
    },
  ]);

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: lines.join("\n"),
          parse_mode: "HTML",
          disable_web_page_preview: true,
          reply_markup: { inline_keyboard: inlineKeyboard },
        }),
        signal: AbortSignal.timeout(5000),
      }
    );

    if (!res.ok) {
      const errText = await res.text().catch(() => "Telegram API error");
      console.error("Telegram order alert failed:", res.status, errText);
      return { ok: false, error: `HTTP ${res.status}` };
    }

    return { ok: true };
  } catch (err) {
    console.error("Telegram order alert error:", err);
    return { ok: false, error: "Network or timeout error" };
  }
}
