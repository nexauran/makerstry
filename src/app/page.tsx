"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  CURATED_IDEAS,
  FEATURED_PRODUCTS,
  MARKETPLACE_CATEGORIES,
  REEL_PREVIEWS,
} from "@/lib/catalog";
import {
  WISHLIST_EVENT,
  getSavedIdeas,
  getSavedProducts,
  toggleSavedIdea,
  toggleSavedProduct,
} from "@/lib/wishlist";
import {
  CART_EVENT,
  addToCart,
  getCartItems,
  updateCartQty,
  type CartItem,
} from "@/lib/cart";
import {
  ArrowUpRight,
  Bookmark,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  PackageCheck,
  Palette,
  Play,
  Plus,
  Truck,
} from "lucide-react";

export default function Home() {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [activeCategory, setActiveCategory] = useState("All");
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [savedIdeaIds, setSavedIdeaIds] = useState<number[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const ideasViewportRef = useRef<HTMLDivElement | null>(null);
  const ideasTrackRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const [ideaOffset, setIdeaOffset] = useState(0);
  const [maxIdeaOffset, setMaxIdeaOffset] = useState(800);

  const measureIdeasTrack = () => {
    const vp = ideasViewportRef.current;
    const tr = ideasTrackRef.current;
    if (!vp || !tr) return;
    const max = Math.max(0, tr.scrollWidth - vp.clientWidth);
    setMaxIdeaOffset(max);
    setIdeaOffset((prev) => Math.min(prev, max));
  };

  useEffect(() => {
    measureIdeasTrack();
    window.addEventListener("resize", measureIdeasTrack);
    return () => window.removeEventListener("resize", measureIdeasTrack);
  }, []);

  const canScrollLeft = ideaOffset > 2;
  const canScrollRight = ideaOffset < maxIdeaOffset - 2;

  const slideIdeas = (direction: "left" | "right") => {
    const vp = ideasViewportRef.current;
    const tr = ideasTrackRef.current;
    if (!vp || !tr) return;
    const max = Math.max(0, tr.scrollWidth - vp.clientWidth);
    setMaxIdeaOffset(max);
    const step = window.innerWidth < 640 ? 214 : 267 * 2;
    setIdeaOffset((prev) =>
      direction === "left"
        ? Math.max(0, prev - step)
        : Math.min(max, prev + step)
    );
  };

  const toggleSave = (id: number) => {
    setSavedIds(toggleSavedProduct(id));
  };

  const handleToggleIdeaPin = (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    setSavedIdeaIds(toggleSavedIdea(id));
  };

  const handleAddToCart = (id: number) => {
    setCartItems(addToCart(id, 1));
  };

  const handleQtyChange = (id: number, nextQty: number) => {
    setCartItems(updateCartQty(id, nextQty));
  };

  const filteredProducts =
    activeCategory === "All"
      ? FEATURED_PRODUCTS
      : FEATURED_PRODUCTS.filter((p) => p.category === activeCategory);

  useEffect(() => {
    const syncWishlist = () => {
      setSavedIds(getSavedProducts());
      setSavedIdeaIds(getSavedIdeas());
    };
    const syncCart = () => {
      setCartItems(getCartItems());
    };
    syncWishlist();
    syncCart();
    window.addEventListener(WISHLIST_EVENT, syncWishlist);
    window.addEventListener(CART_EVENT, syncCart);
    return () => {
      window.removeEventListener(WISHLIST_EVENT, syncWishlist);
      window.removeEventListener(CART_EVENT, syncCart);
    };
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 14;
      const ny = (e.clientY / window.innerHeight - 0.5) * 14;
      setParallax({ x: nx, y: ny });
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div className="relative w-full bg-[#FBF8F4] text-[#3B2418] overflow-x-hidden selection:bg-[#8EC5FF] selection:text-[#3B2418]">
      {/* Site Top Navbar */}
      <Navbar />

      {/* =====================================================================
          HERO SECTION
      ===================================================================== */}
      <section className="relative min-h-[100svh] w-full flex flex-col justify-between pt-28 sm:pt-24 md:pt-24 pb-6 sm:pb-8 lg:pb-6 overflow-hidden">
        {/* 1. REBUILT PREMIUM WARM CREAM STUDIO BACKGROUND (SUBTLE PARALLAX) */}
        <div
          className="absolute inset-[-16px] z-0 pointer-events-none select-none transition-transform duration-700 ease-out"
          style={{
            transform: `translate3d(${-parallax.x * 0.55}px, ${-parallax.y * 0.55}px, 0)`,
          }}
        >
          {/* Warm Soft Cream Radial Spotlight */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 75% 65% at 50% 44%, #FFFFFF 0%, #FBF8F4 45%, #F2E8DA 100%)",
            }}
          />

          {/* Subtle Masked Dot-Matrix Craft Grid */}
          <div
            className="absolute inset-0 opacity-[0.05]"
            style={{
              backgroundImage: "radial-gradient(#3B2418 1px, transparent 1px)",
              backgroundSize: "28px 28px",
              maskImage:
                "radial-gradient(ellipse 68% 60% at 50% 46%, transparent 22%, black 85%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 68% 60% at 50% 46%, transparent 22%, black 85%)",
            }}
          />

          {/* Organic Cream Ribbon Waves & Clean Baby Blue Swooshes (No Glow) */}
          <svg
            viewBox="0 0 1440 900"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full"
          >
            <defs>
              <linearGradient id="homeStudioWave1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F2E8DA" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#FBF8F4" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="homeStudioWave2" x1="100%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#F2E8DA" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>
            </defs>

            <path
              d="M-60 440 C 180 280, 410 340, 560 120 C 310 180, 120 140, -60 220 Z"
              fill="url(#homeStudioWave1)"
            />
            <path
              d="M1500 220 C 1220 320, 1080 540, 880 680 C 1140 620, 1340 660, 1500 540 Z"
              fill="url(#homeStudioWave2)"
            />

            {/* Clean Baby Blue Swoosh — Upper-Left */}
            <path
              d="M -20 180 C 140 145, 250 75, 310 -20 L 270 -20 C 215 60, 115 120, -20 150 Z"
              fill="#8EC5FF"
            />

            {/* Clean Baby Blue Swoosh — Lower-Right */}
            <path
              d="M 1030 920 C 1125 770, 1275 685, 1470 645 L 1470 685 C 1295 720, 1165 795, 1080 920 Z"
              fill="#8EC5FF"
            />
          </svg>

          {/* Fine Tactile Cotton-Paper Grain */}
          <svg className="absolute inset-0 w-full h-full opacity-[0.025] mix-blend-multiply">
            <filter id="homeStudioPaperGrain">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.85"
                numOctaves="3"
                stitchTiles="stitch"
              />
            </filter>
            <rect width="100%" height="100%" filter="url(#homeStudioPaperGrain)" />
          </svg>
        </div>

        {/* 2. DECORATIVE FABRIC FOLDS (TOP-RIGHT CREAM ROTATED SEAMLESSLY, BOTTOM-LEFT BROWN) */}
        <div
          className="absolute -top-6 -right-14 sm:-top-8 sm:-right-16 md:-top-10 md:-right-20 z-[5] pointer-events-none select-none w-[220px] sm:w-[300px] md:w-[360px] lg:w-[420px] animate-fabric-float"
          style={{ animationDelay: "1.2s" }}
          aria-hidden="true"
        >
          <Image
            src="/exp-assets/cream_fabric_m.png"
            alt="Warm cream fabric texture with M patch"
            width={1024}
            height={768}
            priority
            className="w-full h-auto object-contain -rotate-[38deg]"
          />
        </div>

        <div
          className="absolute -bottom-8 -left-10 sm:-bottom-10 sm:-left-12 md:-bottom-12 md:-left-10 z-[5] pointer-events-none select-none w-[190px] sm:w-[270px] md:w-[340px] lg:w-[400px] animate-fabric-float"
          aria-hidden="true"
        >
          <Image
            src="/exp-assets/brown_fabric_m.png"
            alt="Brown fabric texture with M patch"
            width={1024}
            height={768}
            priority
            className="w-full h-auto object-contain"
          />
        </div>

        {/* 3. MAIN HERO CONTENT */}
        <main className="relative z-20 flex-1 flex flex-col items-center justify-center text-center max-w-4xl mx-auto w-full px-4 sm:px-6 pt-1 pb-4 sm:pt-2 sm:pb-5">
          {/* Centerpiece: MAKERS ARK Logo + Animated Blue Orbital Curve & Sparkles */}
          <div className="group relative flex items-center justify-center w-full max-w-[395px] sm:max-w-[490px] md:max-w-[580px] lg:max-w-[630px] mb-1 sm:mb-2 animate-hero-fade-up cursor-pointer">
            {/* Animated Blue Decorative Orbital Curve Behind Logo */}
            <div className="absolute w-[124%] sm:w-[132%] pointer-events-none select-none z-0 transition-transform duration-500 ease-out group-hover:scale-105">
              <svg
                viewBox="0 0 600 220"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-auto animate-orbit-sway"
                aria-hidden="true"
              >
                <ellipse
                  cx="300"
                  cy="110"
                  rx="280"
                  ry="72"
                  transform="rotate(-8 300 110)"
                  stroke="#8EC5FF"
                  strokeWidth="2.4"
                />
                <ellipse
                  cx="300"
                  cy="110"
                  rx="264"
                  ry="62"
                  transform="rotate(-8 300 110)"
                  stroke="#3B2418"
                  strokeOpacity="0.22"
                  strokeWidth="1.2"
                  strokeDasharray="8 12"
                  className="animate-orbit-dash"
                />
              </svg>
            </div>

            {/* Left-Bottom 4-Point Sparkle */}
            <svg
              viewBox="0 0 36 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="absolute -left-4 sm:-left-10 bottom-5 sm:bottom-8 w-6 h-6 sm:w-8 sm:h-8 pointer-events-none select-none z-0 animate-sparkle-twinkle transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:-translate-x-2 group-hover:translate-y-1 group-hover:scale-125 group-hover:rotate-12"
              aria-hidden="true"
            >
              <path
                d="M18 2L21.5 14.5L34 18L21.5 21.5L18 34L14.5 21.5L2 18L14.5 14.5L18 2Z"
                fill="#8EC5FF"
                stroke="#3B2418"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>

            {/* Right-Top 4-Point Sparkle */}
            <svg
              viewBox="0 0 36 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="absolute -right-3 sm:-right-8 top-3 sm:top-5 w-7 h-7 sm:w-9 sm:h-9 pointer-events-none select-none z-0 animate-sparkle-twinkle transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:translate-x-2 group-hover:-translate-y-1 group-hover:scale-125 group-hover:-rotate-12"
              style={{ animationDelay: "1.6s" }}
              aria-hidden="true"
            >
              <path
                d="M18 2L21.5 14.5L34 18L21.5 21.5L18 34L14.5 21.5L2 18L14.5 14.5L18 2Z"
                fill="#8EC5FF"
                stroke="#3B2418"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>

            {/* Main MAKERS ARK Transparent Logo PNG */}
            <div className="relative z-10 w-full transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-[1.06] group-hover:-translate-y-2 group-hover:-rotate-1 group-active:scale-[0.98]">
              <Image
                src="/exp-assets/makers_ark_clean_no_background.png"
                alt="MAKERS ARK"
                width={1024}
                height={682}
                priority
                className="w-full h-auto object-contain transition-all duration-500 drop-shadow-[0_10px_20px_rgba(59,36,24,0.1)] group-hover:drop-shadow-[0_24px_38px_rgba(59,36,24,0.22)]"
              />
            </div>
          </div>

          {/* Below Logo: THE CREATIVE ECOSYSTEM */}
          <h1 className="mt-3 sm:mt-4 text-base md:text-lg font-black tracking-[0.34em] sm:tracking-[0.42em] uppercase text-[#3B2418]">
            THE <span className="text-[#8EC5FF]">CREATIVE</span> ECOSYSTEM
          </h1>

          {/* Minimal Core Message: SHOP • DISCOVER • LEARN • CREATE */}
          <div className="mt-2 inline-flex items-center gap-2 sm:gap-2.5 text-[11px] font-bold tracking-[0.24em] sm:tracking-[0.28em] uppercase text-[#3B2418]/75">
            <span>SHOP</span>
            <span className="w-1 h-1 rounded-full bg-[#8EC5FF]" />
            <span>DISCOVER</span>
            <span className="w-1 h-1 rounded-full bg-[#8EC5FF]" />
            <span>LEARN</span>
            <span className="w-1 h-1 rounded-full bg-[#8EC5FF]" />
            <span>CREATE</span>
          </div>

          {/* Main Headline */}
          <h2 className="mt-6 sm:mt-8 text-lg sm:text-xl md:text-2xl font-black uppercase tracking-tight text-[#3B2418] leading-tight">
            DISCOVER MORE. CREATE MORE.
          </h2>

          {/* Brand Description */}
          <p className="mt-2 text-[11px] sm:text-xs text-[#3B2418]/75 max-w-md mx-auto leading-relaxed font-medium px-2">
            Your destination for creative products, art and craft supplies, stationery, gifts, accessories and everyday lifestyle essentials.
          </p>

          {/* Call-To-Action Buttons */}
          <div className="mt-4 sm:mt-5 grid grid-cols-2 sm:flex sm:flex-row items-center justify-center gap-2.5 sm:gap-4 w-full sm:w-auto">
            {/* Primary CTA: SHOP NOW ↗ */}
            <Link
              href="/shop"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-8 py-3 sm:py-3.5 rounded-full bg-[#3B2418] hover:bg-[#2A1810] text-[#FFFFFF] font-extrabold text-[11px] sm:text-sm tracking-wide shadow-[0_8px_22px_rgba(59,36,24,0.2)] hover:shadow-[0_10px_28px_rgba(59,36,24,0.28)] hover:-translate-y-0.5 active:scale-95 transition-all duration-200 whitespace-nowrap group"
            >
              <span>SHOP NOW</span>
              <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#8EC5FF] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
            </Link>

            {/* Secondary CTA: EXPLORE COLLECTIONS */}
            <Link
              href="/shop"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-8 py-3 sm:py-3.5 rounded-full bg-[#F2E8DA] hover:bg-[#FFFFFF] text-[#3B2418] font-extrabold text-[11px] sm:text-sm tracking-wide border-2 border-[#3B2418] hover:-translate-y-0.5 active:scale-95 transition-all duration-200 whitespace-nowrap"
            >
              <span>EXPLORE COLLECTIONS</span>
            </Link>
          </div>
        </main>

        {/* 4. MINIMALIST SCROLL INDICATOR */}
        <div className="relative z-20 pt-2 pb-1 flex flex-col items-center justify-center gap-1 select-none pointer-events-none">
          <span className="text-[10px] font-bold tracking-[0.18em] uppercase text-[#3B2418]">
            Scroll Down
          </span>
          <div className="flex flex-col items-center -space-y-2 text-[#8EC5FF]">
            <ChevronDown className="w-4 h-4 stroke-[2.5]" />
            <ChevronDown className="w-4 h-4 stroke-[2.5] text-[#3B2418]" />
          </div>
        </div>
      </section>

      {/* =====================================================================
          EDITORIAL MARQUEE TICKER BAR (SINGLE LINE + HORIZONTAL ANIMATION)
      ===================================================================== */}
      <div className="w-full bg-[#3B2418] text-[#F2E8DA] py-3.5 border-y border-[#3B2418] overflow-hidden">
        <div className="flex w-max whitespace-nowrap animate-marquee hover:[animation-play-state:paused]">
          {[0, 1].map((dupIndex) => (
            <div
              key={dupIndex}
              aria-hidden={dupIndex === 1}
              className="flex items-center gap-6 sm:gap-8 pr-6 sm:pr-8 text-xs font-extrabold tracking-[0.26em] uppercase shrink-0"
            >
              <span>CREATIVE MARKETPLACE</span>
              <span className="w-1.5 h-1.5 bg-[#8EC5FF] inline-block shrink-0" />
              <span>ARTS, FRAMES &amp; DIYS</span>
              <span className="w-1.5 h-1.5 bg-[#8EC5FF] inline-block shrink-0" />
              <span>DIY TUTORIALS</span>
              <span className="w-1.5 h-1.5 bg-[#8EC5FF] inline-block shrink-0" />
              <span>INSPIRATION</span>
              <span className="w-1.5 h-1.5 bg-[#8EC5FF] inline-block shrink-0" />
              <span>MAKER COMMUNITY</span>
              <span className="w-1.5 h-1.5 bg-[#8EC5FF] inline-block shrink-0" />
            </div>
          ))}
        </div>
      </div>

      {/* =====================================================================
          FEATURED MARKETPLACE & CATEGORIES
      ===================================================================== */}
      {/* Phase 1: Creative Marketplace */}
      <section className="relative w-full bg-[#FBF8F4] py-16 sm:py-24 px-4 sm:px-6 md:px-10">
        <div className="max-w-6xl mx-auto">
          {/* Section Header */}
          <div className="flex items-end justify-between gap-3 mb-5 sm:mb-8">
            <div className="min-w-0">
              <h2 className="text-xl sm:text-3xl md:text-[2.5rem] font-black uppercase tracking-tight text-[#3B2418] leading-[1.08]">
                Curated Supplies &amp;{" "}
                <span className="underline decoration-[#8EC5FF] decoration-[3px] sm:decoration-4 underline-offset-[5px]">
                  Kits.
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-[#3B2418]/60 font-medium mt-1.5 hidden sm:block">
                Studio-tested art supplies, stationery, and ready-to-make kits.
              </p>
            </div>

            <Link
              href="/shop"
              className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 sm:px-6 sm:py-3 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-[#FFFFFF] hover:text-[#3B2418] text-[11px] sm:text-xs font-extrabold uppercase tracking-wider transition-all duration-200 shadow-sm group"
            >
              <span className="sm:hidden">All</span>
              <span className="hidden sm:inline">View All Products</span>
              <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#8EC5FF] group-hover:text-[#3B2418] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </Link>
          </div>

          {/* Interactive Indexed Collection Chips */}
          <div className="-mx-4 px-4 overflow-x-auto no-scrollbar snap-x snap-proximity scroll-pl-4 scroll-smooth py-6 -my-3.5 mb-5 sm:mb-7 [mask-image:linear-gradient(to_right,black_0%,black_calc(100%-24px),transparent_100%)] sm:[mask-image:none]">
            <div className="inline-flex items-center gap-2 sm:gap-2.5 whitespace-nowrap pr-6 sm:pr-4">
              {MARKETPLACE_CATEGORIES.map((category, idx) => {
                const count =
                  category === "All"
                    ? FEATURED_PRODUCTS.length
                    : FEATURED_PRODUCTS.filter((p) => p.category === category)
                      .length;
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={`snap-start inline-flex items-center gap-2 px-3.5 py-2 sm:px-4 sm:py-2 rounded-full text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.11em] transition-all duration-200 cursor-pointer active:scale-95 ${isActive
                      ? "bg-[#3B2418] text-[#FFFFFF] border border-[#3B2418] shadow-[0_4px_10px_rgba(59,36,24,0.16)]"
                      : "bg-[#FFFFFF] text-[#3B2418]/85 border border-[#3B2418]/12 hover:border-[#3B2418]/30 shadow-[0_2px_6px_rgba(59,36,24,0.04)]"
                      }`}
                  >
                    <span
                      className={`text-[10px] font-bold ${isActive ? "text-[#F2E8DA]/70" : "text-[#3B2418]/45"
                        }`}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{category}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-black leading-none ${isActive
                        ? "bg-[#8EC5FF] text-[#3B2418]"
                        : "bg-[#F2E8DA] text-[#3B2418]"
                        }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2-Per-Line Mobile / 4-Per-Line Desktop Product Grid (Custom Hybrid Model) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {filteredProducts.map((product) => {
              const isSaved = savedIds.includes(product.id);
              const cartQty =
                cartItems.find((item) => item.productId === product.id)?.qty ??
                0;
              return (
                <div
                  key={product.id}
                  className="group relative w-full overflow-hidden flex flex-col rounded-[28px] sm:rounded-[42px] border-[3px] border-white shadow-[0_8px_20px_rgba(59,36,24,0.10)] hover:-translate-y-1.5 transition-all duration-300"
                >
                  {/* Top Full-Bleed Image (4/5) + Deep Espresso Gradient Overlay */}
                  <Link
                    href={`/shop/${product.slug}`}
                    className="relative w-full aspect-[4/5] overflow-hidden bg-white block"
                  >
                    <img
                      src={product.image}
                      alt={product.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Gradient Overlay (#3B2418 at 95%) */}
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          "linear-gradient(to top, rgba(59, 36, 24, 0.95) 0%, rgba(59, 36, 24, 0.33) 48%, transparent 100%)",
                      }}
                    />

                    {/* Top-Right Price Pill */}
                    <div className="absolute top-0 inset-x-0 p-3 sm:p-[20px] flex items-center justify-end z-10">
                      <span className="px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-white/80 backdrop-blur-md border border-[#3B2418]/10 text-[#3B2418] text-xs sm:text-sm font-bold tracking-tight">
                        ₹{product.price}
                      </span>
                    </div>

                    {/* Bottom Overlay Text */}
                    <div className="absolute inset-x-0 bottom-0 p-3 sm:p-[20px] z-10 text-left">
                      <div className="text-[9px] sm:text-[10px] font-bold tracking-[0.2em] uppercase text-[#8EC5FF] mb-1 truncate">
                        {product.category}
                      </div>

                      <h3 className="text-[11px] sm:text-sm md:text-base font-black tracking-wide uppercase leading-tight text-[#FFFFFF] line-clamp-2">
                        {product.title}
                      </h3>
                    </div>
                  </Link>

                  {/* Integrated 50/50 Split Footer (Save | Add to Cart) */}
                  <div className="grid grid-cols-2 border-t border-[#3B2418]/12 text-[10px] sm:text-xs font-extrabold uppercase">
                    <button
                      type="button"
                      onClick={() => toggleSave(product.id)}
                      className="py-2.5 sm:py-3 bg-[#FBF8F4] hover:bg-white flex items-center justify-center gap-1.5 transition-colors border-r border-[#3B2418]/12 text-[#3B2418] cursor-pointer"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${isSaved ? "fill-[#8EC5FF] text-[#3B2418]" : ""
                          }`}
                      />
                      <span>{isSaved ? "Saved" : "Save"}</span>
                    </button>
                    {cartQty > 0 ? (
                      <div className="bg-[#3B2418] text-[#FFFFFF] flex items-center justify-between px-2 sm:px-3">
                        <button
                          type="button"
                          onClick={() =>
                            handleQtyChange(product.id, cartQty - 1)
                          }
                          aria-label="Decrease quantity"
                          className="w-7 h-7 rounded-full hover:bg-[#8EC5FF] hover:text-[#3B2418] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs sm:text-sm font-black tabular-nums">
                          {cartQty}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleQtyChange(product.id, cartQty + 1)
                          }
                          aria-label="Increase quantity"
                          className="w-7 h-7 rounded-full hover:bg-[#8EC5FF] hover:text-[#3B2418] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleAddToCart(product.id)}
                        className="py-2.5 sm:py-3 bg-[#3B2418] hover:bg-[#8EC5FF] text-[#FFFFFF] hover:text-[#3B2418] flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <span>Add to Cart</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* New Ideas & Moodboards Section */}
      <section className="relative w-full bg-[#3B2418] text-[#F2E8DA] border-t border-[#3B2418]/10 py-16 sm:py-24 px-4 sm:px-6 md:px-10">
        <div className="max-w-6xl mx-auto">
          {/* Section Header */}
          <div className="flex items-end justify-between gap-3 mb-6 sm:mb-10">
            <div className="min-w-0">
              <h2 className="text-xl sm:text-3xl md:text-[2.5rem] font-black uppercase tracking-tight text-white leading-[1.08]">
                Fresh Ideas &amp;{" "}
                <span className="text-[#8EC5FF]">Moodboards.</span>
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => slideIdeas("left")}
                disabled={!canScrollLeft}
                aria-label="Slide ideas left"
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-white/20 flex items-center justify-center transition-all cursor-pointer ${canScrollLeft
                  ? "bg-white/10 hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] active:scale-95"
                  : "bg-white/5 text-white/30 cursor-not-allowed"
                  }`}
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <button
                type="button"
                onClick={() => slideIdeas("right")}
                disabled={!canScrollRight}
                aria-label="Slide ideas right"
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-white/20 flex items-center justify-center transition-all cursor-pointer ${canScrollRight
                  ? "bg-white/10 hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] active:scale-95"
                  : "bg-white/5 text-white/30 cursor-not-allowed"
                  }`}
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              <Link
                href="/discover"
                className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 sm:px-6 sm:py-3 rounded-full bg-[#F2E8DA] hover:bg-[#8EC5FF] text-[#3B2418] text-[11px] sm:text-xs font-extrabold uppercase tracking-wider transition-all duration-200 shadow-sm group"
              >
                <span className="sm:hidden">Ideas</span>
                <span className="hidden sm:inline">Browse All Ideas</span>
                <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#3B2418] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </Link>
            </div>
          </div>

          {/* GPU-Accelerated Transform Sliding Stacked Paper Deck */}
          <div
            ref={ideasViewportRef}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const diff = touchStartX.current - e.changedTouches[0].clientX;
              if (Math.abs(diff) > 40) {
                slideIdeas(diff > 0 ? "right" : "left");
              }
              touchStartX.current = null;
            }}
            className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-hidden py-10 -my-5 [mask-image:linear-gradient(to_right,transparent,black_2%,black_98%,transparent)]"
          >
            <div
              ref={ideasTrackRef}
              className="inline-flex gap-6 sm:gap-8 pr-4 will-change-transform"
              style={{
                transform: `translate3d(-${ideaOffset}px, 0, 0)`,
                transition: "transform 780ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              {CURATED_IDEAS.map((idea) => {
                const isPinned = savedIdeaIds.includes(idea.id);
                return (
                  <Link
                    key={idea.id}
                    href={idea.href}
                    className="group relative block shrink-0 w-[190px] sm:w-[235px]"
                  >
                    <div
                      className={`absolute inset-0 rounded-[18px] transition-transform duration-300 ${isPinned
                        ? "bg-[#8EC5FF] rotate-4 group-hover:rotate-6"
                        : "bg-[#8EC5FF]/55 rotate-3 group-hover:rotate-6"
                        }`}
                    />
                    <div className="absolute inset-0 rounded-[18px] bg-[#F2E8DA]/25 -rotate-2 group-hover:-rotate-4 transition-transform duration-300" />
                    <div className="relative bg-white rounded-[18px] p-2.5 shadow-[0_14px_30px_rgba(0,0,0,0.28)]">
                      <div className="relative aspect-[4/5] rounded-[12px] overflow-hidden mb-2.5 bg-[#F7F3ED]">
                        <img
                          src={idea.image}
                          alt={idea.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <button
                          type="button"
                          onClick={(e) => handleToggleIdeaPin(e, idea.id)}
                          aria-label={isPinned ? "Unpin idea" : "Pin idea"}
                          className={`absolute top-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase tracking-wider shadow-sm transition-all cursor-pointer z-10 ${isPinned
                            ? "bg-[#8EC5FF] text-[#3B2418]"
                            : "bg-[#3B2418]/85 hover:bg-[#8EC5FF] text-white hover:text-[#3B2418]"
                            }`}
                        >
                          <Bookmark
                            className={`w-2.5 h-2.5 ${isPinned ? "fill-[#3B2418]" : ""
                              }`}
                          />
                          <span>{isPinned ? "Pinned" : "Pin It"}</span>
                        </button>
                      </div>
                      <p className="text-[9px] font-extrabold uppercase tracking-wider text-[#2B7EA8] truncate">
                        {idea.tag}
                      </p>
                      <h3 className="text-xs sm:text-sm font-black text-[#3B2418] truncate mt-0.5">
                        {idea.title}
                      </h3>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Phase 2: Ideas & Inspiration */}
      <section className="relative w-full bg-[#F2E8DA]/55 border-t border-[#3B2418]/10 py-16 sm:py-24 px-4 sm:px-6 md:px-10">
        <div className="max-w-6xl mx-auto">
          {/* Section Header */}
          <div className="flex items-end justify-between gap-3 mb-6 sm:mb-10">
            <div className="min-w-0">
              <h2 className="text-xl sm:text-3xl md:text-[2.5rem] font-black uppercase tracking-tight text-[#3B2418] leading-[1.08]">
                Maker{" "}
                <span className="underline decoration-[#8EC5FF] decoration-[3px] sm:decoration-4 underline-offset-[5px]">
                  Spotlight.
                </span>
              </h2>
            </div>

            <Link
              href="/discover"
              className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 sm:px-6 sm:py-3 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-[#FFFFFF] hover:text-[#3B2418] text-[11px] sm:text-xs font-extrabold uppercase tracking-wider transition-all duration-200 shadow-sm group"
            >
              <span className="sm:hidden">Discover</span>
              <span className="hidden sm:inline">Explore Discover</span>
              <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#8EC5FF] group-hover:text-[#3B2418] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </Link>
          </div>

          {/* 2-Per-Line Mobile / 4-Per-Line Desktop Instagram Reel Preview Grid (Split Save | Watch) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {REEL_PREVIEWS.map((reel) => {
              return (
                <div
                  key={reel.id}
                  className="group relative w-full aspect-[9/16] overflow-hidden flex flex-col rounded-[26px] sm:rounded-[34px] border-[3px] border-white bg-white shadow-[0_8px_20px_rgba(59,36,24,0.10)] hover:-translate-y-1.5 transition-all duration-300"
                >
                  {/* Top Video / Reel Preview Area */}
                  <div className="relative flex-1 overflow-hidden bg-[#3B2418]">
                    {reel.image ? (
                      <img
                        src={reel.image}
                        alt={reel.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#4D3021] via-[#3B2418] to-[#26160E]" />
                    )}

                    {/* Clickable overlay navigating to the reel slug page */}
                    <Link
                      href={`/discover/${reel.slug}`}
                      aria-label={`Open ${reel.title}`}
                      className="absolute inset-0 z-10"
                    />

                    {/* Solid-bottom espresso gradient to cleanly mask Instagram footer */}
                    <div
                      className="absolute inset-x-0 bottom-0 h-32 sm:h-36 pointer-events-none z-10"
                      style={{
                        background:
                          "linear-gradient(to top, #3B2418 0%, #3B2418 48%, rgba(59, 36, 24, 0.88) 74%, transparent 100%)",
                      }}
                    />

                    {/* Bottom Overlay Text */}
                    <div className="absolute inset-x-3 sm:inset-x-4 bottom-3 z-10 text-left pointer-events-none">
                      <div className="text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-[#8EC5FF] mb-0.5 truncate">
                        {reel.tag}
                      </div>
                      <p className="text-xs sm:text-sm font-black leading-tight text-white line-clamp-2">
                        {reel.title}
                      </p>
                    </div>
                  </div>

                  {/* Integrated Full-Width Watch Footer */}
                  <div className="border-t border-[#3B2418]/12 text-[10px] sm:text-xs font-extrabold uppercase shrink-0">
                    <Link
                      href={`/discover/${reel.slug}`}
                      className="w-full py-2.5 sm:py-3 bg-[#8EC5FF] hover:bg-[#3B2418] text-[#3B2418] hover:text-[#FFFFFF] flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Watch</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Phase 3: The Studio Promise (#17 Studio Pass Perforated Tickets) */}
      <section className="relative w-full bg-[#3B2418] border-t border-[#3B2418]/10 py-16 sm:py-24 px-4 sm:px-6 md:px-10">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-end justify-between gap-3 mb-8 sm:mb-10 text-white">
            <h2 className="text-xl sm:text-3xl md:text-[2.5rem] font-black uppercase tracking-tight leading-[1.08]">
              Crafted for Every{" "}
              <span className="text-[#8EC5FF]">Maker.</span>
            </h2>

            <Link
              href="/about"
              className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 sm:px-6 sm:py-3 rounded-full bg-[#F2E8DA] hover:bg-[#8EC5FF] text-[#3B2418] text-[11px] sm:text-xs font-extrabold uppercase tracking-wider transition-all duration-200 shadow-sm group"
            >
              <span>Our Story</span>
              <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#3B2418] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                num: "01",
                eyebrow: "Material Grade",
                title: "Curated Studio Quality",
                description:
                  "Artist-grade matte pigments, 180 GSM archival paper, and hand-finished solid teak frames tested in our studio.",
                Icon: Palette,
              },
              {
                num: "02",
                eyebrow: "Ready To Create",
                title: "Guided DIY Experience",
                description:
                  "Every kit pairs with bite-sized studio reels and step-by-step guides so beginners can start creating right away.",
                Icon: PackageCheck,
              },
              {
                num: "03",
                eyebrow: "Pan-India Dispatch",
                title: "Safe & Free Over ₹999",
                description:
                  "Protective studio packaging designed for delicate frames, seals, and paper goods—delivered free across India above ₹999.",
                Icon: Truck,
              },
            ].map(({ num, eyebrow, title, description, Icon }) => (
              <div
                key={num}
                className="bg-[#FAF5EE] rounded-2xl overflow-hidden text-[#3B2418] shadow-[0_14px_32px_rgba(0,0,0,0.22)]"
              >
                <div className="px-5 py-3 border-b border-dashed border-[#3B2418]/25 flex items-center justify-between text-[10px] font-black uppercase tracking-wider">
                  <span>PASS {num}</span>
                  <span className="text-[#2B7EA8]">{eyebrow}</span>
                </div>
                <div className="p-5 sm:p-6 space-y-2.5">
                  <Icon className="w-5 h-5 text-[#3B2418]" />
                  <h3 className="text-base sm:text-lg font-black uppercase tracking-tight">
                    {title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#3B2418]/75 leading-relaxed">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GEO-Friendly Studio FAQ */}
      <section className="w-full py-16 px-4 sm:px-6 md:px-10 bg-[#FBF8F4] text-[#3B2418]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: [
                {
                  "@type": "Question",
                  name: "Where does MakersArk ship from and what are the delivery charges?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "MakersArk packs and dispatches all orders from our studio in Kannur, Kerala across India. Shipping is free on orders ₹999 and above, with a flat ₹79 fee below ₹999.",
                  },
                },
                {
                  "@type": "Question",
                  name: "What payment methods does MakersArk accept?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "We support Cash on Delivery (COD), UPI (GPay, PhonePe, Paytm), and Card or NetBanking payment links confirmed after studio stock verification.",
                  },
                },
                {
                  "@type": "Question",
                  name: "How do I track my MakersArk order?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "You receive instant email confirmations plus optional live WhatsApp and Telegram updates, and can track every order anytime on the My Orders page.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Do MakersArk craft kits include tutorials?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Yes, our Discover section pairs studio reels and step-by-step project guides with the exact supplies needed so beginners can start creating right away.",
                  },
                },
              ],
            }),
          }}
        />
        <div className="max-w-5xl mx-auto">
          <div className="mb-8">
            <p className="text-[10px] font-bold tracking-[0.24em] uppercase text-[#2B7EA8] mb-1">
              Studio Answers
            </p>
            <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
              Frequently Asked Questions.
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              {
                q: "Where does MakersArk ship from and what are the delivery charges?",
                a: "MakersArk packs and dispatches all orders from our studio in Kannur, Kerala across India. Shipping is free on orders ₹999 and above, with a flat ₹79 fee below ₹999.",
              },
              {
                q: "What payment methods does MakersArk accept?",
                a: "We support Cash on Delivery (COD), UPI (GPay, PhonePe, Paytm), and Card or NetBanking payment links confirmed after studio stock verification.",
              },
              {
                q: "How do I track my MakersArk order?",
                a: "You receive instant email confirmations plus optional live WhatsApp and Telegram updates, and can track every order anytime on the My Orders page.",
              },
              {
                q: "Do MakersArk craft kits include tutorials?",
                a: "Yes, our Discover section pairs studio reels and step-by-step project guides with the exact supplies needed so beginners can start creating right away.",
              },
            ].map((item) => (
              <div
                key={item.q}
                className="rounded-2xl bg-white border border-[#3B2418]/10 p-5 sm:p-6 shadow-sm"
              >
                <h3 className="text-sm font-black text-[#3B2418] mb-1.5">
                  {item.q}
                </h3>
                <p className="text-xs text-[#6E5649] leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Closing Footer */}
      <Footer />
    </div>
  );
}
