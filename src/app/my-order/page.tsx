"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  MapPin,
  Package,
  RotateCcw,
  Search,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { FEATURED_PRODUCTS } from "@/lib/catalog";
import { addToCart } from "@/lib/cart";
import { supabase } from "@/lib/supabase";

type OrderStatus = "in-transit" | "delivered";

interface StudioOrder {
  id: string;
  date: string;
  status: OrderStatus;
  statusLabel: string;
  stepIndex: number; // 0..3
  trackingNote: string;
  destination: string;
  items: { productId: number; qty: number }[];
}

const SAMPLE_ORDERS: StudioOrder[] = [
  {
    id: "MA-1042",
    date: "10 Dec 2026",
    status: "in-transit",
    statusLabel: "In Transit",
    stepIndex: 2,
    trackingNote: "Dispatched from MakersArk Studio, Kannur · Expected in 2 days",
    destination: "Bengaluru, Karnataka",
    items: [
      { productId: 1, qty: 1 },
      { productId: 2, qty: 1 },
    ],
  },
  {
    id: "MA-1038",
    date: "28 Nov 2026",
    status: "delivered",
    statusLabel: "Delivered",
    stepIndex: 3,
    trackingNote: "Delivered safely in corner-guarded studio box",
    destination: "Kochi, Kerala",
    items: [
      { productId: 3, qty: 1 },
      { productId: 4, qty: 2 },
    ],
  },
];

const TIMELINE_STEPS = [
  "Order Placed",
  "Packed in Kannur",
  "In Transit",
  "Delivered",
];

export default function MyOrderPage() {
  const [searchId, setSearchId] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [reorderedId, setReorderedId] = useState<string | null>(null);
  const [orders, setOrders] = useState<StudioOrder[]>(SAMPLE_ORDERS);
  const [loadingOrders, setLoadingOrders] = useState(Boolean(supabase));
  const [isSignedIn, setIsSignedIn] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    const loadOrders = async () => {
      const { data: userData } = await supabase!.auth.getUser();
      if (!active) return;

      if (!userData.user) {
        setIsSignedIn(false);
        setLoadingOrders(false);
        return;
      }

      setIsSignedIn(true);
      const { data: rows } = await supabase!
        .from("orders")
        .select(
          "order_code, created_at, status, destination, order_items(product_id, qty)"
        )
        .eq("user_id", userData.user.id)
        .order("created_at", { ascending: false });

      if (!active) return;

      if (!rows || rows.length === 0) {
        setOrders([]);
        setLoadingOrders(false);
        return;
      }

      const mapped: StudioOrder[] = rows.map((row) => {
        const isDelivered = row.status === "delivered";
        const isTransit = row.status === "in_transit";
        return {
          id: row.order_code as string,
          date: new Date(row.created_at as string).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
          status: isDelivered ? "delivered" : "in-transit",
          statusLabel: isDelivered
            ? "Delivered"
            : isTransit
              ? "In Transit"
              : "Order Placed",
          stepIndex: isDelivered ? 3 : isTransit ? 2 : 0,
          trackingNote: isDelivered
            ? "Delivered safely in corner-guarded studio box"
            : "Received at MakersArk Studio, Kannur · Preparing dispatch",
          destination: (row.destination as string) || "India",
          items: Array.isArray(row.order_items)
            ? row.order_items.map(
                (it: { product_id: number; qty: number }) => ({
                  productId: it.product_id,
                  qty: it.qty,
                })
              )
            : [],
        };
      });

      setOrders(mapped);
      setLoadingOrders(false);
    };

    void Promise.resolve().then(() => loadOrders());
    window.addEventListener("gcollection_auth_change", loadOrders);
    return () => {
      active = false;
      window.removeEventListener("gcollection_auth_change", loadOrders);
    };
  }, []);

  const filteredOrders = useMemo(() => {
    const q = searchId.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus =
        statusFilter === "all" || order.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        order.id.toLowerCase().includes(q) ||
        order.destination.toLowerCase().includes(q)
      );
    });
  }, [orders, searchId, statusFilter]);

  const handleReorder = (order: StudioOrder) => {
    order.items.forEach((item) => {
      addToCart(item.productId, item.qty);
    });
    setReorderedId(order.id);
    setTimeout(() => setReorderedId(null), 2500);
  };

  return (
    <div className="min-h-screen w-full bg-[#FBF8F4] text-[#3B2418] flex flex-col selection:bg-[#8EC5FF] selection:text-[#3B2418]">
      <Navbar />

      <main id="main-content" className="flex-1 w-full">
        {/* Editorial Hero + Order Lookup */}
        <section className="relative w-full overflow-hidden bg-[#FBF8F4] pt-28 sm:pt-32 pb-10 sm:pb-14 px-4 sm:px-6 md:px-10 border-b border-[#3B2418]/10">
          <img
            src="/hero/hero-bg-5.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-12 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(to bottom, #FBF8F4 0%, rgba(251,248,244,0.82) 50%, #FBF8F4 100%)",
            }}
          />

          <div className="relative z-10 max-w-5xl mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#3B2418]/70">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8EC5FF]" />
                <span>Kannur Studio Dispatches</span>
              </div>
              <h1 className="text-4xl sm:text-5xl font-black uppercase tracking-tight leading-none">
                My Orders.
              </h1>
              <p className="text-xs sm:text-sm text-[#3B2418]/70 max-w-md">
                Track pan-India shipments, review packed craft supplies, or reorder your favorite kits in one tap.
              </p>
            </div>

            {/* Order ID Search */}
            <div className="w-full lg:w-80 relative">
              <Search className="w-4 h-4 text-[#2B7EA8] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                placeholder="Track by Order ID (e.g. MA-1042)..."
                aria-label="Search order by ID"
                className="w-full pl-11 pr-10 py-3 rounded-full bg-white border border-[#3B2418]/15 text-xs sm:text-sm font-semibold text-[#3B2418] placeholder:text-[#3B2418]/45 focus:outline-none focus:border-[#8EC5FF] focus:ring-2 focus:ring-[#8EC5FF]/30 shadow-xs transition-all"
              />
              {searchId && (
                <button
                  type="button"
                  onClick={() => setSearchId("")}
                  aria-label="Clear search"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#3B2418]/50 hover:text-[#3B2418] p-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Orders List Section */}
        <section className="w-full py-10 sm:py-14 px-4 sm:px-6 md:px-10">
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Status Filter Pills */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="inline-flex p-1 rounded-full bg-[#F2E8DA]/80 border border-[#3B2418]/10">
                {(
                  [
                    ["all", "All Orders"],
                    ["in-transit", "In Transit"],
                    ["delivered", "Delivered"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStatusFilter(key)}
                    className={`px-4 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider transition-colors cursor-pointer ${
                      statusFilter === key
                        ? "bg-[#3B2418] text-white shadow-xs"
                        : "text-[#3B2418]/75 hover:text-[#3B2418]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <span className="font-mono text-[11px] font-bold text-[#3B2418]/55 uppercase">
                {filteredOrders.length}{" "}
                {filteredOrders.length === 1 ? "ORDER" : "ORDERS"}
              </span>
            </div>

            {loadingOrders ? (
              <div className="space-y-4" aria-label="Loading orders">
                {[1, 2].map((n) => (
                  <div
                    key={n}
                    className="h-44 rounded-[26px] bg-white border border-[#3B2418]/10 animate-pulse"
                  />
                ))}
              </div>
            ) : !isSignedIn ? (
              <div className="rounded-[28px] bg-white border border-[#3B2418]/10 p-10 sm:p-14 text-center shadow-xs space-y-4 max-w-xl mx-auto">
                <div className="w-12 h-12 rounded-2xl bg-[#3B2418] text-[#8EC5FF] flex items-center justify-center mx-auto">
                  <Package className="w-5 h-5" />
                </div>
                <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight">
                  Sign In to View Your Orders
                </h2>
                <p className="text-xs sm:text-sm text-[#3B2418]/65 max-w-sm mx-auto">
                  Please sign in to your MakersArk account to view your orders, track deliveries, or reorder kits.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <Link
                    href="/account?next=/my-order"
                    className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] text-xs font-extrabold uppercase tracking-wider transition-colors"
                  >
                    <span>Sign In / Create Account</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="rounded-[28px] bg-white border border-[#3B2418]/10 p-10 sm:p-14 text-center shadow-xs space-y-4">
                <div className="w-12 h-12 rounded-full bg-[#F2E8DA] flex items-center justify-center mx-auto">
                  <Package className="w-5 h-5 text-[#3B2418]" />
                </div>
                <h2 className="text-xl font-black uppercase tracking-tight">
                  {isSignedIn && orders.length === 0
                    ? "No Orders Yet"
                    : "No Matching Orders"}
                </h2>
                <p className="text-xs sm:text-sm text-[#3B2418]/65 max-w-sm mx-auto">
                  {isSignedIn && orders.length === 0
                    ? "Once you place an order from the MakersArk Shop, you can track packing and delivery right here."
                    : "We couldn't find an order matching your filter. Try clearing the search or explore our shop."}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSearchId("");
                      setStatusFilter("all");
                    }}
                    className="px-5 py-2.5 rounded-full bg-[#F2E8DA] text-[#3B2418] text-xs font-extrabold uppercase tracking-wider cursor-pointer"
                  >
                    Reset Filters
                  </button>
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#3B2418] text-white text-xs font-extrabold uppercase tracking-wider"
                  >
                    <span>Explore Shop</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#8EC5FF]" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredOrders.map((order) => {
                  const enriched = order.items
                    .map((line) => {
                      const product = FEATURED_PRODUCTS.find(
                        (p) => p.id === line.productId
                      );
                      return product ? { ...line, product } : null;
                    })
                    .filter((x): x is NonNullable<typeof x> => x !== null);

                  const total = enriched.reduce(
                    (sum, line) => sum + line.product.price * line.qty,
                    0
                  );
                  const isReordered = reorderedId === order.id;

                  return (
                    <div
                      key={order.id}
                      className="rounded-[26px] bg-white border border-[#3B2418]/10 shadow-[0_14px_36px_-16px_rgba(59,36,24,0.10)] overflow-hidden"
                    >
                      {/* Order Header */}
                      <div className="px-5 sm:px-7 py-4 bg-[#FBF8F4] border-b border-[#3B2418]/10 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-3 sm:gap-5">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-[#3B2418]/50">
                              Order ID
                            </p>
                            <p className="text-sm sm:text-base font-black text-[#3B2418]">
                              #{order.id}
                            </p>
                          </div>
                          <span className="w-px h-7 bg-[#3B2418]/10" />
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-[#3B2418]/50">
                              Placed On
                            </p>
                            <p className="text-xs sm:text-sm font-bold text-[#3B2418]">
                              {order.date}
                            </p>
                          </div>
                          <span className="w-px h-7 bg-[#3B2418]/10 hidden sm:block" />
                          <div className="hidden sm:block">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-[#3B2418]/50">
                              Destination
                            </p>
                            <p className="text-xs sm:text-sm font-bold text-[#3B2418] inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-[#2B7EA8]" />
                              {order.destination}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              order.status === "in-transit"
                                ? "bg-[#8EC5FF]/35 text-[#3B2418]"
                                : "bg-[#3B2418] text-white"
                            }`}
                          >
                            {order.status === "in-transit" ? (
                              <Truck className="w-3 h-3 text-[#2B7EA8]" />
                            ) : (
                              <CheckCircle2 className="w-3 h-3 text-[#8EC5FF]" />
                            )}
                            {order.statusLabel}
                          </span>
                          <span className="text-base sm:text-lg font-black text-[#3B2418]">
                            ₹{total}
                          </span>
                        </div>
                      </div>

                      {/* 4-Step Delivery Timeline */}
                      <div className="px-5 sm:px-7 py-5 border-b border-[#3B2418]/10">
                        <p className="text-xs font-semibold text-[#3B2418]/75 mb-4">
                          {order.trackingNote}
                        </p>
                        <div className="grid grid-cols-4 gap-2">
                          {TIMELINE_STEPS.map((label, idx) => {
                            const reached = idx <= order.stepIndex;
                            return (
                              <div key={label} className="space-y-2">
                                <div
                                  className={`h-1.5 rounded-full ${
                                    reached ? "bg-[#8EC5FF]" : "bg-[#F2E8DA]"
                                  }`}
                                />
                                <p
                                  className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-wide ${
                                    reached
                                      ? "text-[#3B2418]"
                                      : "text-[#3B2418]/40"
                                  }`}
                                >
                                  {label}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Ordered Items & Actions */}
                      <div className="p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
                          {enriched.map(({ product, qty }) => (
                            <Link
                              key={product.id}
                              href={`/shop/${product.slug}`}
                              className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#FBF8F4] border border-[#3B2418]/10 hover:border-[#8EC5FF] transition-colors"
                            >
                              <img
                                src={product.image}
                                alt={product.title}
                                className="w-12 h-12 rounded-xl object-cover shrink-0 bg-[#F2E8DA]"
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-black text-[#3B2418] truncate">
                                  {product.title}
                                </p>
                                <p className="text-[11px] font-semibold text-[#3B2418]/65 mt-0.5">
                                  Qty {qty} · ₹{product.price * qty}
                                </p>
                              </div>
                            </Link>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                          <a
                            href={`https://t.me/makersark_bot?start=${encodeURIComponent(order.id)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#8EC5FF]/25 hover:bg-[#8EC5FF] text-[#3B2418] text-xs font-black uppercase tracking-wider transition-colors"
                          >
                            <span>Telegram Updates</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => handleReorder(order)}
                            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-black uppercase tracking-wider transition-colors cursor-pointer ${
                              isReordered
                                ? "bg-[#8EC5FF] text-[#3B2418]"
                                : "bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418]"
                            }`}
                          >
                            {isReordered ? (
                              <>
                                <ShoppingBag className="w-3.5 h-3.5" />
                                <span>Added to Bag</span>
                              </>
                            ) : (
                              <>
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>Reorder</span>
                              </>
                            )}
                          </button>

                          <Link
                            href="/contact"
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#FBF8F4] hover:bg-[#F2E8DA] text-[#3B2418] border border-[#3B2418]/15 text-xs font-extrabold uppercase tracking-wider transition-colors"
                          >
                            <span>Need Help</span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
