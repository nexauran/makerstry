"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Compass, Layers, PackageCheck, Palette, Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const STUDIO_PILLARS = [
  {
    num: "01",
    title: "Studio-Tested Materials",
    description:
      "Rich matte gouache pigments, 180 GSM archival cotton paper, and hand-finished solid teak frames vetted in our Kannur studio.",
    Icon: Palette,
  },
  {
    num: "02",
    title: "Guided DIY Experience",
    description:
      "Every starter kit pairs with bite-sized Maker Spotlight reels and clear step-by-step guides so beginners can start creating immediately.",
    Icon: Compass,
  },
  {
    num: "03",
    title: "Zero-Damage Dispatch",
    description:
      "Packed in corner-guarded, double-wall studio boxes from MakersArk Studio, Kannur—delivered safely across India.",
    Icon: PackageCheck,
  },
];

const STUDIO_STATS = [
  { num: "01", value: "180 GSM", label: "Archival Paper" },
  { num: "02", value: "100% Teak", label: "Handcrafted Frames" },
  { num: "03", value: "24–48 Hrs", label: "Kannur Dispatch" },
  { num: "04", value: "Small Batch", label: "Studio-Curated Kits" },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen w-full bg-[#FBF8F4] text-[#3B2418] flex flex-col">
      <Navbar />

      <main className="flex-1 w-full">
        {/* Editorial Hero */}
        <section className="relative w-full overflow-hidden bg-[#FBF8F4] pt-28 sm:pt-32 pb-12 sm:pb-16 px-4 sm:px-6 md:px-10 border-b border-[#3B2418]/10">
          <img
            src="/hero/hero-bg-1.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(to bottom, #FBF8F4 0%, rgba(251,248,244,0.75) 50%, #FBF8F4 100%)",
            }}
          />

          <div className="relative z-10 max-w-6xl mx-auto">
            <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#3B2418]/70">
              <span className="w-1.5 h-1.5 rounded-full bg-[#8EC5FF]" />
              <span>MakersArk Studio · Kannur</span>
            </div>

            <h1 className="mt-4 text-4xl sm:text-5xl lg:text-[62px] font-black uppercase tracking-tight leading-[0.98] max-w-3xl">
              Crafted for Slow Hands.
            </h1>

            <p className="mt-5 text-sm sm:text-base text-[#3B2418]/75 font-light max-w-2xl leading-relaxed">
              Born in Kannur, MakersArk brings together tactile stationery, studio-grade pigments, and hands-on DIY kits—designed to turn everyday tables into quiet spaces for creating.
            </p>
          </div>
        </section>

        {/* Studio Manifesto + Stacked Paper Deck Visual */}
        <section className="w-full py-14 sm:py-20 px-4 sm:px-6 md:px-10">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#2B7EA8]">
                Our Philosophy
              </p>
              <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight leading-[1.05]">
                Tools that invite you to stay at the table.
              </h2>
              <p className="text-sm sm:text-base text-[#3B2418]/75 leading-relaxed">
                We started MakersArk because finding dependable, tactile craft supplies in one cohesive place felt fragmented. Every sketchbook, gouache set, brass wax seal, and crochet yarn pack in our shelf is tested by hand before it ever reaches yours.
              </p>
              <blockquote className="p-5 sm:p-6 rounded-2xl bg-[#F2E8DA]/65 border-l-4 border-[#8EC5FF] text-sm sm:text-base font-serif italic text-[#3B2418]">
                “Good materials don’t rush you—they quietly make room for you to experiment, learn, and finish something you’re proud to frame.”
              </blockquote>
            </div>

            <div className="lg:col-span-6 relative py-4 px-3 sm:px-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-4 rounded-[28px] bg-[#E8DCCA] -rotate-3"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-4 rounded-[28px] bg-[#8EC5FF]/45 rotate-2"
              />
              <div className="relative bg-white p-3 sm:p-4 pb-6 rounded-xl shadow-[0_22px_50px_-15px_rgba(59,36,24,0.22)] border border-[#3B2418]/10">
                <div
                  aria-hidden="true"
                  className="w-16 h-3.5 bg-[#8EC5FF]/80 absolute -top-2 left-1/2 -translate-x-1/2 rotate-1 shadow-sm"
                />
                <div className="aspect-[4/3] overflow-hidden rounded-lg bg-[#F2E8DA]">
                  <img
                    src="/hero/hero-bg-2.jpg"
                    alt="MakersArk Studio desk flatlay"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="mt-4 flex items-center justify-between px-1">
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#2B7EA8]">
                      Inside the Atelier
                    </p>
                    <p className="text-sm font-black text-[#3B2418]">
                      MakersArk Studio, Kannur
                    </p>
                  </div>
                  <Layers className="w-4 h-4 text-[#2B7EA8]" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Three Craft Pillars (Espresso Band) */}
        <section className="w-full py-14 sm:py-20 px-4 sm:px-6 md:px-10 bg-[#3B2418] text-[#FBF8F4]">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-white/15 mb-10">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#8EC5FF]">
                  How We Curate
                </p>
                <h2 className="mt-2 text-3xl sm:text-4xl font-black uppercase tracking-tight">
                  The MakersArk Standard.
                </h2>
              </div>
              <span className="text-xs font-mono uppercase tracking-widest text-white/60">
                03 Core Pillars
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {STUDIO_PILLARS.map(({ num, title, description, Icon }) => (
                <div
                  key={num}
                  className="rounded-[24px] bg-[#2B1910] border border-white/10 p-6 sm:p-7 flex flex-col justify-between gap-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#8EC5FF]">
                      {num}
                    </span>
                    <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center">
                      <Icon className="w-4 h-4 text-[#8EC5FF]" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-black uppercase tracking-tight text-white">
                      {title}
                    </h3>
                    <p className="mt-2.5 text-xs sm:text-sm text-white/75 leading-relaxed">
                      {description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Studio Stats & Dual CTA */}
        <section className="w-full py-14 sm:py-20 px-4 sm:px-6 md:px-10">
          <div className="max-w-6xl mx-auto space-y-12">
            <div className="rounded-[26px] bg-white border border-[#3B2418]/10 shadow-[0_14px_36px_-14px_rgba(59,36,24,0.10)] grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-[#3B2418]/10 overflow-hidden">
              {STUDIO_STATS.map((stat) => (
                <div key={stat.label} className="p-5 sm:p-7 flex flex-col justify-between gap-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold tracking-widest text-[#3B2418]/45">
                      {stat.num}
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#8EC5FF]" />
                  </div>
                  <div>
                    <p className="text-xl sm:text-3xl font-black tracking-tight text-[#3B2418]">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#2B7EA8]">
                      {stat.label}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-[28px] bg-[#F2E8DA]/75 border border-[#3B2418]/10 p-7 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-[#2B7EA8]">
                  <Sparkles className="w-3.5 h-3.5" />
                  Ready to Start?
                </div>
                <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                  Explore our supplies or get inspired.
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] text-xs font-black uppercase tracking-wider transition-colors"
                >
                  Shop Catalogue
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/discover"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-[#3B2418] text-[#3B2418] hover:text-white border border-[#3B2418]/15 text-xs font-black uppercase tracking-wider transition-colors"
                >
                  Discover Moodboards
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
