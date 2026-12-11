"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import {
  CURATED_IDEAS,
  FEATURED_PRODUCTS,
  REEL_PREVIEWS,
} from "@/lib/catalog";
import {
  WISHLIST_EVENT,
  getLikedReels,
  getSavedIdeas,
  getSavedProducts,
  toggleLikedReel,
  toggleSavedIdea,
  toggleSavedProduct,
} from "@/lib/wishlist";
import { ArrowUpRight, Bookmark, Heart, Play } from "lucide-react";

export default function WishlistPage() {
  const [likedReelSlugs, setLikedReelSlugs] = useState<string[]>([]);
  const [savedProductIds, setSavedProductIds] = useState<number[]>([]);
  const [savedIdeaIds, setSavedIdeaIds] = useState<number[]>([]);

  useEffect(() => {
    const sync = () => {
      setLikedReelSlugs(getLikedReels());
      setSavedProductIds(getSavedProducts());
      setSavedIdeaIds(getSavedIdeas());
    };
    sync();
    window.addEventListener(WISHLIST_EVENT, sync);
    return () => window.removeEventListener(WISHLIST_EVENT, sync);
  }, []);

  const likedReels = REEL_PREVIEWS.filter((r) =>
    likedReelSlugs.includes(r.slug)
  );
  const savedProducts = FEATURED_PRODUCTS.filter((p) =>
    savedProductIds.includes(p.id)
  );
  const savedIdeas = CURATED_IDEAS.filter((idea) =>
    savedIdeaIds.includes(idea.id)
  );

  const isEmpty =
    likedReels.length === 0 &&
    savedProducts.length === 0 &&
    savedIdeas.length === 0;

  return (
    <div className="min-h-screen w-full bg-[#FBF8F4] text-[#3B2418] selection:bg-[#8EC5FF] selection:text-[#3B2418]">
      <Navbar />

      <main className="max-w-6xl mx-auto pt-28 sm:pt-32 pb-28 px-4 sm:px-6 md:px-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F2E8DA] border border-[#3B2418]/10 text-[11px] font-bold tracking-[0.24em] uppercase text-[#3B2418] mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#8EC5FF]" />
              <span>SAVED WISHLIST</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight leading-tight">
              Your Saved{" "}
              <span className="text-[#8EC5FF]">Ideas &amp; Kits.</span>
            </h1>
          </div>

          <Link
            href="/"
            className="w-fit inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] text-xs font-extrabold uppercase tracking-wider transition-colors"
          >
            <span>Explore Home</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {isEmpty ? (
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
                  <span>Nothing Saved Yet</span>
                </div>

                <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-[#3B2418] leading-[1.02]">
                  Build Your Studio Board.
                </h2>

                <p className="text-xs sm:text-sm text-[#3B2418]/70 max-w-md leading-relaxed">
                  Tap <span className="font-bold text-[#3B2418]">Save</span> on any supply in the shop or{" "}
                  <span className="font-bold text-[#3B2418]">Pin It</span> on moodboards in Discover to keep your favorite references together here.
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
                    href="/discover"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FBF8F4] hover:bg-[#F2E8DA] text-[#3B2418] border border-[#3B2418]/12 text-xs font-black uppercase tracking-wider transition-colors"
                  >
                    <Bookmark className="w-3.5 h-3.5 text-[#2B7EA8]" />
                    <span>Discover Moodboards</span>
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
                  <div className="relative bg-white p-2 pb-3 rounded-lg shadow-lg border border-[#3B2418]/10 -rotate-2">
                    <div className="w-12 h-2.5 bg-[#8EC5FF]/75 absolute -top-1.5 left-1/2 -translate-x-1/2" />
                    <div className="relative aspect-square rounded overflow-hidden bg-[#F2E8DA]">
                      <img
                        src="/hero/hero-bg-1.jpg"
                        alt="Sample Studio Brush Set"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-white/95 flex items-center justify-center shadow-xs">
                        <Heart className="w-3 h-3 text-[#2B7EA8] fill-[#8EC5FF]" />
                      </span>
                    </div>
                    <p className="mt-2 text-[10px] font-extrabold text-center truncate text-[#3B2418]">
                      Studio Supplies
                    </p>
                  </div>

                  <div className="relative bg-white p-2 pb-3 rounded-lg shadow-lg border border-[#3B2418]/10 rotate-2 mt-3">
                    <div className="w-12 h-2.5 bg-[#8EC5FF]/75 absolute -top-1.5 left-1/2 -translate-x-1/2" />
                    <div className="relative aspect-square rounded overflow-hidden bg-[#F2E8DA]">
                      <img
                        src="/hero/hero-bg-2.jpg"
                        alt="Sample Moodboard"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full bg-[#8EC5FF] text-[#3B2418] text-[8px] font-black uppercase">
                        Pin It
                      </span>
                    </div>
                    <p className="mt-2 text-[10px] font-extrabold text-center truncate text-[#3B2418]">
                      Moodboards
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-14">
            {/* Liked Videos / Reels */}
            {likedReels.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight">
                    Liked Videos ({likedReels.length})
                  </h2>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                  {likedReels.map((reel) => (
                    <Link
                      key={reel.id}
                      href={`/discover/${reel.slug}`}
                      className="group relative w-full aspect-[9/16] overflow-hidden rounded-[26px] sm:rounded-[30px] bg-[#3B2418] border-[4px] border-white shadow-[0_14px_34px_rgba(59,36,24,0.14)] hover:-translate-y-1 transition-all duration-300"
                    >
                      <img
                        src={reel.image}
                        alt={reel.title}
                        className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
                      />
                      <div
                        className="absolute inset-x-0 bottom-0 h-36 pointer-events-none"
                        style={{
                          background:
                            "linear-gradient(to top, #3B2418 45%, rgba(59, 36, 24, 0.8) 72%, transparent 100%)",
                        }}
                      />

                      <div className="absolute top-3 inset-x-3 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 px-3 py-1.5 flex items-center justify-between text-white text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider z-10">
                        <span className="truncate">{reel.tag}</span>
                        <span>{reel.duration}</span>
                      </div>

                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                        <span className="w-11 h-11 rounded-full bg-white/20 backdrop-blur-md border border-white/40 flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                          <Play className="w-4 h-4 fill-current translate-x-0.5" />
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setLikedReelSlugs(toggleLikedReel(reel.slug));
                        }}
                        aria-label={`Remove ${reel.title} from wishlist`}
                        className="absolute bottom-3.5 right-3.5 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#8EC5FF] border border-[#8EC5FF] text-[#3B2418] flex items-center justify-center z-20 cursor-pointer transition-transform active:scale-90 shadow"
                      >
                        <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-[#3B2418]" />
                      </button>

                      <div className="absolute inset-x-3.5 sm:inset-x-4 bottom-3.5 sm:bottom-4 pr-10 sm:pr-12 z-10 text-left text-white">
                        <div className="text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-[#8EC5FF] mb-0.5 truncate">
                          {reel.tag} &middot; {reel.handle}
                        </div>
                        <p className="text-xs sm:text-sm font-black uppercase leading-tight line-clamp-2">
                          {reel.title}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Saved Products */}
            {savedProducts.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight">
                    Saved Products ({savedProducts.length})
                  </h2>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                  {savedProducts.map((product) => (
                    <div
                      key={product.id}
                      className="group relative w-full overflow-hidden flex flex-col rounded-[28px] sm:rounded-[36px] border-[3px] border-white shadow-[0_8px_20px_rgba(59,36,24,0.10)]"
                    >
                      <Link
                        href={`/shop/${product.slug}`}
                        className="relative w-full aspect-[4/5] overflow-hidden bg-white block"
                      >
                        <img
                          src={product.image}
                          alt={product.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div
                          className="absolute inset-0 pointer-events-none"
                          style={{
                            background:
                              "linear-gradient(to top, rgba(59, 36, 24, 0.95) 0%, rgba(59, 36, 24, 0.33) 48%, transparent 100%)",
                          }}
                        />
                        <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-white/85 backdrop-blur-md border border-[#3B2418]/10 text-[#3B2418] text-xs font-bold">
                          ₹{product.price}
                        </div>
                        <div className="absolute inset-x-3 bottom-3 text-left">
                          <div className="text-[9px] font-bold tracking-[0.2em] uppercase text-[#8EC5FF] mb-0.5 truncate">
                            {product.category}
                          </div>
                          <h3 className="text-xs sm:text-base font-black uppercase leading-tight text-white line-clamp-2">
                            {product.title}
                          </h3>
                        </div>
                      </Link>
                      <div className="grid grid-cols-2 border-t border-[#3B2418]/12 text-[10px] sm:text-xs font-extrabold uppercase">
                        <button
                          type="button"
                          onClick={() =>
                            setSavedProductIds(toggleSavedProduct(product.id))
                          }
                          className="py-2.5 bg-[#FBF8F4] hover:bg-white flex items-center justify-center gap-1.5 border-r border-[#3B2418]/12 text-[#3B2418] cursor-pointer"
                        >
                          <Heart className="w-3.5 h-3.5 fill-[#8EC5FF] text-[#3B2418]" />
                          <span>Saved</span>
                        </button>
                        <Link
                          href={`/shop/${product.slug}`}
                          className="py-2.5 bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] flex items-center justify-center transition-colors"
                        >
                          <span>View</span>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Pinned Ideas & Moodboards */}
            {savedIdeas.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight">
                    Pinned Ideas &amp; Moodboards ({savedIdeas.length})
                  </h2>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
                  {savedIdeas.map((idea) => (
                    <div key={idea.id} className="group relative">
                      <div className="absolute inset-0 rounded-[18px] bg-[#8EC5FF]/45 rotate-3 group-hover:rotate-5 transition-transform duration-300" />
                      <div className="absolute inset-0 rounded-[18px] bg-[#3B2418]/12 -rotate-2 group-hover:-rotate-4 transition-transform duration-300" />
                      <div className="relative bg-white rounded-[18px] p-2.5 shadow-[0_10px_26px_rgba(59,36,24,0.10)]">
                        <Link
                          href={idea.href}
                          className="block aspect-[4/5] rounded-[12px] overflow-hidden mb-2.5 bg-[#F7F3ED]"
                        >
                          <img
                            src={idea.image}
                            alt={idea.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </Link>
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[9px] font-extrabold uppercase tracking-wider text-[#2B7EA8] truncate">
                              {idea.tag}
                            </p>
                            <h3 className="text-xs sm:text-sm font-black text-[#3B2418] truncate">
                              {idea.title}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setSavedIdeaIds(toggleSavedIdea(idea.id))
                            }
                            aria-label="Remove pinned idea"
                            className="px-2.5 py-1 rounded-full bg-[#8EC5FF] text-[#3B2418] text-[9px] font-extrabold uppercase inline-flex items-center gap-1 shrink-0 cursor-pointer"
                          >
                            <Bookmark className="w-2.5 h-2.5 fill-[#3B2418]" />
                            <span>Pinned</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
