import {
  buildConfirmStockMessage,
  buildDispatchMessage,
  buildOrderReceivedMessage,
  buildPaymentMessage,
  buildWaLink,
  formatOrderMethod,
  type WhatsAppOrderPayload,
} from "@/lib/whatsapp-templates";

export interface TelegramInlineButton {
  text: string;
  url?: string;
  callback_data?: string;
}

export interface TelegramOrderAlertInput {
  orderCode: string;
  customerName?: string | null;
  customerEmail?: string | null;
  customerPhone?: string | null;
  shippingAddress?: string | null;
  destination?: string | null;
  paymentMethod?: string | null;
  status?: string | null;
  paymentStatus?: string | null;
  totalAmount: number;
  items: Array<{
    productId: number;
    title: string;
    qty: number;
    unitPrice: number;
  }>;
}

export function escapeTelegramHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function getTelegramConfig(): { botToken: string; chatId: string } | null {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!botToken || !chatId) return null;
  return { botToken, chatId };
}

export async function callTelegramApi(
  method: string,
  payload: Record<string, unknown>
): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const config = getTelegramConfig();
  if (!config) return { ok: false, skipped: true };

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${config.botToken}/${method}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(5000),
      }
    );

    if (!res.ok) {
      const errText = await res.text().catch(() => "Telegram API error");
      console.error(`Telegram ${method} failed:`, res.status, errText);
      return { ok: false, error: `HTTP ${res.status}` };
    }

    return { ok: true };
  } catch (err) {
    console.error(`Telegram ${method} error:`, err);
    return { ok: false, error: "Network or timeout error" };
  }
}

export async function sendTelegramMessage(
  text: string,
  inlineKeyboard?: TelegramInlineButton[][],
  chatIdOverride?: string
): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const config = getTelegramConfig();
  if (!config) return { ok: false, skipped: true };

  return callTelegramApi("sendMessage", {
    chat_id: chatIdOverride ?? config.chatId,
    text,
    parse_mode: "HTML",
    disable_web_page_preview: true,
    ...(inlineKeyboard ? { reply_markup: { inline_keyboard: inlineKeyboard } } : {}),
  });
}

export async function editTelegramMessage(
  chatId: string | number,
  messageId: number,
  text: string,
  inlineKeyboard?: TelegramInlineButton[][]
): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  return callTelegramApi("editMessageText", {
    chat_id: chatId,
    message_id: messageId,
    text,
    parse_mode: "HTML",
    disable_web_page_preview: true,
    ...(inlineKeyboard ? { reply_markup: { inline_keyboard: inlineKeyboard } } : {}),
  });
}

export async function answerTelegramCallback(
  callbackQueryId: string,
  text: string
): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  return callTelegramApi("answerCallbackQuery", {
    callback_query_id: callbackQueryId,
    text,
    show_alert: false,
  });
}

export function buildOrderTelegramContent(input: TelegramOrderAlertInput): {
  text: string;
  inlineKeyboard: TelegramInlineButton[][];
} {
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
      `• ${escapeTelegramHtml(item.title)} × ${item.qty} — ₹${(item.unitPrice * item.qty).toLocaleString("en-IN")}`
  );

  const highQtyItems = input.items.filter((i) => i.qty >= 3);
  const statusLabel = input.status
    ? input.status.replace(/_/g, " ").toUpperCase()
    : "ORDER PLACED";
  const paymentStatusLabel = input.paymentStatus
    ? input.paymentStatus.replace(/_/g, " ").toUpperCase()
    : null;

  const lines = [
    `🛍 <b>MAKERSARK ORDER · #${escapeTelegramHtml(input.orderCode)}</b>`,
    `📌 <b>Status:</b> ${escapeTelegramHtml(statusLabel)}${paymentStatusLabel ? ` · <b>Pay:</b> ${escapeTelegramHtml(paymentStatusLabel)}` : ""}`,
    ``,
    `👤 <b>Customer:</b> ${escapeTelegramHtml(input.customerName?.trim() || "Maker")}`,
    ...(input.customerPhone
      ? [`📱 <b>Phone:</b> ${escapeTelegramHtml(input.customerPhone)}`]
      : []),
    ...(input.customerEmail
      ? [`✉️ <b>Email:</b> ${escapeTelegramHtml(input.customerEmail)}`]
      : []),
    ...(input.shippingAddress
      ? [`📍 <b>Address:</b> ${escapeTelegramHtml(input.shippingAddress)}`]
      : input.destination
        ? [`📍 <b>Destination:</b> ${escapeTelegramHtml(input.destination)}`]
        : []),
    `💳 <b>Method:</b> ${escapeTelegramHtml(formatOrderMethod(input.paymentMethod))}`,
    `💰 <b>Total:</b> <b>₹${input.totalAmount.toLocaleString("en-IN")}</b>`,
    ...(itemLines.length > 0 ? [``, `<b>Items:</b>`, ...itemLines] : []),
    ...(highQtyItems.length > 0
      ? [
          ``,
          `⚠️ <b>Stock Check Alert:</b> High quantity requested for ${highQtyItems.map((i) => `${escapeTelegramHtml(i.title)} (×${i.qty})`).join(", ")}.`,
        ]
      : []),
  ];

  const inlineKeyboard: TelegramInlineButton[][] = [];
  if (input.customerPhone?.trim()) {
    const phone = input.customerPhone.trim();
    inlineKeyboard.push([
      {
        text: "📩 WA: Received",
        url: buildWaLink(phone, buildOrderReceivedMessage(orderPayload)),
      },
      {
        text: "✅ WA: Confirm Stock",
        url: buildWaLink(phone, buildConfirmStockMessage(orderPayload)),
      },
    ]);
    inlineKeyboard.push([
      {
        text: "💳 WA: Payment",
        url: buildWaLink(phone, buildPaymentMessage(orderPayload)),
      },
      {
        text: "🚚 WA: Dispatched",
        url: buildWaLink(phone, buildDispatchMessage(orderPayload)),
      },
    ]);
  }

  inlineKeyboard.push([
    { text: "✅ Confirm", callback_data: `ord:confirmed:${input.orderCode}` },
    { text: "💰 Mark Paid", callback_data: `ord:paid:${input.orderCode}` },
  ]);
  inlineKeyboard.push([
    { text: "📦 Dispatched", callback_data: `ord:shipped:${input.orderCode}` },
    { text: "❌ Cancel", callback_data: `ord:cancelled:${input.orderCode}` },
  ]);
  inlineKeyboard.push([
    { text: "🔗 Open Admin Orders", url: "https://makersark.in/admin/orders" },
  ]);

  return { text: lines.join("\n"), inlineKeyboard };
}

export async function sendTelegramOrderAlert(
  input: TelegramOrderAlertInput
): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const { text, inlineKeyboard } = buildOrderTelegramContent(input);
  return sendTelegramMessage(text, inlineKeyboard);
}

export async function sendTelegramSignupAlert(input: {
  name: string;
  email: string;
}): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const text = [
    `✨ <b>NEW MAKER SIGNUP</b>`,
    `👤 <b>Name:</b> ${escapeTelegramHtml(input.name)}`,
    `✉️ <b>Email:</b> ${escapeTelegramHtml(input.email)}`,
  ].join("\n");
  return sendTelegramMessage(text);
}

export async function sendTelegramNewsletterAlert(input: {
  email: string;
}): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const text = [
    `📬 <b>NEW NEWSLETTER SUBSCRIBER</b>`,
    `✉️ <b>Email:</b> ${escapeTelegramHtml(input.email)}`,
  ].join("\n");
  return sendTelegramMessage(text);
}

export async function sendTelegramContactAlert(input: {
  topic: string;
  name: string;
  email: string;
  orderId?: string;
  message: string;
}): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const text = [
    `💬 <b>NEW CONTACT INQUIRY</b>`,
    `🏷 <b>Topic:</b> ${escapeTelegramHtml(input.topic)}`,
    `👤 <b>From:</b> ${escapeTelegramHtml(input.name)} (${escapeTelegramHtml(input.email)})`,
    ...(input.orderId ? [`🧾 <b>Order:</b> #${escapeTelegramHtml(input.orderId)}`] : []),
    ``,
    escapeTelegramHtml(input.message.slice(0, 800)),
  ].join("\n");
  return sendTelegramMessage(text);
}

export async function sendTelegramCreatorAlert(input: {
  specialty: string;
  name: string;
  email: string;
  handle: string;
}): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const text = [
    `🎨 <b>NEW CREATOR APPLICATION</b>`,
    `👤 <b>Name:</b> ${escapeTelegramHtml(input.name)}`,
    `🛠 <b>Specialty:</b> ${escapeTelegramHtml(input.specialty)}`,
    `📱 <b>Handle:</b> ${escapeTelegramHtml(input.handle)}`,
    `✉️ <b>Email:</b> ${escapeTelegramHtml(input.email)}`,
  ].join("\n");
  return sendTelegramMessage(text);
}

export async function sendTelegramErrorAlert(input: {
  source: string;
  message: string;
}): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const text = [
    `🚨 <b>MAKERSARK SERVER ALERT</b>`,
    `📍 <b>Source:</b> ${escapeTelegramHtml(input.source)}`,
    `⚠️ <b>Error:</b> ${escapeTelegramHtml(input.message.slice(0, 600))}`,
  ].join("\n");
  return sendTelegramMessage(text);
}
