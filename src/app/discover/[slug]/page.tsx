import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import ReelPlayerCard from "@/components/ReelPlayerCard";
import {
  REEL_PREVIEWS,
  getProductBySlug,
  getReelBySlug,
} from "@/lib/catalog";
import {
  ArrowLeft,
  ArrowUpRight,
  Clock,
  Eye,
  Play,
  Sparkles,
} from "lucide-react";

export function generateStaticParams() {
  return REEL_PREVIEWS.map((reel) => ({
    slug: reel.slug,
  }));
}

export default async function DiscoverReelSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const reel = getReelBySlug(slug);

  if (!reel) {
    notFound();
  }

  const featuredProduct = getProductBySlug(reel.featuredProductSlug);
  const otherReels = REEL_PREVIEWS.filter((r) => r.slug !== reel.slug);

  return (
    <div className="min-h-screen w-full bg-[#FBF8F4] text-[#3B2418] selection:bg-[#8EC5FF] selection:text-[#3B2418]">
      <Navbar />

      <main className="max-w-6xl mx-auto pt-28 sm:pt-32 pb-28 px-4 sm:px-6 md:px-10">
        {/* Top Utility Bar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/85 hover:bg-white backdrop-blur-md border border-[#3B2418]/10 shadow-2xs text-xs font-extrabold uppercase tracking-wider text-[#3B2418] transition-all hover:-translate-x-0.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>

          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/80 backdrop-blur-md border border-[#3B2418]/10 shadow-2xs text-[11px] font-bold uppercase tracking-wider text-[#3B2418]/75">
            <span className="inline-flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-[#2B7EA8]" />
              <span>{reel.views}</span>
            </span>
            <span className="w-px h-3 bg-[#3B2418]/15" />
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#2B7EA8]" />
              <span>{reel.duration}</span>
            </span>
          </div>
        </div>

        {/* Main Split: 9:16 Reel Player + Premium Editorial Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <ReelPlayerCard reel={reel} />
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            {/* Editorial Header */}
            <div>
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F2E8DA] border border-[#3B2418]/10 text-[11px] font-extrabold tracking-[0.22em] uppercase text-[#3B2418]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8EC5FF]" />
                  <span>{reel.tag}</span>
                </span>
                <span className="text-xs font-bold text-[#3B2418]/50 tracking-wide">
                  {reel.handle}
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-black uppercase tracking-tight text-[#3B2418] leading-[1.05] mb-4">
                {reel.title}
              </h1>

              <p className="text-sm sm:text-base text-[#3B2418]/72 leading-relaxed max-w-2xl">
                {reel.description}
              </p>
            </div>

            {/* Modern Glassmorphic Step-by-Step Timeline */}
            <div className="rounded-[28px] sm:rounded-[32px] bg-white/85 backdrop-blur-xl border border-white shadow-[0_14px_38px_rgba(59,36,24,0.06)] ring-1 ring-[#3B2418]/6 p-6 sm:p-7">
              <div className="flex items-center justify-between mb-5">
                <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#3B2418]/65">
                  <Sparkles className="w-3.5 h-3.5 text-[#8EC5FF]" />
                  <span>Quick Studio Steps</span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#FBF8F4] border border-[#3B2418]/10 text-[#3B2418]/60">
                  {reel.steps.length} Steps
                </span>
              </div>

              <ol className="relative space-y-4">
                {reel.steps.map((step, index) => (
                  <li
                    key={step}
                    className="group relative flex items-start gap-4 p-3 rounded-2xl bg-[#FBF8F4]/70 hover:bg-[#F2E8DA]/55 border border-[#3B2418]/6 transition-colors"
                  >
                    <span className="w-7 h-7 rounded-full bg-[#3B2418] group-hover:bg-[#8EC5FF] text-white group-hover:text-[#3B2418] text-xs font-black flex items-center justify-center shrink-0 transition-colors shadow-2xs">
                      {index + 1}
                    </span>
                    <span className="pt-0.5 text-xs sm:text-sm font-semibold text-[#3B2418]/90 leading-relaxed">
                      {step}
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Premium Featured Supply Card */}
            {featuredProduct && (
              <Link
                href={`/shop/${featuredProduct.slug}`}
                className="group relative overflow-hidden flex items-center gap-4 sm:gap-5 p-4 sm:p-5 rounded-[28px] bg-[#3B2418] text-white shadow-[0_16px_38px_rgba(59,36,24,0.18)] hover:-translate-y-0.5 transition-all duration-300"
              >
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-white border-2 border-white/20 shrink-0">
                  <img
                    src={featuredProduct.image}
                    alt={featuredProduct.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#8EC5FF] mb-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#8EC5FF]" />
                    <span>Featured in this Reel</span>
                  </div>
                  <div className="text-sm sm:text-base font-black uppercase tracking-tight text-white truncate">
                    {featuredProduct.title}
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-sm font-black text-[#8EC5FF]">
                      ₹{featuredProduct.price}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-white/50">
                      &middot; {featuredProduct.badge}
                    </span>
                  </div>
                </div>

                <span className="px-4 py-2.5 rounded-full bg-[#8EC5FF] group-hover:bg-white text-[#3B2418] text-[10px] sm:text-xs font-black uppercase tracking-wider inline-flex items-center gap-1.5 shrink-0 transition-colors">
                  <span className="hidden sm:inline">Shop Kit</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </span>
              </Link>
            )}
          </div>
        </div>

        {/* More Reels */}
        <section className="mt-20 pt-12 border-t border-[#3B2418]/10">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#3B2418]/60 mb-1">
                Up Next
              </div>
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-[#3B2418]">
                More Studio Reels
              </h2>
            </div>
            <Link
              href="/discover"
              className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#3B2418] hover:text-[#2B7EA8]"
            >
              <span>Explore Discover</span>
              <ArrowUpRight className="w-4 h-4 text-[#8EC5FF]" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
            {otherReels.map((item) => (
              <Link
                key={item.id}
                href={`/discover/${item.slug}`}
                className="group relative w-full aspect-[9/16] overflow-hidden rounded-[24px] sm:rounded-[30px] bg-[#3B2418] border-[3px] border-white shadow-[0_10px_26px_rgba(59,36,24,0.12)] hover:-translate-y-1 transition-all duration-300"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#3B2418] via-black/20 to-transparent pointer-events-none" />
                <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-black/50 backdrop-blur-md text-[9px] sm:text-[10px] font-bold text-white">
                  {item.duration}
                </div>
                <div className="absolute inset-x-3.5 sm:inset-x-4 bottom-4 sm:bottom-5 text-white">
                  <p className="text-sm sm:text-base font-black uppercase leading-[1.08] tracking-tight mb-2">
                    {item.title}
                  </p>
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#8EC5FF]">
                    <Play className="w-3 h-3 fill-current" />
                    <span>Watch Reel</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
