"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { FEATURED_PRODUCTS } from "@/lib/catalog";
import { supabase } from "@/lib/supabase";
import { trackEvent } from "@/lib/analytics";
import { notifyToast } from "@/lib/toast";
import { fetchWithRetry } from "@/lib/fetchWithRetry";
import {
  CART_EVENT,
  CartItem,
  clearCart,
  getCartItems,
  removeFromCart,
  updateCartQty,
} from "@/lib/cart";
import {
  ArrowUpRight,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";

const FREE_SHIPPING_THRESHOLD = 999;
const SHIPPING_FEE = 79;

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [checkedOut, setCheckedOut] = useState(false);
  const [placedOrderCode, setPlacedOrderCode] = useState<string | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);

  useEffect(() => {
    const sync = () => setCartItems(getCartItems());
    sync();
    window.addEventListener(CART_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CART_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const enrichedItems = cartItems
    .map((item) => {
      const product = FEATURED_PRODUCTS.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((x): x is { productId: number; qty: number; product: (typeof FEATURED_PRODUCTS)[number] } => x !== null);

  const subtotal = enrichedItems.reduce(
    (sum, item) => sum + item.product.price * item.qty,
    0
  );
  const freeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
  const shipping = enrichedItems.length === 0 || freeShipping ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPct = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  const handleCheckout = async () => {
    if (enrichedItems.length === 0 || checkingOut) return;
    setCheckingOut(true);

    let customerEmail: string | undefined;
    let customerName: string | undefined;
    let accessToken: string | undefined;

    try {
      const stored = localStorage.getItem("gcollection_user");
      if (stored) {
        const parsed = JSON.parse(stored) as { name?: string; email?: string };
        customerEmail = parsed.email || undefined;
        customerName = parsed.name || undefined;
      }
    } catch {
      // ignore
    }

    if (supabase) {
      const { data: sessionData } = await supabase.auth.getSession();
      accessToken = sessionData.session?.access_token;
      const user = sessionData.session?.user;
      if (user?.email) customerEmail = user.email;
      if (user?.user_metadata?.full_name) {
        customerName = user.user_metadata.full_name as string;
      }
    }

    try {
      const res = await fetchWithRetry("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({
          items: enrichedItems.map((item) => ({
            productId: item.product.id,
            qty: item.qty,
          })),
          customerName,
          customerEmail,
          destination: "India",
        }),
      });

      const data = (await res.json()) as {
        ok: boolean;
        orderCode?: string;
        totalAmount?: number;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.orderCode) {
        notifyToast(data.error || "Checkout failed. Please try again.", "error");
        setCheckingOut(false);
        return;
      }

      trackEvent("purchase", {
        order_code: data.orderCode,
        total_amount: data.totalAmount ?? total,
      });
      notifyToast(`Order #${data.orderCode} confirmed!`, "success");
      setPlacedOrderCode(data.orderCode);
      clearCart();
      setCheckingOut(false);
      setCheckedOut(true);
    } catch {
      setCheckingOut(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#FBF8F4] text-[#3B2418] selection:bg-[#8EC5FF] selection:text-[#3B2418]">
      <Navbar />

      <main id="main-content" className="max-w-6xl mx-auto pt-28 sm:pt-32 pb-28 px-4 sm:px-6 md:px-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F2E8DA] border border-[#3B2418]/10 text-[11px] font-bold tracking-[0.24em] uppercase text-[#3B2418] mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#8EC5FF]" />
              <span>SHOPPING CART</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight leading-tight">
              Your Studio{" "}
              <span className="text-[#8EC5FF]">Bag.</span>
            </h1>
          </div>

          <Link
            href="/"
            className="w-fit inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] text-xs font-extrabold uppercase tracking-wider transition-colors"
          >
            <span>Continue Shopping</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {checkedOut ? (
          <div className="rounded-[32px] bg-white border border-[#3B2418]/10 p-10 sm:p-14 text-center shadow-sm">
            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-[#8EC5FF]/25 flex items-center justify-center text-[#3B2418]">
              <CheckCircle2 className="w-7 h-7 text-[#2B7EA8]" />
            </div>
            <h2 className="text-2xl font-black uppercase tracking-tight mb-2">
              Order Request Received
            </h2>
            <p className="text-sm text-[#3B2418]/70 max-w-md mx-auto mb-6">
              Thank you for crafting with Makers Ark!{" "}
              {placedOrderCode && (
                <>
                  Your order{" "}
                  <span className="font-black text-[#3B2418]">
                    #{placedOrderCode}
                  </span>{" "}
                  is{" "}
                </>
              )}
              {!placedOrderCode && "Your studio items are "}
              reserved and ready for confirmation.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/my-order"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] text-xs font-extrabold uppercase tracking-wider transition-colors"
              >
                <span>Track Order</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FBF8F4] hover:bg-[#F2E8DA] text-[#3B2418] border border-[#3B2418]/15 text-xs font-extrabold uppercase tracking-wider transition-colors"
              >
                <span>Back to Shop</span>
              </Link>
            </div>
          </div>
        ) : enrichedItems.length === 0 ? (
          <div className="relative overflow-hidden rounded-[28px] sm:rounded-[34px] bg-white border border-[#3B2418]/10 shadow-[0_22px_50px_-15px_rgba(59,36,24,0.10)] p-7 sm:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-45"
              style={{
                background:
                  "radial-gradient(circle, rgba(142,197,255,0.45) 0%, transparent 70%)",
              }}
            />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-7 space-y-5 text-left">
                <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-[#2B7EA8]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8EC5FF]" />
                  <span>Your Bag is Empty</span>
                </div>

                <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-[#3B2418] leading-[1.02]">
                  Start Your Studio Kit.
                </h2>

                <p className="text-xs sm:text-sm text-[#3B2418]/70 max-w-md leading-relaxed">
                  Add studio pigments, 180 GSM archival journals, solid teak frames, or starter DIY kits to pack your MakersArk box.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] text-xs font-black uppercase tracking-wider transition-colors shadow-sm"
                  >
                    <span>Explore Shop</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/wishlist"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FBF8F4] hover:bg-[#F2E8DA] text-[#3B2418] border border-[#3B2418]/12 text-xs font-black uppercase tracking-wider transition-colors"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 text-[#2B7EA8]" />
                    <span>View Wishlist</span>
                  </Link>
                </div>
              </div>

              {/* Right Mini Stacked Polaroid Preview */}
              <div className="lg:col-span-5 relative py-3 px-2 sm:px-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 rounded-[24px] bg-[#E8DCCA]/75 -rotate-3"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 rounded-[24px] bg-[#8EC5FF]/35 rotate-2"
                />
                <div className="relative z-10 grid grid-cols-2 gap-3.5">
                  <Link
                    href="/shop/master-artist-bristle-brush-set"
                    className="group relative bg-white p-2 pb-3 rounded-lg shadow-lg border border-[#3B2418]/10 -rotate-2 hover:rotate-0 transition-transform"
                  >
                    <div className="w-12 h-2.5 bg-[#8EC5FF]/75 absolute -top-1.5 left-1/2 -translate-x-1/2" />
                    <div className="relative aspect-square rounded overflow-hidden bg-[#F2E8DA]">
                      <img
                        src="/hero/hero-bg-1.jpg"
                        alt="Master Artist Bristle Brush Set"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <p className="mt-2 text-[10px] font-extrabold text-center truncate text-[#3B2418]">
                      Bristle Brush Set
                    </p>
                    <p className="text-[9px] font-bold text-center text-[#2B7EA8]">
                      ₹649
                    </p>
                  </Link>

                  <Link
                    href="/shop/solid-teak-studio-frame-a4"
                    className="group relative bg-white p-2 pb-3 rounded-lg shadow-lg border border-[#3B2418]/10 rotate-2 hover:rotate-0 mt-3 transition-transform"
                  >
                    <div className="w-12 h-2.5 bg-[#8EC5FF]/75 absolute -top-1.5 left-1/2 -translate-x-1/2" />
                    <div className="relative aspect-square rounded overflow-hidden bg-[#F2E8DA]">
                      <img
                        src="/hero/hero-bg-3.jpg"
                        alt="Solid Teak Studio Frame"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <p className="mt-2 text-[10px] font-extrabold text-center truncate text-[#3B2418]">
                      Teak Frame (A4)
                    </p>
                    <p className="text-[9px] font-bold text-center text-[#2B7EA8]">
                      ₹899
                    </p>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-8 space-y-4">
              {/* Free Shipping Progress */}
              <div className="rounded-[24px] bg-white border border-[#3B2418]/10 p-4 sm:p-5 shadow-2xs">
                <div className="flex items-center justify-between gap-3 text-xs font-bold mb-2">
                  <span className="inline-flex items-center gap-2 text-[#3B2418]">
                    <Truck className="w-4 h-4 text-[#2B7EA8]" />
                    {freeShipping
                      ? "You unlocked FREE Pan-India Delivery!"
                      : `Add ₹${remainingForFree} more for FREE Pan-India Delivery`}
                  </span>
                  <span className="text-[#3B2418]/60">{progressPct}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#F2E8DA] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#8EC5FF] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {/* Items */}
              {enrichedItems.map(({ product, qty }) => (
                <div
                  key={product.id}
                  className="flex items-center gap-4 p-4 sm:p-5 rounded-[28px] bg-white border border-[#3B2418]/10 shadow-2xs"
                >
                  <Link
                    href={`/shop/${product.slug}`}
                    className="w-20 h-24 sm:w-24 sm:h-28 rounded-2xl overflow-hidden bg-white border border-[#3B2418]/10 shrink-0"
                  >
                    <img
                      src={product.image}
                      alt={product.title}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#2B7EA8] mb-0.5">
                      {product.category}
                    </div>
                    <Link
                      href={`/shop/${product.slug}`}
                      className="text-sm sm:text-base font-black uppercase text-[#3B2418] hover:text-[#2B7EA8] transition-colors line-clamp-1"
                    >
                      {product.title}
                    </Link>
                    <div className="text-xs font-bold text-[#3B2418]/60 mt-0.5 mb-3">
                      ₹{product.price} each
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex items-center rounded-full bg-[#F2E8DA] border border-[#3B2418]/12 p-1">
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, qty - 1)}
                          aria-label="Decrease quantity"
                          className="w-7 h-7 rounded-full flex items-center justify-center text-[#3B2418] hover:bg-white transition-colors cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-black text-[#3B2418]">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, qty + 1)}
                          aria-label="Increase quantity"
                          className="w-7 h-7 rounded-full flex items-center justify-center text-[#3B2418] hover:bg-white transition-colors cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-sm sm:text-base font-black text-[#3B2418]">
                          ₹{product.price * qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          aria-label={`Remove ${product.title}`}
                          className="w-8 h-8 rounded-full bg-[#FBF8F4] hover:bg-rose-50 text-[#3B2418]/60 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-4 rounded-[30px] bg-[#3B2418] text-white p-6 sm:p-7 shadow-[0_18px_40px_rgba(59,36,24,0.18)] lg:sticky lg:top-28">
              <div className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#8EC5FF] mb-4">
                Order Summary
              </div>

              <div className="space-y-3 text-sm pb-5 border-b border-white/15">
                <div className="flex items-center justify-between text-white/80">
                  <span>Subtotal</span>
                  <span className="font-bold text-white">₹{subtotal}</span>
                </div>
                <div className="flex items-center justify-between text-white/80">
                  <span>Shipping</span>
                  <span className="font-bold text-[#8EC5FF]">
                    {shipping === 0 ? "FREE" : `₹${shipping}`}
                  </span>
                </div>
              </div>

              <div className="py-5 flex items-center justify-between">
                <span className="text-sm font-extrabold uppercase tracking-wider">
                  Total
                </span>
                <span className="text-2xl font-black text-[#8EC5FF]">
                  ₹{total}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                className="w-full py-3.5 px-6 rounded-full bg-[#8EC5FF] hover:bg-white text-[#3B2418] text-xs font-black uppercase tracking-wider transition-colors cursor-pointer mb-3"
              >
                Place Studio Order
              </button>

              <button
                type="button"
                onClick={() => clearCart()}
                className="w-full py-2.5 px-4 rounded-full bg-white/10 hover:bg-white/20 text-white/80 text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Clear Bag
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
