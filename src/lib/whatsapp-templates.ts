export interface WhatsAppOrderPayload {
  order_code: string;
  customer_name?: string | null;
  total_amount: number;
  payment_method?: string | null;
  order_items?: Array<{
    product_id: number;
    qty: number;
    unit_price: number;
    title?: string;
  }>;
}

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.startsWith("0") && digits.length === 11) {
    return `91${digits.slice(1)}`;
  }
  return digits;
}

export function buildWaLink(phone: string, message: string): string {
  return `https://wa.me/${normalizeIndianPhone(phone)}?text=${encodeURIComponent(message)}`;
}

export function formatOrderMethod(paymentMethod?: string | null): string {
  if (paymentMethod === "upi") return "UPI (GPay / PhonePe / Paytm)";
  if (paymentMethod === "card") return "Card / NetBanking";
  return "Cash on Delivery (COD)";
}

function formatOrderItemsSummary(order: WhatsAppOrderPayload): string[] {
  const items = order.order_items ?? [];
  if (items.length === 0) return [];
  return [
    `*Items:*`,
    ...items.map(
      (item) =>
        `  • ${item.title ?? `Product #${item.product_id}`} × ${item.qty} — ₹${(item.unit_price * item.qty).toLocaleString("en-IN")}`
    ),
  ];
}

export function buildOrderReceivedMessage(order: WhatsAppOrderPayload): string {
  const name = order.customer_name?.trim() || "Maker";
  const totalStr = `₹${order.total_amount.toLocaleString("en-IN")}`;
  const method = formatOrderMethod(order.payment_method);
  const itemsLines = formatOrderItemsSummary(order);

  return [
    `✦ *MAKERSARK STUDIO · KANNUR*`,
    `_Order Received_`,
    `────────────────────`,
    `Hi *${name}*, thank you for shopping with *MakersArk*!`,
    ``,
    `We have received your studio order:`,
    `• *Order ID:* \`#${order.order_code}\``,
    `• *Order Total:* *${totalStr}*`,
    `• *Payment:* ${method}`,
    ...(itemsLines.length > 0 ? [``, ...itemsLines] : []),
    ``,
    `Our Kannur studio team is verifying stock for your items and will message you shortly to confirm.`,
    `────────────────────`,
    `_makersark.in · Handmade in Kannur_`,
  ].join("\n");
}

export function buildConfirmStockMessage(order: WhatsAppOrderPayload): string {
  const name = order.customer_name?.trim() || "Maker";
  const totalStr = `₹${order.total_amount.toLocaleString("en-IN")}`;
  const method = formatOrderMethod(order.payment_method);
  const itemsLines = formatOrderItemsSummary(order);
  const nextStep =
    order.payment_method === "cod"
      ? "share your dispatch details"
      : "share your payment details";

  return [
    `✦ *MAKERSARK STUDIO · KANNUR*`,
    `_Stock Verified & Ready_`,
    `────────────────────`,
    `Hi *${name}*, great news — every item in your order is in stock and reserved for you!`,
    ``,
    `• *Order ID:* \`#${order.order_code}\``,
    `• *Order Total:* *${totalStr}*`,
    `• *Payment:* ${method}`,
    ...(itemsLines.length > 0 ? [``, ...itemsLines] : []),
    ``,
    `Please reply *CONFIRM* to confirm this order so we can ${nextStep}.`,
    `────────────────────`,
    `_makersark.in · Handmade in Kannur_`,
  ].join("\n");
}

export function buildPaymentMessage(order: WhatsAppOrderPayload): string {
  const name = order.customer_name?.trim() || "Maker";
  const totalStr = `₹${order.total_amount.toLocaleString("en-IN")}`;

  if (order.payment_method === "cod") {
    return [
      `✦ *MAKERSARK STUDIO · KANNUR*`,
      `_Order Confirmed · Cash on Delivery_`,
      `────────────────────`,
      `Thank you for confirming, *${name}*!`,
      ``,
      `• *Order ID:* \`#${order.order_code}\``,
      `• *Payable on Delivery:* *${totalStr}*`,
      ``,
      `We are carefully packing your parcel at our Kannur studio and will share tracking details once dispatched.`,
      `────────────────────`,
      `_makersark.in · Handmade in Kannur_`,
    ].join("\n");
  }

  if (order.payment_method === "upi") {
    return [
      `✦ *MAKERSARK STUDIO · KANNUR*`,
      `_UPI Payment Details_`,
      `────────────────────`,
      `Thank you for confirming, *${name}*!`,
      ``,
      `• *Order ID:* \`#${order.order_code}\``,
      `• *Amount Payable:* *${totalStr}*`,
      ``,
      `Please complete your UPI payment using our *GPay QR / UPI ID* and share a payment screenshot here. Once verified, we will pack and dispatch your parcel from Kannur!`,
      `────────────────────`,
      `_makersark.in · Handmade in Kannur_`,
    ].join("\n");
  }

  return [
    `✦ *MAKERSARK STUDIO · KANNUR*`,
    `_Secure Payment Link_`,
    `────────────────────`,
    `Thank you for confirming, *${name}*!`,
    ``,
    `• *Order ID:* \`#${order.order_code}\``,
    `• *Amount Payable:* *${totalStr}*`,
    ``,
    `Please complete your Card / NetBanking payment using this link:`,
    `[Paste Link]`,
    ``,
    `Let us know once completed so we can dispatch your parcel from Kannur!`,
    `────────────────────`,
    `_makersark.in · Handmade in Kannur_`,
  ].join("\n");
}

export function buildDispatchMessage(order: WhatsAppOrderPayload): string {
  const name = order.customer_name?.trim() || "Maker";
  return [
    `✦ *MAKERSARK STUDIO · DISPATCHED*`,
    `_On Its Way from Kannur_`,
    `────────────────────`,
    `Hi *${name}*, your order \`#${order.order_code}\` has been packed with care and dispatched from our Kannur studio!`,
    ``,
    `• *Track Order:* https://makersark.in/my-order`,
    ``,
    `Thank you for creating with MakersArk ✨`,
    `────────────────────`,
    `_makersark.in · Handmade in Kannur_`,
  ].join("\n");
}
