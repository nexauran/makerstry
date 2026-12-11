"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Bookmark,
  CheckCircle2,
  Heart,
  LogIn,
  LogOut,
  MessageSquare,
  Package,
  Palette,
  Sparkles,
  UserPlus,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CART_EVENT, getCartItems } from "@/lib/cart";
import {
  WISHLIST_EVENT,
  getSavedIdeas,
  getSavedProducts,
} from "@/lib/wishlist";

interface StoredUser {
  name: string;
  email: string;
}

export default function AccountPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [currentUser, setCurrentUser] = useState<StoredUser | null>(null);
  const [savedProductCount, setSavedProductCount] = useState(0);
  const [savedIdeaCount, setSavedIdeaCount] = useState(0);
  const [cartCount, setCartCount] = useState(0);

  // Sync with current user state from localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;

    const checkUser = () => {
      try {
        const stored = localStorage.getItem("gcollection_user");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed && (parsed.name || parsed.email)) {
            setCurrentUser(parsed);
            return;
          }
        }
      } catch {
        // ignore
      }
      setCurrentUser(null);
    };

    const syncCounts = () => {
      setSavedProductCount(getSavedProducts().length);
      setSavedIdeaCount(getSavedIdeas().length);
      setCartCount(
        getCartItems().reduce((sum, item) => sum + item.qty, 0)
      );
    };

    checkUser();
    syncCounts();
    window.addEventListener("storage", checkUser);
    window.addEventListener("gcollection_auth_change", checkUser);
    window.addEventListener(WISHLIST_EVENT, syncCounts);
    window.addEventListener(CART_EVENT, syncCounts);
    return () => {
      window.removeEventListener("storage", checkUser);
      window.removeEventListener("gcollection_auth_change", checkUser);
      window.removeEventListener(WISHLIST_EVENT, syncCounts);
      window.removeEventListener(CART_EVENT, syncCounts);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    const resolvedName =
      name.trim() ||
      email
        .split("@")[0]
        .replace(/[._-]/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());
    const userData: StoredUser = {
      name: resolvedName,
      email: email.trim(),
    };

    if (typeof window !== "undefined") {
      localStorage.setItem("gcollection_user", JSON.stringify(userData));
      window.dispatchEvent(new Event("gcollection_auth_change"));
    }
    setCurrentUser(userData);
  };

  const handleSignOut = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("gcollection_user");
      window.dispatchEvent(new Event("gcollection_auth_change"));
    }
    setCurrentUser(null);
    setName("");
    setEmail("");
    setPassword("");
  };

  return (
    <div className="min-h-screen w-full bg-[#FBF8F4] text-[#3B2418] flex flex-col selection:bg-[#8EC5FF] selection:text-[#3B2418]">
      <Navbar />

      <main className="flex-1 w-full">
        {currentUser ? (
          /* Logged-In Maker Studio Dashboard */
          <section className="w-full pt-28 sm:pt-32 pb-16 px-4 sm:px-6 md:px-10">
            <div className="max-w-5xl mx-auto space-y-8">
              {/* Espresso Member Banner */}
              <div className="relative overflow-hidden rounded-[28px] sm:rounded-[34px] bg-[#3B2418] text-white p-6 sm:p-10 border border-white/10 shadow-[0_24px_60px_-20px_rgba(59,36,24,0.5)]">
                {/* Ambient Studio Glow & Tactile Grain */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -right-20 w-72 h-72 rounded-full blur-[90px]"
                  style={{ background: "rgba(142, 197, 255, 0.18)" }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-60"
                  style={{
                    backgroundImage:
                      "radial-gradient(rgba(255,255,255,0.08) 1px, transparent 0)",
                    backgroundSize: "18px 18px",
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 rounded-[20px] sm:rounded-[26px] border border-white/[0.08]"
                />

                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="flex items-center gap-4 sm:gap-5">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#8EC5FF] text-[#3B2418] flex items-center justify-center font-black text-2xl sm:text-3xl border-2 border-white/90 ring-4 ring-[#8EC5FF]/25 shrink-0 shadow-lg">
                      {currentUser.name
                        ? currentUser.name.charAt(0).toUpperCase()
                        : "M"}
                    </div>
                    <div className="min-w-0">
                      <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#8EC5FF] mb-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Verified Maker</span>
                      </div>
                      <h1 className="text-2xl sm:text-4xl font-black uppercase tracking-tight leading-none truncate">
                        {currentUser.name}
                      </h1>
                      <p className="text-xs sm:text-sm text-white/70 mt-1.5 truncate">
                        {currentUser.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
                    <Link
                      href="/shop"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#8EC5FF] hover:bg-white text-[#3B2418] text-xs font-extrabold uppercase tracking-wider transition-colors"
                    >
                      <span>Shop</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white text-white hover:text-[#3B2418] border border-white/15 text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Live Account Activity Strip */}
              <div className="rounded-[24px] bg-white border border-[#3B2418]/10 shadow-sm grid grid-cols-3 divide-x divide-[#3B2418]/10">
                <Link
                  href="/wishlist"
                  className="p-5 sm:p-6 hover:bg-[#FBF8F4] transition-colors"
                >
                  <p className="text-2xl sm:text-3xl font-black text-[#3B2418]">
                    {savedProductCount}
                  </p>
                  <p className="mt-1 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#2B7EA8]">
                    Saved Supplies
                  </p>
                </Link>
                <Link
                  href="/wishlist"
                  className="p-5 sm:p-6 hover:bg-[#FBF8F4] transition-colors"
                >
                  <p className="text-2xl sm:text-3xl font-black text-[#3B2418]">
                    {savedIdeaCount}
                  </p>
                  <p className="mt-1 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#2B7EA8]">
                    Pinned Boards
                  </p>
                </Link>
                <Link
                  href="/cart"
                  className="p-5 sm:p-6 hover:bg-[#FBF8F4] transition-colors"
                >
                  <p className="text-2xl sm:text-3xl font-black text-[#3B2418]">
                    {cartCount}
                  </p>
                  <p className="mt-1 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#2B7EA8]">
                    In Your Bag
                  </p>
                </Link>
              </div>

              {/* Quick Studio Actions Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    href: "/my-order",
                    title: "My Orders",
                    desc: "Track Kannur studio dispatches & past kits",
                    Icon: Package,
                    visibility: "",
                  },
                  {
                    href: "/wishlist",
                    title: "Saved & Wishlist",
                    desc: "Review pinned moodboards and saved supplies",
                    Icon: Heart,
                    visibility: "",
                  },
                  {
                    href: "/become-a-creator",
                    title: "Become a Creator",
                    desc: "Share your craft reels, co-curate kits & join the studio",
                    Icon: Palette,
                    visibility: "",
                  },
                  {
                    href: "/contact",
                    title: "Studio Concierge",
                    desc: "Need help with an order or custom kit?",
                    Icon: MessageSquare,
                    visibility: "lg:hidden",
                  },
                  {
                    href: "/about",
                    title: "About Us",
                    desc: "Kannur craft roots, materials & studio story",
                    Icon: BookOpen,
                    visibility: "hidden lg:flex",
                  },
                ].map(({ href, title, desc, Icon, visibility }) => (
                  <Link
                    key={`${href}-${title}`}
                    href={href}
                    className={`group p-5 sm:p-6 rounded-[24px] bg-white border border-[#3B2418]/10 hover:border-[#8EC5FF] shadow-sm hover:shadow-md transition-all items-center justify-between gap-4 ${
                      visibility || "flex"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-11 h-11 rounded-2xl bg-[#F2E8DA]/80 group-hover:bg-[#8EC5FF]/35 flex items-center justify-center transition-colors shrink-0">
                        <Icon className="w-5 h-5 text-[#3B2418]" />
                      </div>
                      <div>
                        <h2 className="text-sm sm:text-base font-black uppercase tracking-tight text-[#3B2418]">
                          {title}
                        </h2>
                        <p className="text-xs text-[#3B2418]/65 mt-0.5">{desc}</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#2B7EA8] group-hover:translate-x-1 transition-transform shrink-0" />
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ) : (
          /* Logged-Out Editorial Auth Studio */
          <section className="relative w-full overflow-hidden pt-28 sm:pt-32 pb-16 px-4 sm:px-6 md:px-10">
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

            <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              {/* Left Column: Editorial Welcome & Perks */}
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#3B2418]/70">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8EC5FF]" />
                  <span>MakersArk Studio Account</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-black uppercase tracking-tight leading-[0.98]">
                  Your Creative Table.
                </h1>

                <p className="text-sm text-[#3B2418]/75 font-light max-w-md leading-relaxed">
                  Sign in to keep your pinned moodboards, saved craft supplies, and studio orders together in one calm place.
                </p>

                <div className="space-y-3 pt-2">
                  {[
                    {
                      Icon: Bookmark,
                      text: "Pin & revisit moodboards from Discover",
                    },
                    {
                      Icon: Package,
                      text: "Track Kannur studio orders & dispatches",
                    },
                    {
                      Icon: Sparkles,
                      text: "Save favorite pigments, paper & DIY kits",
                    },
                  ].map(({ Icon, text }) => (
                    <div
                      key={text}
                      className="flex items-center gap-3 text-xs sm:text-sm font-semibold text-[#3B2418]/85"
                    >
                      <span className="w-8 h-8 rounded-full bg-white border border-[#3B2418]/10 flex items-center justify-center shrink-0 shadow-xs">
                        <Icon className="w-3.5 h-3.5 text-[#2B7EA8]" />
                      </span>
                      <span>{text}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Clean Auth Card */}
              <div className="lg:col-span-6">
                <div className="max-w-md mx-auto lg:ml-auto lg:mr-0 rounded-[28px] bg-white border border-[#3B2418]/10 shadow-[0_22px_50px_-15px_rgba(59,36,24,0.12)] p-6 sm:p-8">
                  {/* Segmented Toggle */}
                  <div className="grid grid-cols-2 p-1 rounded-full bg-[#F2E8DA]/80 border border-[#3B2418]/10 mb-6">
                    <button
                      type="button"
                      onClick={() => setIsLogin(true)}
                      className={`py-2 rounded-full text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                        isLogin
                          ? "bg-[#3B2418] text-white shadow-sm"
                          : "text-[#3B2418]/70 hover:text-[#3B2418]"
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsLogin(false)}
                      className={`py-2 rounded-full text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                        !isLogin
                          ? "bg-[#3B2418] text-white shadow-sm"
                          : "text-[#3B2418]/70 hover:text-[#3B2418]"
                      }`}
                    >
                      Create Account
                    </button>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLogin && (
                      <div>
                        <label
                          htmlFor="account-name"
                          className="block text-[11px] font-extrabold uppercase tracking-wider text-[#3B2418]/70 mb-1.5"
                        >
                          Full Name
                        </label>
                        <input
                          id="account-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Ananya Nair"
                          className="w-full px-4 py-3 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-sm text-[#3B2418] placeholder:text-[#3B2418]/40 focus:outline-none focus:border-[#8EC5FF] focus:ring-2 focus:ring-[#8EC5FF]/30 transition-all"
                        />
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="account-email"
                        className="block text-[11px] font-extrabold uppercase tracking-wider text-[#3B2418]/70 mb-1.5"
                      >
                        Email Address
                      </label>
                      <input
                        id="account-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@studio.com"
                        className="w-full px-4 py-3 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-sm text-[#3B2418] placeholder:text-[#3B2418]/40 focus:outline-none focus:border-[#8EC5FF] focus:ring-2 focus:ring-[#8EC5FF]/30 transition-all"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="account-password"
                        className="block text-[11px] font-extrabold uppercase tracking-wider text-[#3B2418]/70 mb-1.5"
                      >
                        Password
                      </label>
                      <input
                        id="account-password"
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-4 py-3 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-sm text-[#3B2418] placeholder:text-[#3B2418]/40 focus:outline-none focus:border-[#8EC5FF] focus:ring-2 focus:ring-[#8EC5FF]/30 transition-all"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] text-xs font-black uppercase tracking-wider transition-colors shadow-sm cursor-pointer"
                    >
                      {isLogin ? (
                        <>
                          <LogIn className="w-4 h-4" />
                          <span>Sign In</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-4 h-4" />
                          <span>Create Account</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
