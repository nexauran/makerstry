"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CreditCard, MessageCircle, Truck } from "lucide-react";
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

function buildConfirmStockMessage(order: OrderRow): string {
  const name = order.customer_name?.trim() || "Maker";
  const method =
    order.payment_method === "upi"
      ? "UPI"
      : order.payment_method === "card"
        ? "Card / NetBanking"
        : "Cash on Delivery";

  return [
    `*MAKERSARK STUDIO · KANNUR*`,
    `Hi *${name}*, we've verified stock for your order *#${order.order_code}*!`,
    ``,
    `• *Order Total:* ₹${order.total_amount.toLocaleString("en-IN")}`,
    `• *Payment Method:* ${method}`,
    ``,
    `Please reply *CONFIRM* to confirm this order so we can share your ${order.payment_method === "cod" ? "dispatch details" : "payment details"}.`,
  ].join("\n");
}

function buildPaymentMessage(order: OrderRow): string {
  const name = order.customer_name?.trim() || "Maker";
  const totalStr = `₹${order.total_amount.toLocaleString("en-IN")}`;

  if (order.payment_method === "cod") {
    return `Thank you *${name}*! Your MakersArk order *#${order.order_code}* (${totalStr}) is confirmed for *Cash on Delivery*. We are packing your parcel at our Kannur studio.`;
  }

  if (order.payment_method === "upi") {
    return [
      `Thank you for confirming, *${name}*!`,
      `• *Order ID:* #${order.order_code}`,
      `• *Amount Payable:* ${totalStr}`,
      ``,
      `Please complete your UPI payment using our GPay QR / UPI ID and share a screenshot here so we can dispatch your parcel from Kannur!`,
    ].join("\n");
  }

  return [
    `Thank you for confirming, *${name}*!`,
    `• *Order ID:* #${order.order_code}`,
    `• *Amount Payable:* ${totalStr}`,
    ``,
    `Here is your secure Card / NetBanking payment link: [Paste Link]`,
  ].join("\n");
}

function buildDispatchMessage(order: OrderRow): string {
  const name = order.customer_name?.trim() || "Maker";
  return [
    `*MAKERSARK STUDIO · DISPATCHED* ✨`,
    `Hi *${name}*, your order *#${order.order_code}* has been packed with care and dispatched from Kannur!`,
    ``,
    `Track your order anytime at makersark.in/my-order`,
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
