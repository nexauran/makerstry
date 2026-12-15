import fs from "node:fs/promises";
import path from "node:path";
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

export type CustomerOrderStage =
  | "order_received"
  | "confirm_stock"
  | "payment_info"
  | "dispatched";

export async function sendTelegramPhoto(
  chatId: string | number,
  imageBuffer: Buffer,
  filename: string,
  caption: string,
  inlineKeyboard?: TelegramInlineButton[][]
): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const config = getTelegramConfig();
  if (!config) return { ok: false, skipped: true };

  try {
    const form = new FormData();
    form.append("chat_id", String(chatId));
    form.append("photo", new Blob([new Uint8Array(imageBuffer)]), filename);
    form.append("caption", caption);
    form.append("parse_mode", "HTML");
    if (inlineKeyboard) {
      form.append(
        "reply_markup",
        JSON.stringify({ inline_keyboard: inlineKeyboard })
      );
    }

    const res = await fetch(
      `https://api.telegram.org/bot${config.botToken}/sendPhoto`,
      {
        method: "POST",
        body: form,
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!res.ok) {
      const errText = await res.text().catch(() => "Telegram sendPhoto error");
      console.error("Telegram sendPhoto failed:", res.status, errText);
      return { ok: false, error: `HTTP ${res.status}` };
    }
    return { ok: true };
  } catch (err) {
    console.error("Telegram sendPhoto error:", err);
    return { ok: false, error: "Network or timeout error" };
  }
}

export async function sendCustomerTelegramUpdate(
  customerChatId: string,
  input: TelegramOrderAlertInput,
  stage: CustomerOrderStage
): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const name = escapeTelegramHtml(input.customerName?.trim() || "Maker");
  const code = escapeTelegramHtml(input.orderCode);
  const totalStr = `₹${input.totalAmount.toLocaleString("en-IN")}`;
  const method = escapeTelegramHtml(formatOrderMethod(input.paymentMethod));
  const itemLines = input.items.map(
    (item) =>
      `  • ${escapeTelegramHtml(item.title)} × ${item.qty} — ₹${(item.unitPrice * item.qty).toLocaleString("en-IN")}`
  );

  if (stage === "order_received") {
    const text = [
      `✦ <b>MAKERSARK STUDIO · KANNUR</b>`,
      `<i>Order Received</i>`,
      `────────────────────`,
      `Hi <b>${name}</b>, thank you for shopping with <b>MakersArk</b>!`,
      ``,
      `We have received your studio order:`,
      `• <b>Order ID:</b> <code>#${code}</code>`,
      `• <b>Order Total:</b> <b>${totalStr}</b>`,
      `• <b>Payment:</b> ${method}`,
      ...(itemLines.length > 0 ? [``, `<b>Items:</b>`, ...itemLines] : []),
      ``,
      `Our Kannur studio team is verifying stock for your items and will message you here shortly to confirm.`,
    ].join("\n");
    return sendTelegramMessage(text, undefined, customerChatId);
  }

  if (stage === "confirm_stock") {
    const nextStep =
      input.paymentMethod === "cod"
        ? "we can start packing your parcel"
        : "we can share your payment details";
    const text = [
      `✦ <b>MAKERSARK STUDIO · KANNUR</b>`,
      `<i>Stock Verified & Ready</i>`,
      `────────────────────`,
      `Hi <b>${name}</b>, great news — every item in your order is in stock and reserved for you!`,
      ``,
      `• <b>Order ID:</b> <code>#${code}</code>`,
      `• <b>Order Total:</b> <b>${totalStr}</b>`,
      `• <b>Payment:</b> ${method}`,
      ...(itemLines.length > 0 ? [``, `<b>Items:</b>`, ...itemLines] : []),
      ``,
      `Tap <b>Confirm Order</b> below so ${nextStep}.`,
    ].join("\n");
    return sendTelegramMessage(
      text,
      [[{ text: "✅ Confirm Order", callback_data: `cust:confirm:${input.orderCode}` }]],
      customerChatId
    );
  }

  if (stage === "payment_info") {
    if (input.paymentMethod === "cod") {
      const text = [
        `✦ <b>MAKERSARK STUDIO · KANNUR</b>`,
        `<i>Order Confirmed · Cash on Delivery</i>`,
        `────────────────────`,
        `Thank you for confirming, <b>${name}</b>!`,
        ``,
        `• <b>Order ID:</b> <code>#${code}</code>`,
        `• <b>Payable on Delivery:</b> <b>${totalStr}</b>`,
        ``,
        `We are carefully packing your parcel at our Kannur studio and will notify you here once dispatched.`,
      ].join("\n");
      return sendTelegramMessage(text, undefined, customerChatId);
    }

    if (input.paymentMethod === "upi") {
      const caption = [
        `✦ <b>MAKERSARK STUDIO · KANNUR</b>`,
        `<i>UPI Payment QR</i>`,
        `────────────────────`,
        `Thank you for confirming, <b>${name}</b>!`,
        ``,
        `• <b>Order ID:</b> <code>#${code}</code>`,
        `• <b>Amount Payable:</b> <b>${totalStr}</b>`,
        ``,
        `Scan this GPay QR to complete your UPI payment and reply with a screenshot on WhatsApp (+91 94952 17987) or here so we can dispatch your parcel from Kannur!`,
      ].join("\n");

      try {
        const qrPath = path.join(process.cwd(), "public", "gpay-qr.png");
        const qrBuffer = await fs.readFile(qrPath);
        const photoRes = await sendTelegramPhoto(
          customerChatId,
          qrBuffer,
          "gpay-qr.png",
          caption
        );
        if (photoRes.ok) return photoRes;
      } catch {
        // Fallback to text message if QR image is unavailable
      }
      return sendTelegramMessage(caption, undefined, customerChatId);
    }

    const cardText = [
      `✦ <b>MAKERSARK STUDIO · KANNUR</b>`,
      `<i>Card / NetBanking Payment</i>`,
      `────────────────────`,
      `Thank you for confirming, <b>${name}</b>!`,
      ``,
      `• <b>Order ID:</b> <code>#${code}</code>`,
      `• <b>Amount Payable:</b> <b>${totalStr}</b>`,
      ``,
      `Our Kannur studio is sharing your secure Card / NetBanking payment link on WhatsApp (+91 94952 17987).`,
    ].join("\n");
    return sendTelegramMessage(cardText, undefined, customerChatId);
  }

  const dispatchText = [
    `✦ <b>MAKERSARK STUDIO · DISPATCHED</b>`,
    `<i>On Its Way from Kannur</i>`,
    `────────────────────`,
    `Hi <b>${name}</b>, your order <code>#${code}</code> has been packed with care and dispatched from our Kannur studio!`,
    ``,
    `Thank you for creating with MakersArk ✨`,
  ].join("\n");
  return sendTelegramMessage(
    dispatchText,
    [[{ text: "📦 Track Order", url: "https://makersark.in/my-order" }]],
    customerChatId
  );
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
