"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  PackageCheck,
  Palette,
  Sparkles,
  Truck,
} from "lucide-react";

const PILLARS = [
  {
    num: "01",
    eyebrow: "MATERIAL GRADE",
    title: "CURATED STUDIO QUALITY",
    description:
      "Artist-grade matte pigments, 180 GSM archival paper, and hand-finished solid teak frames tested in our studio.",
    image: "/hero/hero-bg-1.jpg",
    tag: "180 GSM · Solid Teak",
    Icon: Palette,
  },
  {
    num: "02",
    eyebrow: "READY TO CREATE",
    title: "GUIDED DIY EXPERIENCE",
    description:
      "Every kit pairs with bite-sized studio reels and step-by-step guides so beginners can start creating right away.",
    image: "/hero/hero-bg-5.jpg",
    tag: "Reels + Step Guides",
    Icon: PackageCheck,
  },
  {
    num: "03",
    eyebrow: "PAN-INDIA DISPATCH",
    title: "SAFE & FREE OVER ₹999",
    description:
      "Protective studio packaging designed for delicate frames, seals, and paper goods—delivered free across India above ₹999.",
    image: "/hero/hero-bg-9.jpg",
    tag: "Zero-Damage Packaging",
    Icon: Truck,
  },
] as const;

const MODEL_NAMES = [
  { id: 1, name: "Linear Cursor-Spotlight Bento" },
  { id: 2, name: "Apple Bento (2+1+Full Banner)" },
  { id: 3, name: "Photo-Backed Hover Reveal" },
  { id: 4, name: "Hover-Expand 3-Panel Accordion" },
  { id: 5, name: "Stacked Paper Deck + Swatches" },
  { id: 6, name: "Swiss Architectural Index Rows" },
  { id: 7, name: "Interactive Live-Widget Pillars" },
  { id: 8, name: "Sticky Header + Vertical Timeline" },
  { id: 9, name: "Tilted Polaroid Pinboard" },
  { id: 10, name: "Frosted Mesh Glassmorphic" },
  { id: 11, name: "Zine Broadsheet Newsprint" },
  { id: 12, name: "Tabbed Studio Photo Showcase" },
  { id: 13, name: "Neo-Brutalist Hard-Shadow" },
  { id: 14, name: "Archway Dome Photo Pillars" },
  { id: 15, name: "Dual-Tone Overlapping Stage" },
  { id: 16, name: "Giant Watermark Numbers" },
  { id: 17, name: "Studio Pass Perforated Tickets" },
  { id: 18, name: "Quiet Luxury Minimalist" },
  { id: 19, name: "Full-Pill Horizontal Capsules" },
  { id: 20, name: "Cinema Story-Bar Dark Trio" },
] as const;

export default function ExpPage() {
  const [selectedModel, setSelectedModel] = useState<number | "all">("all");
  const [spotlightPos, setSpotlightPos] = useState<{
    id: string;
    x: number;
    y: number;
  } | null>(null);
  const [expandedPanel, setExpandedPanel] = useState<string>("01");
  const [activeTab, setActiveTab] = useState<string>("01");
  const [selectedGsm, setSelectedGsm] = useState<string>("180 GSM");

  const StoryBtn = ({ dark = false }: { dark?: boolean }) => (
    <Link
      href="/about"
      className={`shrink-0 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-wider transition-all shadow-sm group ${
        dark
          ? "bg-[#F2E8DA] hover:bg-[#8EC5FF] text-[#3B2418]"
          : "bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418]"
      }`}
    >
      <span>Our Story</span>
      <ArrowUpRight className="w-4 h-4 text-[#8EC5FF] group-hover:text-[#3B2418] transition-colors" />
    </Link>
  );

  const renderModel = (id: number) => {
    switch (id) {
      // 1. Linear Cursor-Spotlight Bento
      case 1:
        return (
          <section className="bg-[#120D0A] text-white rounded-3xl p-6 sm:p-10">
            <div className="flex items-end justify-between gap-4 mb-8">
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                Crafted for Every{" "}
                <span className="text-[#8EC5FF]">Maker.</span>
              </h2>
              <StoryBtn dark />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              {PILLARS.map(({ num, eyebrow, title, description, tag, Icon }) => {
                const isHover = spotlightPos?.id === num;
                return (
                  <div
                    key={num}
                    onMouseMove={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      setSpotlightPos({
                        id: num,
                        x: e.clientX - rect.left,
                        y: e.clientY - rect.top,
                      });
                    }}
                    onMouseLeave={() => setSpotlightPos(null)}
                    className="relative overflow-hidden rounded-3xl bg-[#1D1510] border border-white/10 p-6 space-y-4 transition-colors hover:border-[#8EC5FF]/40"
                  >
                    {isHover && spotlightPos && (
                      <div
                        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
                        style={{
                          background: `radial-gradient(280px circle at ${spotlightPos.x}px ${spotlightPos.y}px, rgba(142,197,255,0.18), transparent 70%)`,
                        }}
                      />
                    )}
                    <div className="relative z-10 flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-[#8EC5FF]/15 border border-[#8EC5FF]/30 text-[#8EC5FF] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold text-[#F2E8DA]/75">
                        {tag}
                      </span>
                    </div>
                    <div className="relative z-10">
                      <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#8EC5FF]">
                        {num} &bull; {eyebrow}
                      </p>
                      <h3 className="text-base font-black uppercase mt-1">
                        {title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#F2E8DA]/70 mt-2 leading-relaxed">
                        {description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );

      // 2. Apple Bento (2-Col Hero + 1-Col + Full-Width Dispatch Banner)
      case 2: {
        const [p1, p2, p3] = PILLARS;
        const Icon1 = p1.Icon;
        const Icon2 = p2.Icon;
        const Icon3 = p3.Icon;
        return (
          <section className="bg-[#FBF8F4] rounded-3xl border border-[#3B2418]/10 p-6 sm:p-10">
            <div className="flex items-end justify-between gap-4 mb-6">
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                Crafted for Every{" "}
                <span className="text-[#8EC5FF]">Maker.</span>
              </h2>
              <StoryBtn />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              <div className="md:col-span-2 rounded-3xl bg-white border border-[#3B2418]/8 p-6 sm:p-7 flex flex-col sm:flex-row gap-5 items-center shadow-xs">
                <div className="flex-1 space-y-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#F2E8DA] text-[#2B7EA8] flex items-center justify-center">
                    <Icon1 className="w-5 h-5" />
                  </div>
                  <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#3B2418]/50">
                    {p1.num} &bull; {p1.eyebrow}
                  </p>
                  <h3 className="text-lg font-black uppercase">{p1.title}</h3>
                  <p className="text-xs sm:text-sm text-[#3B2418]/70 leading-relaxed">
                    {p1.description}
                  </p>
                </div>
                <img
                  src={p1.image}
                  alt={p1.title}
                  className="w-full sm:w-44 aspect-square rounded-2xl object-cover shrink-0"
                />
              </div>

              <div className="rounded-3xl bg-[#3B2418] text-white p-6 flex flex-col justify-between">
                <div className="w-10 h-10 rounded-xl bg-[#8EC5FF] text-[#3B2418] flex items-center justify-center mb-4">
                  <Icon2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#8EC5FF]">
                    {p2.num} &bull; {p2.eyebrow}
                  </p>
                  <h3 className="text-base font-black uppercase mt-1">
                    {p2.title}
                  </h3>
                  <p className="text-xs text-[#F2E8DA]/75 mt-1.5 leading-relaxed">
                    {p2.description}
                  </p>
                </div>
              </div>

              <div className="md:col-span-3 rounded-3xl bg-[#F2E8DA] border border-[#3B2418]/10 p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-2xl bg-[#3B2418] text-[#8EC5FF] flex items-center justify-center shrink-0">
                    <Icon3 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#3B2418]/55">
                      {p3.num} &bull; {p3.eyebrow}
                    </p>
                    <h3 className="text-base font-black uppercase">
                      {p3.title}
                    </h3>
                    <p className="text-xs text-[#3B2418]/75 mt-0.5">
                      {p3.description}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-[10px] font-extrabold uppercase tracking-wider shrink-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Free Over ₹999
                </span>
              </div>
            </div>
          </section>
        );
      }

      // 3. Photo-Backed Hover Reveal
      case 3:
        return (
          <section className="bg-[#3B2418] text-white rounded-3xl p-6 sm:p-10">
            <div className="flex items-end justify-between gap-4 mb-8">
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                Crafted for Every{" "}
                <span className="text-[#8EC5FF]">Maker.</span>
              </h2>
              <StoryBtn dark />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {PILLARS.map(({ num, eyebrow, title, description, image, Icon }) => (
                <div
                  key={num}
                  className="group relative aspect-[4/5] rounded-3xl overflow-hidden border border-white/15"
                >
                  <img
                    src={image}
                    alt={title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(to top, rgba(24,15,10,0.94) 15%, rgba(24,15,10,0.35) 55%, transparent 100%)",
                    }}
                  />
                  <div className="absolute top-4 left-4 w-10 h-10 rounded-full bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#8EC5FF]" />
                  </div>
                  <div className="absolute inset-x-5 bottom-5">
                    <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#8EC5FF]">
                      {num} &bull; {eyebrow}
                    </p>
                    <h3 className="text-base font-black uppercase mt-1">
                      {title}
                    </h3>
                    <p className="text-xs text-[#F2E8DA]/80 mt-1.5 leading-relaxed">
                      {description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      // 4. Hover-Expand 3-Panel Accordion
      case 4:
        return (
          <section className="bg-white rounded-3xl border border-[#3B2418]/10 p-6 sm:p-10">
            <div className="flex items-end justify-between gap-4 mb-6">
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                Crafted for Every{" "}
                <span className="text-[#8EC5FF]">Maker.</span>
              </h2>
              <StoryBtn />
            </div>
            <div className="flex flex-col md:flex-row gap-3.5 h-auto md:h-[300px]">
              {PILLARS.map(({ num, eyebrow, title, description, image, Icon }) => {
                const open = expandedPanel === num;
                return (
                  <div
                    key={num}
                    onMouseEnter={() => setExpandedPanel(num)}
                    onClick={() => setExpandedPanel(num)}
                    className={`relative rounded-3xl overflow-hidden cursor-pointer transition-all duration-500 p-6 flex flex-col justify-between min-h-[160px] md:min-h-0 ${
                      open
                        ? "md:flex-[2.2] bg-[#3B2418] text-white"
                        : "md:flex-1 bg-[#F2E8DA] text-[#3B2418]"
                    }`}
                  >
                    {open && (
                      <img
                        src={image}
                        alt={title}
                        className="absolute inset-0 w-full h-full object-cover opacity-20"
                      />
                    )}
                    <div className="relative z-10 flex items-center justify-between">
                      <Icon
                        className={`w-6 h-6 ${
                          open ? "text-[#8EC5FF]" : "text-[#3B2418]"
                        }`}
                      />
                      <span className="text-xs font-black">{num}</span>
                    </div>
                    <div className="relative z-10">
                      <p
                        className={`text-[10px] font-bold uppercase tracking-[0.2em] ${
                          open ? "text-[#8EC5FF]" : "text-[#3B2418]/55"
                        }`}
                      >
                        {eyebrow}
                      </p>
                      <h3 className="text-base font-black uppercase mt-1">
                        {title}
                      </h3>
                      {open && (
                        <p className="text-xs sm:text-sm text-[#F2E8DA]/85 mt-2 max-w-md">
                          {description}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );

      // 5. Stacked Paper Deck + Swatches
      case 5:
        return (
          <section className="bg-[#F2E8DA]/70 rounded-3xl p-6 sm:p-10">
            <div className="flex items-end justify-between gap-4 mb-8">
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                Crafted for Every{" "}
                <span className="text-[#3B2418] underline decoration-[#8EC5FF] decoration-4">
                  Maker.
                </span>
              </h2>
              <StoryBtn />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {PILLARS.map(({ num, eyebrow, title, description, Icon }) => (
                <div key={num} className="group relative">
                  <div className="absolute inset-0 rounded-2xl bg-[#8EC5FF]/55 rotate-3 group-hover:rotate-5 transition-transform" />
                  <div className="absolute inset-0 rounded-2xl bg-[#3B2418]/15 -rotate-2 group-hover:-rotate-4 transition-transform" />
                  <div className="relative rounded-2xl bg-white p-6 shadow-md space-y-3">
                    <div className="flex items-center justify-between">
                      <Icon className="w-5 h-5 text-[#2B7EA8]" />
                      <div className="flex gap-1">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#3B2418]" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#8EC5FF]" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#F2E8DA]" />
                      </div>
                    </div>
                    <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#3B2418]/50">
                      {num} &bull; {eyebrow}
                    </p>
                    <h3 className="text-base font-black uppercase">{title}</h3>
                    <p className="text-xs text-[#3B2418]/70 leading-relaxed">
                      {description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      // 6. Swiss Architectural Index Rows
      case 6:
        return (
          <section className="bg-white rounded-3xl border border-[#3B2418]/12 p-6 sm:p-10">
            <div className="flex items-end justify-between gap-4 pb-6 border-b border-[#3B2418]/15">
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                Crafted for Every{" "}
                <span className="text-[#8EC5FF]">Maker.</span>
              </h2>
              <StoryBtn />
            </div>
            <div className="divide-y divide-[#3B2418]/12">
              {PILLARS.map(({ num, eyebrow, title, description, image }) => (
                <div
                  key={num}
                  className="py-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center group"
                >
                  <div className="md:col-span-2 flex items-center gap-3">
                    <span className="text-sm font-black text-[#2B7EA8]">
                      {num}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#3B2418]/50">
                      {eyebrow}
                    </span>
                  </div>
                  <h3 className="md:col-span-4 text-base font-black uppercase">
                    {title}
                  </h3>
                  <p className="md:col-span-4 text-xs sm:text-sm text-[#3B2418]/70">
                    {description}
                  </p>
                  <div className="md:col-span-2 flex justify-end">
                    <img
                      src={image}
                      alt={title}
                      className="w-16 h-12 rounded-lg object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      // 7. Interactive Live-Widget Pillars
      case 7:
        return (
          <section className="bg-[#FBF8F4] rounded-3xl border border-[#3B2418]/10 p-6 sm:p-10">
            <div className="flex items-end justify-between gap-4 mb-8">
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                Crafted for Every{" "}
                <span className="text-[#8EC5FF]">Maker.</span>
              </h2>
              <StoryBtn />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Widget 1: Paper GSM toggle */}
              <div className="rounded-3xl bg-white p-6 border border-[#3B2418]/10 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#2B7EA8]">
                    01 &bull; MATERIAL GRADE
                  </p>
                  <h3 className="text-base font-black uppercase mt-1">
                    {PILLARS[0].title}
                  </h3>
                  <p className="text-xs text-[#3B2418]/70 mt-1.5">
                    {PILLARS[0].description}
                  </p>
                </div>
                <div className="p-2.5 rounded-2xl bg-[#FBF8F4] flex items-center gap-1.5">
                  {["180 GSM", "300 GSM", "Solid Teak"].map((spec) => (
                    <button
                      key={spec}
                      type="button"
                      onClick={() => setSelectedGsm(spec)}
                      className={`flex-1 py-1.5 rounded-xl text-[10px] font-extrabold uppercase cursor-pointer ${
                        selectedGsm === spec
                          ? "bg-[#3B2418] text-white"
                          : "text-[#3B2418]/65"
                      }`}
                    >
                      {spec}
                    </button>
                  ))}
                </div>
              </div>

              {/* Widget 2: Mini 3-Step Checklist */}
              <div className="rounded-3xl bg-white p-6 border border-[#3B2418]/10 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#2B7EA8]">
                    02 &bull; READY TO CREATE
                  </p>
                  <h3 className="text-base font-black uppercase mt-1">
                    {PILLARS[1].title}
                  </h3>
                  <p className="text-xs text-[#3B2418]/70 mt-1.5">
                    {PILLARS[1].description}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#FBF8F4] text-[10px] font-extrabold uppercase">
                  {["Unbox", "Watch", "Create"].map((step) => (
                    <span
                      key={step}
                      className="inline-flex items-center gap-1 text-[#3B2418]"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#2B7EA8]" />
                      {step}
                    </span>
                  ))}
                </div>
              </div>

              {/* Widget 3: Free Shipping Meter */}
              <div className="rounded-3xl bg-white p-6 border border-[#3B2418]/10 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#2B7EA8]">
                    03 &bull; PAN-INDIA DISPATCH
                  </p>
                  <h3 className="text-base font-black uppercase mt-1">
                    {PILLARS[2].title}
                  </h3>
                  <p className="text-xs text-[#3B2418]/70 mt-1.5">
                    {PILLARS[2].description}
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-[#FBF8F4] space-y-1.5">
                  <div className="flex justify-between text-[10px] font-extrabold uppercase">
                    <span>Free Shipping</span>
                    <span className="text-[#2B7EA8]">₹999+</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#F2E8DA] overflow-hidden">
                    <div className="h-full w-4/5 rounded-full bg-[#3B2418]" />
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      // 8. Sticky Header + Vertical Timeline
      case 8:
        return (
          <section className="bg-white rounded-3xl border border-[#3B2418]/10 p-6 sm:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-5 space-y-4">
                <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight leading-tight">
                  Crafted for Every{" "}
                  <span className="text-[#8EC5FF]">Maker.</span>
                </h2>
                <p className="text-xs sm:text-sm text-[#3B2418]/65">
                  From raw studio material testing to doorstep delivery across
                  India.
                </p>
                <StoryBtn />
              </div>
              <div className="lg:col-span-7 relative pl-6 border-l-2 border-[#F2E8DA] space-y-6">
                {PILLARS.map(({ num, eyebrow, title, description, Icon }) => (
                  <div key={num} className="relative">
                    <span className="absolute -left-[35px] top-0 w-7 h-7 rounded-full bg-[#3B2418] text-[#8EC5FF] flex items-center justify-center">
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#2B7EA8]">
                      {num} &bull; {eyebrow}
                    </p>
                    <h3 className="text-base font-black uppercase mt-0.5">
                      {title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#3B2418]/70 mt-1">
                      {description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      // 9. Tilted Polaroid Pinboard
      case 9:
        return (
          <section
            className="rounded-3xl p-6 sm:p-10 border border-[#3B2418]/10"
            style={{
              backgroundColor: "#EFE6D8",
              backgroundImage:
                "radial-gradient(rgba(59,36,24,0.16) 1px, transparent 1px)",
              backgroundSize: "16px 16px",
            }}
          >
            <div className="flex items-end justify-between gap-4 mb-8">
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                Crafted for Every{" "}
                <span className="text-[#3B2418]">Maker.</span>
              </h2>
              <StoryBtn />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {PILLARS.map(({ num, eyebrow, title, description, Icon }, i) => (
                <div
                  key={num}
                  className={`relative bg-white p-6 shadow-lg transition-transform hover:rotate-0 ${
                    i === 0 ? "-rotate-1" : i === 1 ? "rotate-1" : "-rotate-1"
                  }`}
                >
                  <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#8EC5FF] border-2 border-[#3B2418]" />
                  <Icon className="w-5 h-5 text-[#2B7EA8] mb-3" />
                  <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#3B2418]/50">
                    {num} &bull; {eyebrow}
                  </p>
                  <h3 className="text-base font-black uppercase mt-1">
                    {title}
                  </h3>
                  <p className="text-xs text-[#3B2418]/70 mt-2 leading-relaxed">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        );

      // 10. Frosted Mesh Glassmorphic
      case 10:
        return (
          <section className="bg-gradient-to-br from-[#8EC5FF]/30 via-[#FBF8F4] to-[#F2E8DA] rounded-3xl border border-white p-6 sm:p-10">
            <div className="flex items-end justify-between gap-4 mb-8">
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                Crafted for Every{" "}
                <span className="underline decoration-[#8EC5FF] decoration-4">
                  Maker.
                </span>
              </h2>
              <StoryBtn />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {PILLARS.map(({ num, eyebrow, title, description, Icon }) => (
                <div
                  key={num}
                  className="rounded-3xl bg-white/70 backdrop-blur-xl border border-white p-6 shadow-sm space-y-3"
                >
                  <div className="w-11 h-11 rounded-2xl bg-[#3B2418] text-[#8EC5FF] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#2B7EA8]">
                    {num} &bull; {eyebrow}
                  </p>
                  <h3 className="text-base font-black uppercase">{title}</h3>
                  <p className="text-xs sm:text-sm text-[#3B2418]/75">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        );

      // 11. Zine Broadsheet Newsprint
      case 11:
        return (
          <section className="bg-[#F6F0E6] border-y-2 border-[#3B2418] p-6 sm:p-10">
            <div className="flex items-end justify-between gap-4 mb-8">
              <h2 className="font-luxury-brand text-xl sm:text-3xl">
                Crafted for Every Maker
              </h2>
              <StoryBtn />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-[#3B2418]/20">
              {PILLARS.map(({ num, eyebrow, title, description }) => (
                <div
                  key={num}
                  className="pt-4 md:pt-0 md:pl-6 first:pl-0 space-y-2"
                >
                  <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#3B2418]/55">
                    {num} &bull; {eyebrow}
                  </p>
                  <h3 className="font-luxury-brand text-sm sm:text-base">
                    {title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#3B2418]/75 leading-relaxed">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        );

      // 12. Tabbed Studio Photo Showcase
      case 12: {
        const cur = PILLARS.find((p) => p.num === activeTab) ?? PILLARS[0];
        const CurIcon = cur.Icon;
        return (
          <section className="bg-white rounded-3xl border border-[#3B2418]/10 p-6 sm:p-10">
            <div className="flex items-end justify-between gap-4 mb-6">
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                Crafted for Every{" "}
                <span className="text-[#8EC5FF]">Maker.</span>
              </h2>
              <StoryBtn />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-5 flex flex-col gap-2.5">
                {PILLARS.map((p) => (
                  <button
                    key={p.num}
                    type="button"
                    onClick={() => setActiveTab(p.num)}
                    className={`p-4 rounded-2xl text-left transition-all cursor-pointer border ${
                      activeTab === p.num
                        ? "bg-[#3B2418] text-white border-[#3B2418]"
                        : "bg-[#FBF8F4] text-[#3B2418] border-[#3B2418]/10"
                    }`}
                  >
                    <p
                      className={`text-[10px] font-bold uppercase ${
                        activeTab === p.num
                          ? "text-[#8EC5FF]"
                          : "text-[#3B2418]/50"
                      }`}
                    >
                      {p.num} &bull; {p.eyebrow}
                    </p>
                    <p className="text-sm font-black uppercase mt-0.5">
                      {p.title}
                    </p>
                  </button>
                ))}
              </div>
              <div className="lg:col-span-7 rounded-3xl bg-[#F2E8DA]/60 p-6 flex flex-col sm:flex-row items-center gap-6">
                <img
                  src={cur.image}
                  alt={cur.title}
                  className="w-full sm:w-52 aspect-square rounded-2xl object-cover shrink-0"
                />
                <div className="space-y-2.5">
                  <CurIcon className="w-6 h-6 text-[#2B7EA8]" />
                  <h3 className="text-lg font-black uppercase">{cur.title}</h3>
                  <p className="text-xs sm:text-sm text-[#3B2418]/75 leading-relaxed">
                    {cur.description}
                  </p>
                </div>
              </div>
            </div>
          </section>
        );
      }

      // 13. Neo-Brutalist Hard-Shadow
      case 13:
        return (
          <section className="bg-[#FAF5EE] border-2 border-[#3B2418] p-6 sm:p-10">
            <div className="flex items-end justify-between gap-4 pb-5 mb-6 border-b-2 border-[#3B2418]">
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                Crafted for Every{" "}
                <span className="text-[#8EC5FF]">Maker.</span>
              </h2>
              <StoryBtn />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {PILLARS.map(({ num, eyebrow, title, description, Icon }) => (
                <div
                  key={num}
                  className="bg-white border-2 border-[#3B2418] p-5 shadow-[6px_6px_0_#8EC5FF] space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <Icon className="w-5 h-5" />
                    <span className="px-2 py-0.5 bg-[#3B2418] text-white text-[10px] font-black">
                      {num}
                    </span>
                  </div>
                  <p className="text-[10px] font-black uppercase text-[#2B7EA8]">
                    {eyebrow}
                  </p>
                  <h3 className="text-sm font-black uppercase">{title}</h3>
                  <p className="text-xs text-[#3B2418]/75">{description}</p>
                </div>
              ))}
            </div>
          </section>
        );

      // 14. Archway Dome Photo Pillars
      case 14:
        return (
          <section className="bg-[#FBF8F4] rounded-3xl border border-[#3B2418]/10 p-6 sm:p-10">
            <div className="flex items-end justify-between gap-4 mb-8">
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                Crafted for Every{" "}
                <span className="text-[#8EC5FF]">Maker.</span>
              </h2>
              <StoryBtn />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {PILLARS.map(({ num, eyebrow, title, description, image }) => (
                <div key={num} className="text-center space-y-3">
                  <div className="w-full aspect-[4/3] rounded-t-full rounded-b-2xl overflow-hidden border-4 border-white shadow-md">
                    <img
                      src={image}
                      alt={title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#2B7EA8]">
                    {num} &bull; {eyebrow}
                  </p>
                  <h3 className="text-base font-black uppercase">{title}</h3>
                  <p className="text-xs text-[#3B2418]/70">{description}</p>
                </div>
              ))}
            </div>
          </section>
        );

      // 15. Dual-Tone Overlapping Stage
      case 15:
        return (
          <section className="rounded-3xl overflow-hidden border border-[#3B2418]/10 bg-[#FBF8F4]">
            <div className="bg-[#3B2418] text-white px-6 sm:px-10 pt-8 pb-16 flex items-end justify-between gap-4">
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                Crafted for Every{" "}
                <span className="text-[#8EC5FF]">Maker.</span>
              </h2>
              <StoryBtn dark />
            </div>
            <div className="px-6 sm:px-10 -mt-10 pb-8 grid grid-cols-1 md:grid-cols-3 gap-5">
              {PILLARS.map(({ num, eyebrow, title, description, Icon }) => (
                <div
                  key={num}
                  className="rounded-3xl bg-white p-6 shadow-md border border-[#3B2418]/8 space-y-2.5"
                >
                  <Icon className="w-5 h-5 text-[#2B7EA8]" />
                  <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#3B2418]/50">
                    {num} &bull; {eyebrow}
                  </p>
                  <h3 className="text-sm sm:text-base font-black uppercase">
                    {title}
                  </h3>
                  <p className="text-xs text-[#3B2418]/70">{description}</p>
                </div>
              ))}
            </div>
          </section>
        );

      // 16. Giant Watermark Numbers
      case 16:
        return (
          <section className="bg-[#FBF8F4] rounded-3xl border border-[#3B2418]/10 p-6 sm:p-10">
            <div className="flex items-end justify-between gap-4 mb-8">
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                Crafted for Every{" "}
                <span className="text-[#8EC5FF]">Maker.</span>
              </h2>
              <StoryBtn />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {PILLARS.map(({ num, eyebrow, title, description, Icon }) => (
                <div
                  key={num}
                  className="relative overflow-hidden rounded-3xl bg-white p-6 border border-[#3B2418]/10"
                >
                  <span className="absolute -top-4 right-3 text-8xl font-black text-[#F2E8DA] select-none pointer-events-none">
                    {num}
                  </span>
                  <div className="relative z-10 space-y-3">
                    <Icon className="w-6 h-6 text-[#2B7EA8]" />
                    <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#3B2418]/50">
                      {eyebrow}
                    </p>
                    <h3 className="text-base font-black uppercase">{title}</h3>
                    <p className="text-xs text-[#3B2418]/70">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      // 17. Studio Pass Perforated Tickets
      case 17:
        return (
          <section className="bg-[#3B2418] rounded-3xl p-6 sm:p-10">
            <div className="flex items-end justify-between gap-4 mb-6 text-white">
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                Crafted for Every{" "}
                <span className="text-[#8EC5FF]">Maker.</span>
              </h2>
              <StoryBtn dark />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {PILLARS.map(({ num, eyebrow, title, description, Icon }) => (
                <div
                  key={num}
                  className="bg-[#FAF5EE] rounded-2xl overflow-hidden text-[#3B2418]"
                >
                  <div className="px-5 py-3 border-b border-dashed border-[#3B2418]/25 flex items-center justify-between text-[10px] font-black uppercase">
                    <span>PASS {num}</span>
                    <span className="text-[#2B7EA8]">{eyebrow}</span>
                  </div>
                  <div className="p-5 space-y-2.5">
                    <Icon className="w-5 h-5" />
                    <h3 className="text-base font-black uppercase">{title}</h3>
                    <p className="text-xs text-[#3B2418]/75">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      // 18. Quiet Luxury Minimalist
      case 18:
        return (
          <section className="bg-white rounded-3xl border border-[#3B2418]/8 p-6 sm:p-12">
            <div className="flex items-end justify-between gap-4 mb-10">
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                Crafted for Every Maker.
              </h2>
              <Link
                href="/about"
                className="text-xs font-extrabold uppercase tracking-[0.16em] underline underline-offset-4"
              >
                Our Story &rarr;
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {PILLARS.map(({ num, eyebrow, title, description }) => (
                <div key={num} className="space-y-2.5">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#8EC5FF]" />
                    <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#3B2418]/50">
                      {num} &bull; {eyebrow}
                    </span>
                  </div>
                  <h3 className="text-base font-black uppercase">{title}</h3>
                  <p className="text-xs sm:text-sm text-[#3B2418]/65 leading-relaxed">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        );

      // 19. Full-Pill Horizontal Capsules
      case 19:
        return (
          <section className="bg-[#F2E8DA]/55 rounded-3xl p-6 sm:p-10">
            <div className="flex items-end justify-between gap-4 mb-6">
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                Crafted for Every{" "}
                <span className="text-[#8EC5FF]">Maker.</span>
              </h2>
              <StoryBtn />
            </div>
            <div className="space-y-3">
              {PILLARS.map(({ num, title, description, Icon }) => (
                <div
                  key={num}
                  className="rounded-2xl sm:rounded-full bg-white border border-[#3B2418]/10 p-3.5 sm:px-6 sm:py-4 flex items-center gap-4 shadow-xs"
                >
                  <div className="w-11 h-11 rounded-full bg-[#3B2418] text-[#8EC5FF] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs sm:text-sm font-black uppercase">
                      {num} &middot; {title}
                    </h3>
                    <p className="text-xs text-[#3B2418]/65 line-clamp-2 sm:line-clamp-1">
                      {description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      // 20. Cinema Story-Bar Dark Trio
      case 20:
      default:
        return (
          <section className="bg-[#14100D] text-white rounded-3xl p-6 sm:p-10">
            <div className="flex items-end justify-between gap-4 mb-8">
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                Crafted for Every{" "}
                <span className="text-[#8EC5FF]">Maker.</span>
              </h2>
              <StoryBtn dark />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {PILLARS.map(({ num, eyebrow, title, description, image, Icon }) => (
                <div
                  key={num}
                  className="relative aspect-[4/5] rounded-3xl overflow-hidden border border-white/15"
                >
                  <img
                    src={image}
                    alt={title}
                    className="w-full h-full object-cover opacity-55"
                  />
                  <div className="absolute top-3 inset-x-3 flex gap-1">
                    <span className="h-1 flex-1 rounded-full bg-[#8EC5FF]" />
                    <span className="h-1 flex-1 rounded-full bg-white/30" />
                    <span className="h-1 flex-1 rounded-full bg-white/30" />
                  </div>
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(to top, rgba(20,16,13,0.96) 20%, transparent 70%)",
                    }}
                  />
                  <div className="absolute inset-x-5 bottom-5 space-y-1.5">
                    <Sparkles className="w-4 h-4 text-[#8EC5FF]" />
                    <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#8EC5FF]">
                      {num} &bull; {eyebrow}
                    </p>
                    <h3 className="text-base font-black uppercase">{title}</h3>
                    <p className="text-xs text-[#F2E8DA]/80">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
    }
  };

  const visible =
    selectedModel === "all"
      ? MODEL_NAMES
      : MODEL_NAMES.filter((m) => m.id === selectedModel);

  return (
    <div className="min-h-screen w-full bg-[#FBF8F4] py-8 sm:py-12 px-3 sm:px-6 md:px-10 text-[#3B2418]">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-2xl sm:text-4xl font-black uppercase tracking-tight">
            20 Variety Studio Promise{" "}
            <span className="underline decoration-[#8EC5FF] decoration-4 underline-offset-4">
              Designs.
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-[#3B2418]/65 mt-2">
            Linear spotlight, Apple Bento, photo-backed hover reveals, live
            widgets, Swiss index, timelines, and more.
          </p>
        </div>

        <div className="-mx-3 px-3 sm:mx-0 sm:px-0 overflow-x-auto no-scrollbar py-1">
          <div className="inline-flex items-center gap-1.5 p-1.5 rounded-full bg-[#F2E8DA] border border-[#3B2418]/10 whitespace-nowrap">
            <button
              type="button"
              onClick={() => setSelectedModel("all")}
              className={`px-3.5 py-1.5 rounded-full text-[11px] font-extrabold uppercase cursor-pointer ${
                selectedModel === "all"
                  ? "bg-[#3B2418] text-white"
                  : "text-[#3B2418]/75 hover:bg-white/70"
              }`}
            >
              All 20
            </button>
            {MODEL_NAMES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedModel(m.id)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold uppercase cursor-pointer ${
                  selectedModel === m.id
                    ? "bg-[#3B2418] text-white"
                    : "text-[#3B2418]/75 hover:bg-white/70"
                }`}
              >
                #{String(m.id).padStart(2, "0")}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-12">
          {visible.map((m) => (
            <div key={m.id} className="space-y-2.5">
              <div className="px-2 text-xs font-extrabold uppercase tracking-[0.14em] text-[#3B2418]/70">
                #{String(m.id).padStart(2, "0")} &mdash; {m.name}
              </div>
              {renderModel(m.id)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
