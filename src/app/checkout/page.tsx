"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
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
} from "@/lib/cart";
import {
  ArrowLeft,
  ArrowUpRight,
  Banknote,
  CheckCircle2,
  CreditCard,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Truck,
  X,
} from "lucide-react";

type PaymentMethod = "cod" | "upi" | "card";

const FREE_SHIPPING_THRESHOLD = 999;
const SHIPPING_FEE = 79;

function createIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `ord-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export default function CheckoutPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [checkedOut, setCheckedOut] = useState(false);
  const [placedOrderCode, setPlacedOrderCode] = useState<string | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [authChecking, setAuthChecking] = useState(Boolean(supabase));

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  useEffect(() => {
    const sync = () => setCartItems(getCartItems());
    sync();

    const checkSession = async () => {
      if (supabase) {
        const { data } = await supabase.auth.getSession();
        const user = data.session?.user;
        setIsSignedIn(Boolean(user));
        if (user?.email) {
          setCustomerEmail((prev) => prev || user.email || "");
        }
        const metaName = user?.user_metadata?.full_name as string | undefined;
        if (metaName) {
          setCustomerName((prev) => prev || metaName);
        }
      }
      setAuthChecking(false);
      try {
        const stored = localStorage.getItem("gcollection_user");
        if (stored) {
          const parsed = JSON.parse(stored) as { name?: string; email?: string };
          if (parsed.name) setCustomerName((prev) => prev || parsed.name || "");
          if (parsed.email) setCustomerEmail((prev) => prev || parsed.email || "");
        }
      } catch {
        // ignore
      }
    };

    void checkSession();
    window.addEventListener(CART_EVENT, sync);
    window.addEventListener("storage", sync);
    window.addEventListener("gcollection_auth_change", checkSession);
    return () => {
      window.removeEventListener(CART_EVENT, sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener("gcollection_auth_change", checkSession);
    };
  }, []);

  const enrichedItems = cartItems
    .map((item) => {
      const product = FEATURED_PRODUCTS.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter(
      (
        x
      ): x is {
        productId: number;
        qty: number;
        product: (typeof FEATURED_PRODUCTS)[number];
      } => x !== null
    );

  const [shippingQuote, setShippingQuote] = useState<{
    shippingFee: number;
    distanceKm: number;
    zoneLabel: string;
    estimatedDays: string;
    city: string | null;
    state: string | null;
  } | null>(null);
  const [quotingShipping, setQuotingShipping] = useState(false);

  const subtotal = enrichedItems.reduce(
    (sum, item) => sum + item.product.price * item.qty,
    0
  );
  const freeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;

  const cleanPincode = pincode.replace(/\D/g, "");
  const hasValidIndianPin = /^[1-9]\d{5}$/.test(cleanPincode);

  useEffect(() => {
    if (!hasValidIndianPin) {
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      setQuotingShipping(true);
      try {
        const res = await fetch(
          `/api/shipping/quote?pincode=${cleanPincode}&subtotal=${subtotal}&paymentMethod=${paymentMethod}`
        );
        const data = (await res.json()) as {
          ok?: boolean;
          quote?: {
            shippingFee: number;
            distanceKm: number;
            zoneLabel: string;
            estimatedDays: string;
            city: string | null;
            state: string | null;
          };
        };
        if (!cancelled && data.ok && data.quote) {
          setShippingQuote(data.quote);
          if (!city.trim() && data.quote.city) {
            setCity(data.quote.city);
          }
        }
      } catch {
        // Keep fallback
      } finally {
        if (!cancelled) setQuotingShipping(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [cleanPincode, hasValidIndianPin, subtotal, paymentMethod, city]);

  const activeShippingQuote = hasValidIndianPin ? shippingQuote : null;
  const shipping =
    enrichedItems.length === 0 || freeShipping
      ? 0
      : (activeShippingQuote?.shippingFee ?? SHIPPING_FEE);
  const total = subtotal + shipping;

  const handleOpenPaymentModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (enrichedItems.length === 0 || checkingOut) return;
    setCheckoutError(null);

    if (
      !customerName.trim() ||
      !customerEmail.trim() ||
      customerPhone.trim().length < 7 ||
      shippingAddress.trim().length < 5 ||
      city.trim().length < 2 ||
      pincode.trim().length < 4
    ) {
      setCheckoutError("Please fill in all delivery details, phone, and pincode.");
      return;
    }

    setShowPaymentModal(true);
  };

  const handleConfirmOrder = async () => {
    if (enrichedItems.length === 0 || checkingOut) return;
    setCheckoutError(null);
    setCheckingOut(true);

    let accessToken: string | undefined;
    if (supabase) {
      const { data: sessionData } = await supabase.auth.getSession();
      accessToken = sessionData.session?.access_token;
    }

    const idempotencyKey = createIdempotencyKey();

    try {
      const res = await fetchWithRetry("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({
          items: enrichedItems.map((item) => ({
            productId: item.product.id,
            qty: item.qty,
          })),
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          customerPhone: customerPhone.trim(),
          shippingAddress: shippingAddress.trim(),
          city: city.trim(),
          pincode: pincode.trim(),
          destination: `${city.trim()}, ${pincode.trim()}`,
          paymentMethod,
          idempotencyKey,
        }),
      });

      const data = (await res.json()) as {
        ok: boolean;
        orderCode?: string;
        totalAmount?: number;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.orderCode) {
        const msg = data.error || "Checkout failed. Please try again.";
        setCheckoutError(msg);
        notifyToast(msg, "error");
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
      setShowPaymentModal(false);
      setCheckedOut(true);
    } catch {
      setCheckoutError("Network error while placing order. Please retry.");
      setCheckingOut(false);
    }
  };

  useEffect(() => {
    if (!showPaymentModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !checkingOut) setShowPaymentModal(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showPaymentModal, checkingOut]);

  return (
    <div className="min-h-screen w-full bg-[#FBF8F4] text-[#3B2418] flex flex-col selection:bg-[#8EC5FF] selection:text-[#3B2418]">
      <Navbar />

      <main
        id="main-content"
        className="flex-1 max-w-6xl w-full mx-auto pt-28 sm:pt-32 pb-28 px-4 sm:px-6 md:px-10"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <Link
              href="/cart"
              className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#2B7EA8] hover:text-[#3B2418] mb-3 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Shopping Bag</span>
            </Link>
            <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight leading-tight">
              Studio <span className="text-[#8EC5FF]">Checkout.</span>
            </h1>
          </div>
        </div>

        {checkedOut ? (
          <div className="rounded-[30px] bg-white border border-[#3B2418]/10 p-10 sm:p-14 text-center shadow-sm max-w-2xl mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-[#8EC5FF]/25 text-[#3B2418] flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black uppercase mb-2">
              Order Placed!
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
              received. We&apos;ve sent you a confirmation email—once our studio verifies stock, we&apos;ll message you on WhatsApp to confirm and share your{" "}
              {paymentMethod === "cod"
                ? "dispatch details (Cash on Delivery)"
                : paymentMethod === "upi"
                  ? "UPI payment link"
                  : "Card / NetBanking payment link"}
              .
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {placedOrderCode && (
                <a
                  href={`https://t.me/makersark_bot?start=${encodeURIComponent(placedOrderCode)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#8EC5FF] hover:bg-[#3B2418] text-[#3B2418] hover:text-white text-xs font-extrabold uppercase tracking-wider transition-colors"
                >
                  <span>Get Live Updates on Telegram</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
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
                <span>Continue Shopping</span>
              </Link>
            </div>
          </div>
        ) : authChecking ? (
          <div className="h-64 rounded-[28px] bg-white border border-[#3B2418]/10 animate-pulse" />
        ) : !isSignedIn ? (
          <div className="rounded-[28px] bg-white border border-[#3B2418]/10 p-10 sm:p-14 text-center max-w-xl mx-auto space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#3B2418] text-[#8EC5FF] flex items-center justify-center mx-auto">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <h2 className="text-2xl font-black uppercase tracking-tight">
              Sign In to Checkout
            </h2>
            <p className="text-xs sm:text-sm text-[#6E5649] max-w-md mx-auto">
              Please sign in to your MakersArk account to complete your order and track delivery.
            </p>
            <Link
              href="/account?next=/checkout"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] text-xs font-black uppercase tracking-wider transition-colors"
            >
              <span>Sign In / Create Account</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        ) : enrichedItems.length === 0 ? (
          <div className="rounded-[28px] bg-white border border-[#3B2418]/10 p-10 sm:p-14 text-center max-w-xl mx-auto space-y-4">
            <h2 className="text-2xl font-black uppercase tracking-tight">
              Your Bag is Empty
            </h2>
            <p className="text-xs sm:text-sm text-[#6E5649]">
              Add supplies from our Shop before proceeding to checkout.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#3B2418] text-white text-xs font-black uppercase tracking-wider"
            >
              <span>Explore Shop</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleOpenPaymentModal}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Left: Delivery Address Form */}
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-[28px] bg-white border border-[#3B2418]/10 p-6 sm:p-8 shadow-xs space-y-5">
                <div className="flex items-center gap-2 border-b border-[#3B2418]/10 pb-4">
                  <MapPin className="w-4 h-4 text-[#2B7EA8]" />
                  <h2 className="text-sm font-black uppercase tracking-wider">
                    Shipping &amp; Contact Details
                  </h2>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-extrabold uppercase tracking-wider text-[#3B2418]/65 mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ananya Nair"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-sm text-[#3B2418] focus:outline-none focus:border-[#8EC5FF]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-extrabold uppercase tracking-wider text-[#3B2418]/65 mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="you@studio.com"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-sm text-[#3B2418] focus:outline-none focus:border-[#8EC5FF]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-[#3B2418]/65 mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-sm text-[#3B2418] focus:outline-none focus:border-[#8EC5FF]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-[#3B2418]/65 mb-1.5">
                    Street Address / Apartment / Landmark
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="House No, Street, Area"
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-sm text-[#3B2418] focus:outline-none focus:border-[#8EC5FF]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-extrabold uppercase tracking-wider text-[#3B2418]/65 mb-1.5">
                      City / State
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Kannur, Kerala"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-sm text-[#3B2418] focus:outline-none focus:border-[#8EC5FF]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-extrabold uppercase tracking-wider text-[#3B2418]/65 mb-1.5">
                      Pincode
                    </label>
                    <input
                      type="text"
                      required
                      inputMode="numeric"
                      placeholder="670001"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-sm text-[#3B2418] focus:outline-none focus:border-[#8EC5FF]"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-[28px] bg-white border border-[#3B2418]/10 p-6 sm:p-8 shadow-xs space-y-4">
                <div className="flex items-center gap-2 border-b border-[#3B2418]/10 pb-4">
                  <CreditCard className="w-4 h-4 text-[#2B7EA8]" />
                  <h2 className="text-sm font-black uppercase tracking-wider">
                    Payment Method
                  </h2>
                </div>

                <div className="grid gap-3">
                  {(
                    [
                      {
                        id: "cod" as const,
                        title: "Cash on Delivery (COD)",
                        desc: "Pay in cash or UPI when your parcel arrives at your doorstep.",
                        icon: Banknote,
                      },
                      {
                        id: "upi" as const,
                        title: "UPI (GPay / PhonePe / Paytm)",
                        desc: "Instant UPI payment confirmation sent after placing your order.",
                        icon: Smartphone,
                      },
                      {
                        id: "card" as const,
                        title: "Debit / Credit Card & NetBanking",
                        desc: "Pay securely via card payment link shared on confirmation.",
                        icon: CreditCard,
                      },
                    ] as const
                  ).map((opt) => {
                    const Icon = opt.icon;
                    const active = paymentMethod === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPaymentMethod(opt.id)}
                        className={`w-full flex items-start gap-3.5 p-4 rounded-2xl border text-left transition-all cursor-pointer ${active
                          ? "bg-[#3B2418] text-white border-[#3B2418] shadow-sm"
                          : "bg-[#FBF8F4] text-[#3B2418] border-[#3B2418]/12 hover:border-[#3B2418]/35"
                          }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${active
                            ? "bg-[#8EC5FF] text-[#3B2418]"
                            : "bg-white text-[#2B7EA8] border border-[#3B2418]/10"
                            }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-black uppercase tracking-wider">
                            {opt.title}
                          </p>
                          <p
                            className={`text-[11px] mt-0.5 ${active ? "text-white/75" : "text-[#6E5649]"
                              }`}
                          >
                            {opt.desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-[24px] bg-white border border-[#3B2418]/10 p-5 sm:p-6 flex items-center gap-3 text-xs text-[#6E5649]">
                <Truck className="w-5 h-5 text-[#2B7EA8] shrink-0" />
                <span>
                  Pan-India dispatch from our Kannur Studio. Free delivery on orders ₹999+.
                </span>
              </div>
            </div>

            {/* Right: Order Summary */}
            <div className="lg:col-span-5 rounded-[30px] bg-[#3B2418] text-white p-6 sm:p-8 shadow-[0_24px_60px_-18px_rgba(59,36,24,0.4)] border border-white/10 lg:sticky lg:top-28 space-y-5">
              <div className="flex items-center justify-between border-b border-white/12 pb-4">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.24em] text-[#8EC5FF]">
                    Order Review
                  </p>
                  <h2 className="text-xl font-black uppercase tracking-tight mt-0.5">
                    Order Summary
                  </h2>
                </div>
                <span className="px-3 py-1 rounded-full bg-white/10 text-[10px] font-extrabold uppercase tracking-wider text-white/85">
                  {enrichedItems.reduce((s, i) => s + i.qty, 0)} Items
                </span>
              </div>

              <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                {enrichedItems.map(({ product, qty }) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={product.image}
                        alt={product.title}
                        className="w-11 h-11 rounded-xl object-cover bg-white shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-white truncate">
                          {product.title}
                        </p>
                        <p className="text-white/60">Qty: {qty}</p>
                      </div>
                    </div>
                    <span className="font-bold text-white shrink-0">
                      ₹{(product.price * qty).toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-black/20 border border-white/10 p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between text-white/75">
                  <span>Subtotal</span>
                  <span className="font-bold text-white">
                    ₹{subtotal.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex items-center justify-between text-white/75">
                  <span>
                    Studio Shipping{" "}
                    {quotingShipping ? (
                      <span className="text-[10px] text-white/55">(calculating...)</span>
                    ) : activeShippingQuote && activeShippingQuote.distanceKm > 0 ? (
                      <span className="text-[10px] text-white/60">
                        ({activeShippingQuote.distanceKm.toLocaleString("en-IN")} km ·{" "}
                        {activeShippingQuote.estimatedDays})
                      </span>
                    ) : null}
                  </span>
                  <span className="font-bold text-[#8EC5FF]">
                    {shipping === 0 ? "FREE" : `₹${shipping}`}
                  </span>
                </div>
                {activeShippingQuote && activeShippingQuote.distanceKm > 0 && (
                  <p className="text-[10px] text-white/60">
                    Kannur (670001) → {activeShippingQuote.city ?? activeShippingQuote.zoneLabel}
                    {activeShippingQuote.state ? `, ${activeShippingQuote.state}` : ""} ·{" "}
                    {activeShippingQuote.zoneLabel}
                  </p>
                )}
                <div className="pt-2.5 border-t border-white/12 flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-white">
                    Total
                  </span>
                  <span className="text-2xl font-black text-[#8EC5FF]">
                    ₹{total.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              {checkoutError && (
                <p className="text-xs font-bold text-red-200 bg-red-950/60 border border-red-400/30 rounded-xl px-3.5 py-2.5">
                  {checkoutError}
                </p>
              )}

              <button
                type="submit"
                disabled={checkingOut}
                className="w-full py-3.5 px-6 rounded-full bg-[#8EC5FF] hover:bg-white disabled:opacity-60 text-[#3B2418] text-xs font-black uppercase tracking-wider transition-colors cursor-pointer"
              >
                {checkingOut ? "Placing Studio Order..." : "Place Studio Order"}
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[10px] text-white/55">
                <ShieldCheck className="w-3.5 h-3.5 text-[#8EC5FF]" />
                <span>Verified pricing &amp; instant order confirmation email</span>
              </div>
            </div>
          </form>
        )}
      </main>

      {showPaymentModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="payment-modal-title"
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-[28px] bg-[#FBF8F4] border border-[#3B2418]/15 p-6 sm:p-7 space-y-5 shadow-[0_24px_60px_rgba(59,36,24,0.35)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#2B7EA8]">
                  How Payment Works
                </p>
                <h3
                  id="payment-modal-title"
                  className="text-xl font-black uppercase tracking-tight text-[#3B2418] mt-1"
                >
                  {paymentMethod === "cod"
                    ? "Cash on Delivery"
                    : paymentMethod === "upi"
                      ? "Studio UPI Payment"
                      : "Card & NetBanking"}
                </h3>
              </div>
              <button
                type="button"
                disabled={checkingOut}
                onClick={() => setShowPaymentModal(false)}
                aria-label="Close payment guide"
                className="p-1.5 rounded-full hover:bg-[#3B2418]/10 text-[#3B2418] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-white border border-[#3B2418]/10 p-4 space-y-3 text-xs text-[#5A4336]">
              <p className="font-bold text-[#3B2418]">
                1. Instant Order Email
              </p>
              <p>
                Soon after placing your order, you&apos;ll receive an email receipt at{" "}
                <span className="font-semibold text-[#3B2418]">
                  {customerEmail}
                </span>
                .
              </p>
              <p className="font-bold text-[#3B2418]">
                2. Stock Check &amp; WhatsApp Confirmation
              </p>
              <p>
                After our Kannur studio verifies stock, we&apos;ll message you on WhatsApp from{" "}
                <span className="font-semibold text-[#3B2418]">
                  +91 94952 17987
                </span>{" "}
                to confirm your order.
              </p>
              <p className="font-bold text-[#3B2418]">
                3.{" "}
                {paymentMethod === "cod"
                  ? "Dispatch & Pay on Delivery"
                  : paymentMethod === "upi"
                    ? "UPI Payment Link & Dispatch"
                    : "Card / NetBanking Link & Dispatch"}
              </p>
              <p>
                {paymentMethod === "cod"
                  ? `Once you confirm on WhatsApp, we'll pack and dispatch your parcel—pay ₹${total.toLocaleString("en-IN")} on delivery.`
                  : paymentMethod === "upi"
                    ? `Once you confirm on WhatsApp, we'll send your UPI payment link/QR for ₹${total.toLocaleString("en-IN")} to complete payment before dispatch.`
                    : `Once you confirm on WhatsApp, we'll send your secure Card / NetBanking payment link for ₹${total.toLocaleString("en-IN")} to complete payment before dispatch.`}
              </p>
            </div>

            <div className="flex items-center justify-between px-4 py-3 rounded-2xl bg-[#3B2418] text-white text-xs">
              <span className="font-bold uppercase tracking-wider text-white/75">
                Payable Total
              </span>
              <span className="text-lg font-black text-[#8EC5FF]">
                ₹{total.toLocaleString("en-IN")}
              </span>
            </div>

            {checkoutError && (
              <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                {checkoutError}
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                disabled={checkingOut}
                onClick={() => void handleConfirmOrder()}
                className="flex-1 py-3.5 px-5 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] disabled:opacity-60 text-white hover:text-[#3B2418] text-xs font-black uppercase tracking-wider transition-colors cursor-pointer"
              >
                {checkingOut ? "Placing Order..." : "Confirm & Place Order"}
              </button>
              <button
                type="button"
                disabled={checkingOut}
                onClick={() => setShowPaymentModal(false)}
                className="py-3.5 px-5 rounded-full bg-white border border-[#3B2418]/15 text-[#3B2418] text-xs font-extrabold uppercase tracking-wider cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
