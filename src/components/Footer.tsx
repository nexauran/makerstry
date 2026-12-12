"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Mail, MapPin } from "lucide-react";
import { COOKIE_RESET_EVENT } from "@/components/CookieConsent";
import { supabase } from "@/lib/supabase";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;

    if (supabase) {
      await supabase
        .from("newsletter_subscribers")
        .insert({ email: trimmed });
    }

    fetch("/api/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "newsletter", email: trimmed }),
    }).catch(() => {});

    setSubscribed(true);
    setEmail("");
    setTimeout(() => setSubscribed(false), 3000);
  };

  return (
    <footer className="relative w-full overflow-hidden bg-[#3B2418] text-[#FBF8F4] border-t border-white/12 pt-16 sm:pt-20 pb-28 lg:pb-12 px-4 sm:px-6 md:px-10">
      {/* Subtle Ambient Glow */}
      <div
        className="absolute -top-32 right-0 w-96 h-96 rounded-full pointer-events-none opacity-15 blur-3xl"
        style={{
          background: "radial-gradient(circle, #8EC5FF 0%, transparent 70%)",
        }}
      />

      <div className="relative max-w-6xl mx-auto">
        {/* Top Newsletter / Studio Dispatch Card */}
        <div className="rounded-[28px] sm:rounded-[34px] bg-white/[0.06] backdrop-blur-xl border border-white/12 p-6 sm:p-8 lg:p-10 mb-14 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-lg">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-extrabold tracking-[0.22em] uppercase text-[#8EC5FF] mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#8EC5FF]" />
              <span>Studio Dispatch</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white leading-tight mb-1.5">
              Fresh Drops &amp;{" "}
              <span className="text-[#8EC5FF]">DIY Inspiration.</span>
            </h3>
            <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
              Get weekly craft reels, limited studio kits, and early access to
              new collections.
            </p>
          </div>

          <form
            onSubmit={handleSubscribe}
            className="w-full lg:w-auto lg:min-w-[380px] flex items-center gap-2 p-1.5 rounded-full bg-white/10 border border-white/15 focus-within:border-[#8EC5FF] transition-colors"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Email address"
              className="flex-1 min-w-0 bg-transparent px-4 py-2.5 text-xs sm:text-sm text-white placeholder:text-white/45 focus:outline-none"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-full bg-[#8EC5FF] hover:bg-white text-[#3B2418] text-xs font-black uppercase tracking-wider inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
            >
              {subscribed ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Joined</span>
                </>
              ) : (
                <>
                  <span>Join</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Main 4-Column Directory */}
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-12 border-b border-white/12">
          {/* Brand Column */}
          <div className="col-span-2 lg:col-span-6 space-y-4">
            <Link href="/" className="inline-block">
              <span className="text-2xl font-black uppercase tracking-[0.2em] text-white">
                MAKERS <span className="text-[#8EC5FF]">ARK</span>
              </span>
            </Link>
            <p className="text-xs sm:text-sm text-white/65 leading-relaxed max-w-xs">
              An online creative studio bringing together curated art supplies,
              solid teak frames, DIY kits, and hands-on craft reels.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] border border-white/12 flex items-center justify-center transition-colors"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-4 h-4"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <Link
                href="/contact"
                aria-label="Email Studio"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] border border-white/12 flex items-center justify-center transition-colors"
              >
                <Mail className="w-4 h-4" />
              </Link>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/8 border border-white/10 text-[10px] font-bold uppercase tracking-wider text-white/75">
                <MapPin className="w-3 h-3 text-[#8EC5FF]" />
                <span>Pan-India</span>
              </span>
            </div>
          </div>

          {/* Shop Links */}
          <div className="col-span-1 lg:col-span-3 space-y-3">
            <div className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#8EC5FF]">
              Marketplace
            </div>
            <ul className="space-y-2.5 text-xs sm:text-sm font-semibold text-white/75">
              <li>
                <Link href="/shop" className="hover:text-white transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/shop/master-artist-bristle-brush-set" className="hover:text-white transition-colors">
                  Art &amp; Painting
                </Link>
              </li>
              <li>
                <Link href="/shop/espresso-linen-hardbound-journal" className="hover:text-white transition-colors">
                  Stationery
                </Link>
              </li>
              <li>
                <Link href="/shop/slow-craft-macrame-diy-kit" className="hover:text-white transition-colors">
                  DIY Kits
                </Link>
              </li>
              <li>
                <Link href="/shop/solid-teak-studio-frame-a4" className="hover:text-white transition-colors">
                  Frames &amp; Decor
                </Link>
              </li>
            </ul>
          </div>

          {/* Explore Links */}
          <div className="col-span-1 lg:col-span-3 space-y-3">
            <div className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#8EC5FF]">
              Explore
            </div>
            <ul className="space-y-2.5 text-xs sm:text-sm font-semibold text-white/75">
              <li>
                <Link href="/discover" className="hover:text-white transition-colors">
                  Studio Reels
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  Our Story
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-white transition-colors">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white transition-colors">
                  Shopping Bag
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* Oversized Editorial Watermark */}
        <div className="py-6 sm:py-8 overflow-hidden select-none pointer-events-none text-center">
          <div className="text-[10.8vw] sm:text-[10vw] lg:text-[7.5rem] font-black uppercase tracking-[0.05em] sm:tracking-[0.08em] leading-none text-white/[0.045] whitespace-nowrap">
            MAKERS ARK
          </div>
        </div>

        {/* Bottom Legal Strip */}
        <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] font-medium text-white/55">
          <span>
            &copy; {new Date().getFullYear()} Makers Ark. All rights reserved.
          </span>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/privacy" className="hover:text-white underline underline-offset-4 transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white underline underline-offset-4 transition-colors">
              Terms
            </Link>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event(COOKIE_RESET_EVENT))}
              className="hover:text-white underline underline-offset-4 cursor-pointer transition-colors"
            >
              Cookie Preferences
            </button>
            <span>Crafted for Creators Across India</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
