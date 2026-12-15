"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ClipboardCheck, CreditCard, MessageCircle, Truck } from "lucide-react";
import { AdminSectionShell, type OrderRow } from "@/components/AdminSectionShell";
import { supabase } from "@/lib/supabase";
import { getProducts } from "@/sanity/lib/queries";

function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.startsWith("0") && digits.length === 11) {
    return `91${digits.slice(1)}`;
  }
  return digits;
}

function buildWaLink(phone: string, message: string): string {
  return `https://wa.me/${normalizeIndianPhone(phone)}?text=${encodeURIComponent(message)}`;
}

function formatOrderMethod(paymentMethod?: string | null): string {
  if (paymentMethod === "upi") return "UPI (GPay / PhonePe / Paytm)";
  if (paymentMethod === "card") return "Card / NetBanking";
  return "Cash on Delivery (COD)";
}

function formatOrderItemsSummary(order: OrderRow): string[] {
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

function buildOrderReceivedMessage(order: OrderRow): string {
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

function buildConfirmStockMessage(order: OrderRow): string {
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

function buildPaymentMessage(order: OrderRow): string {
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

function buildDispatchMessage(order: OrderRow): string {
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

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);

  const loadOrders = useCallback(async () => {
    if (!supabase) return;
    const [{ data }, products] = await Promise.all([
      supabase
        .from("orders")
        .select("*, order_items(id, product_id, qty, unit_price)")
        .order("created_at", { ascending: false }),
      getProducts(),
    ]);
    if (data) {
      const titleMap = new Map(products.map((p) => [p.id, p.title]));
      const mapped = (data as OrderRow[]).map((order) => ({
        ...order,
        order_items: (order.order_items ?? []).map((item) => ({
          ...item,
          title: titleMap.get(item.product_id) ?? `Product #${item.product_id}`,
        })),
      }));
      setOrders(mapped);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadOrders());
  }, [loadOrders]);

  const updateOrderStatus = async (orderId: string, status: string) => {
    if (!supabase) return;
    await supabase.from("orders").update({ status }).eq("id", orderId);
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
  };

  return (
    <AdminSectionShell
      title="Orders Management."
      subtitle="Review customer orders, send pre-loaded WhatsApp replies, and update fulfillment status."
      onRefresh={() => void loadOrders()}
    >
      {() => (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="rounded-[24px] bg-white border border-[#3B2418]/10 p-10 text-center text-sm text-[#6E5649]">
              No orders yet.
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-[24px] bg-white border border-[#3B2418]/10 p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3B2418]/10 pb-3">
                  <div>
                    <span className="text-sm font-black uppercase tracking-tight text-[#3B2418]">
                      {order.order_code}
                    </span>
                    {order.payment_method && (
                      <span className="ml-2 px-2 py-0.5 rounded-full bg-[#8EC5FF]/25 text-[#2C5F8D] text-[10px] font-black uppercase tracking-wider">
                        {order.payment_method}
                      </span>
                    )}
                    <span className="text-xs text-[#6E5649] ml-3">
                      {new Date(order.created_at).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-base font-black text-[#3B2418]">
                      ₹{order.total_amount.toLocaleString("en-IN")}
                    </span>
                    <select
                      value={order.status}
                      onChange={(e) =>
                        void updateOrderStatus(order.id, e.target.value)
                      }
                      className="rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-[#FBF8F4] border border-[#3B2418]/15 text-[#3B2418]"
                    >
                      <option value="order_placed">Order Placed</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4 text-xs text-[#6E5649]">
                  <div>
                    <p className="font-bold text-[#3B2418]">
                      {order.customer_name || "Guest Maker"} (
                      {order.customer_email || "No email"})
                    </p>
                    {order.customer_phone && <p>Phone: {order.customer_phone}</p>}
                    {order.shipping_address ? (
                      <p>
                        {order.shipping_address}
                        {order.city ? `, ${order.city}` : ""}
                        {order.pincode ? ` - ${order.pincode}` : ""}
                      </p>
                    ) : (
                      <p>Destination: {order.destination}</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    {order.order_items && order.order_items.length > 0 ? (
                      order.order_items.map((item) => (
                        <div key={item.id} className="flex justify-between">
                          <span>
                            {item.title} × {item.qty}
                          </span>
                          <span className="font-semibold text-[#3B2418]">
                            ₹{(item.unit_price * item.qty).toLocaleString("en-IN")}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-[#8E7364]">No line items recorded.</p>
                    )}
                  </div>
                </div>

                {order.customer_phone && (
                  <div className="pt-3 border-t border-[#3B2418]/10 flex flex-wrap items-center gap-2">
                    <a
                      href={buildWaLink(
                        order.customer_phone,
                        buildOrderReceivedMessage(order)
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FBF8F4] hover:bg-[#F2E8DA] border border-[#3B2418]/15 text-[#3B2418] text-[10px] font-extrabold uppercase tracking-wider transition-colors"
                    >
                      <ClipboardCheck className="w-3.5 h-3.5 text-[#2C5F8D]" />
                      <span>WhatsApp: Order Received</span>
                    </a>
                    <a
                      href={buildWaLink(
                        order.customer_phone,
                        buildConfirmStockMessage(order)
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-[10px] font-extrabold uppercase tracking-wider transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp: Confirm Stock</span>
                    </a>
                    <a
                      href={buildWaLink(
                        order.customer_phone,
                        buildPaymentMessage(order)
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FBF8F4] hover:bg-[#F2E8DA] border border-[#3B2418]/15 text-[#3B2418] text-[10px] font-extrabold uppercase tracking-wider transition-colors"
                    >
                      <CreditCard className="w-3.5 h-3.5 text-[#2C5F8D]" />
                      <span>WhatsApp: Send Payment Info</span>
                    </a>
                    <a
                      href={buildWaLink(
                        order.customer_phone,
                        buildDispatchMessage(order)
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FBF8F4] hover:bg-[#F2E8DA] border border-[#3B2418]/15 text-[#3B2418] text-[10px] font-extrabold uppercase tracking-wider transition-colors"
                    >
                      <Truck className="w-3.5 h-3.5 text-[#2C5F8D]" />
                      <span>WhatsApp: Dispatched</span>
                    </a>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </AdminSectionShell>
  );
}
