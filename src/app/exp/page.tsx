"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Compass,
  Play,
  Search,
  Sparkles,
} from "lucide-react";
import { CURATED_IDEAS, REEL_PREVIEWS } from "@/lib/catalog";

const HERO_MODELS = [
  { id: 1, name: "Luxury Atelier Asymmetric" },
  { id: 2, name: "Centered Editorial Monograph" },
  { id: 3, name: "50/50 Split Espresso & Photo" },
  { id: 4, name: "Archway Dome Portrait" },
  { id: 5, name: "Swiss Bauhaus Hairline" },
  { id: 6, name: "Dark Cinema Widescreen" },
  { id: 7, name: "Floating Glassmorphic Card" },
  { id: 8, name: "Stacked Paper Deck Hero" },
  { id: 9, name: "Minimalist Japanese Quiet" },
  { id: 10, name: "Neo-Brutalist Zine" },
  { id: 11, name: "Overlapping Photo Collage" },
  { id: 12, name: "Giant Type + 21:9 Strip" },
  { id: 13, name: "Diagonal Clip-Path Split" },
  { id: 14, name: "Circular Medallion Spotlight" },
  { id: 15, name: "Command-Palette Search" },
  { id: 16, name: "Broadsheet Newspaper Masthead" },
  { id: 17, name: "Dot-Grid Drafting Canvas" },
  { id: 18, name: "Tactile Polaroid Trio" },
  { id: 19, name: "Reel-First 9:16 Video Hero" },
  { id: 20, name: "Asymmetric 3-Tile Bento" },
  { id: 21, name: "All-Brown Monolith Minimal" },
  { id: 22, name: "Baby-Blue Accent Block" },
  { id: 23, name: "Editorial Pull-Quote + Inset" },
  { id: 24, name: "4-Slice Vertical Gallery" },
  { id: 25, name: "Interactive Chapter Switcher" },
  { id: 26, name: "Leather & Brass Double Frame" },
  { id: 27, name: "Architectural Blueprint Grid" },
  { id: 28, name: "Soft Claymorphism Pill" },
  { id: 29, name: "Open-Book 2-Page Spread" },
  { id: 30, name: "Story-Ring + Welcome" },
  { id: 31, name: "Concrete Brutalist + Tape" },
  { id: 32, name: "Nordic Hygge Soft Card" },
  { id: 33, name: "35mm Filmstrip Contact" },
  { id: 34, name: "Salon Staggered Frames" },
  { id: 35, name: "Monochrome + Electric Blue" },
  { id: 36, name: "Postcard & Jaipur Postmark" },
  { id: 37, name: "Origami Sharp-Corner Fold" },
  { id: 38, name: "Terracotta Mediterranean" },
  { id: 39, name: "Obsidian Neon-Hairline" },
  { id: 40, name: "Full-Bleed + Floating Pill" },
  { id: 41, name: "Inline Photo Typography" },
  { id: 42, name: "Signed Curator's Letter" },
  { id: 43, name: "Espresso/Cream Overlapping" },
  { id: 44, name: "Interactive Mood Selector" },
  { id: 45, name: "Museum Matboard Pedestal" },
  { id: 46, name: "Craft Tag Ticker Strip" },
  { id: 47, name: "Layered Frosted Windows" },
  { id: 48, name: "Giant Watermark 01" },
  { id: 49, name: "Studio Lamp Radial Glow" },
  { id: 50, name: "MakersArk Brown + Cream Frame" },
] as const;

export default function ExpPage() {
  const [selectedModel, setSelectedModel] = useState<number | "all">("all");
  const [activeMood, setActiveMood] = useState<string>("Botanical");
  const [activeChapter, setActiveChapter] = useState<number>(0);

  const img1 = CURATED_IDEAS[2]?.image ?? "/hero/hero-bg-5.jpg";
  const img2 = CURATED_IDEAS[0]?.image ?? "/hero/hero-bg-1.jpg";
  const img3 = CURATED_IDEAS[1]?.image ?? "/hero/hero-bg-2.jpg";
  const img4 = REEL_PREVIEWS[0]?.image ?? "/hero/hero-bg-3.jpg";

  const renderHero = (id: number) => {
    switch (id) {
      case 1:
        return (
          <div className="relative min-h-[380px] rounded-[32px] overflow-hidden border border-white/15 flex flex-col justify-between text-white">
            <img src={img1} alt="Hero 1" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0" style={{ background: "linear-gradient(105deg, rgba(34,20,13,0.88) 0%, rgba(45,27,18,0.55) 55%, rgba(59,36,24,0.25) 100%)" }} />
            <div className="relative z-10 px-8 pt-7 flex justify-between text-[10px] uppercase tracking-[0.26em] text-white/70">
              <span>Discover · Edition 14</span>
              <span className="text-[#8EC5FF]">MakersArk Atelier</span>
            </div>
            <div className="relative z-10 px-8 py-6 max-w-xl">
              <h2 className="text-4xl sm:text-6xl font-light leading-tight">
                The Art of <span className="font-serif italic text-[#F2E8DA]">Making.</span>
              </h2>
              <p className="mt-3 text-sm text-white/80 font-light">Tactile moodboards and quiet studio process reels.</p>
            </div>
            <div className="relative z-10 px-8 pb-6">
              <div className="rounded-2xl bg-[#1E120C]/65 backdrop-blur-xl border border-white/15 px-5 py-3 flex items-center justify-between">
                <span className="text-xs text-white/80">{CURATED_IDEAS.length} Moodboards · {REEL_PREVIEWS.length} Reels</span>
                <span className="px-4 py-1.5 rounded-full bg-[#8EC5FF] text-[#3B2418] text-[11px] font-black uppercase">Explore</span>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="relative min-h-[360px] rounded-[32px] overflow-hidden border border-white/15 flex items-center justify-center text-center text-white p-8">
            <img src={img2} alt="Hero 2" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-[#3B2418]/65" />
            <div className="relative z-10 max-w-xl border border-white/20 rounded-2xl p-8 backdrop-blur-sm bg-[#3B2418]/25">
              <span className="text-[10px] uppercase tracking-[0.35em] text-[#8EC5FF]">Monograph No. 14</span>
              <h2 className="mt-3 text-4xl sm:text-5xl font-serif">The Art of Making</h2>
              <p className="mt-3 text-xs sm:text-sm text-white/80">Curated visual studies in pigment, paper, and natural timber.</p>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="rounded-[32px] overflow-hidden border border-white/15 grid grid-cols-1 md:grid-cols-2 min-h-[360px]">
            <div className="bg-[#2B1910] text-white p-8 sm:p-12 flex flex-col justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#8EC5FF]">MakersArk Discover</span>
              <div>
                <h2 className="text-4xl sm:text-5xl font-black uppercase leading-[0.95]">Crafted Stories.</h2>
                <p className="mt-3 text-sm text-white/75">Explore moodboards and studio reels made for slow weekends.</p>
              </div>
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase text-[#8EC5FF]">
                Start Exploring <ArrowRight className="w-4 h-4" />
              </span>
            </div>
            <div className="relative min-h-[240px]">
              <img src={img1} alt="Hero 3" className="w-full h-full object-cover" />
            </div>
          </div>
        );

      case 4:
        return (
          <div className="bg-[#2A1810] text-white rounded-[32px] p-8 sm:p-12 border border-white/10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-7">
              <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#8EC5FF]">Atelier Lookbook</span>
              <h2 className="mt-3 text-4xl sm:text-6xl font-light leading-tight">
                Discover <span className="font-serif italic text-[#F2E8DA]">Your</span> Craft.
              </h2>
              <p className="mt-4 text-sm text-white/75 max-w-md">Handpicked references, studio color palettes, and step-by-step reels.</p>
            </div>
            <div className="md:col-span-5 flex justify-center">
              <div className="w-56 h-72 rounded-t-full overflow-hidden border-4 border-[#F2E8DA]/25 shadow-2xl">
                <img src={img3} alt="Hero 4" className="w-full h-full object-cover" />
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="bg-[#FBF8F4] text-[#3B2418] rounded-[32px] border-2 border-[#3B2418] overflow-hidden grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-8 p-8 sm:p-12 border-b-2 md:border-b-0 md:border-r-2 border-[#3B2418]">
              <span className="font-mono text-xs uppercase tracking-widest">ARCHIVE // 2026</span>
              <h2 className="mt-3 text-5xl sm:text-7xl font-black uppercase tracking-tighter leading-none">DISCOVER.</h2>
            </div>
            <div className="md:col-span-4 bg-[#8EC5FF] p-8 flex flex-col justify-between">
              <p className="font-mono text-xs uppercase">Moodboards, pigment studies &amp; studio reels.</p>
              <span className="font-mono text-xs font-bold uppercase flex items-center gap-1">Enter Index <ArrowUpRight className="w-4 h-4" /></span>
            </div>
          </div>
        );

      case 6:
        return (
          <div className="relative min-h-[360px] bg-[#120D0A] text-white rounded-[32px] overflow-hidden p-8 sm:p-12 flex flex-col justify-end">
            <img src={img4} alt="Hero 6" className="absolute inset-0 w-full h-full object-cover opacity-40" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#120D0A] via-[#120D0A]/50 to-transparent" />
            <div className="relative z-10 max-w-2xl">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#8EC5FF]/20 text-[#8EC5FF] text-[10px] font-bold uppercase tracking-widest">
                <Play className="w-3 h-3 fill-current" /> Studio Cinema · 00:42
              </span>
              <h2 className="mt-3 text-4xl sm:text-5xl font-black uppercase">Inside the Maker’s Table</h2>
              <p className="mt-2 text-sm text-white/75">Watch short-form craft films and browse tactile moodboards.</p>
            </div>
          </div>
        );

      case 7:
        return (
          <div className="relative min-h-[360px] rounded-[32px] overflow-hidden p-6 sm:p-12 flex items-center justify-center">
            <img src={img1} alt="Hero 7" className="absolute inset-0 w-full h-full object-cover" />
            <div className="relative z-10 max-w-xl w-full rounded-3xl bg-[#3B2418]/55 backdrop-blur-xl border border-white/20 p-8 text-center text-white shadow-2xl">
              <Sparkles className="w-5 h-5 text-[#8EC5FF] mx-auto mb-3" />
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight">Discover &amp; Create.</h2>
              <p className="mt-2 text-xs sm:text-sm text-white/80">Frosted glass studio showcase for ideas and process reels.</p>
            </div>
          </div>
        );

      case 8:
        return (
          <div className="bg-[#2D1A11] text-white rounded-[32px] p-8 sm:p-12 border border-white/10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-7">
              <span className="px-3 py-1 rounded-full bg-[#8EC5FF] text-[#3B2418] text-[10px] font-black uppercase">Paper Deck</span>
              <h2 className="mt-4 text-4xl sm:text-5xl font-black uppercase">Fresh Ideas &amp; Moodboards.</h2>
              <p className="mt-3 text-sm text-white/75">Pin references to your wishlist or open any board for step-by-step guides.</p>
            </div>
            <div className="md:col-span-5 flex justify-center py-4">
              <div className="relative w-56 h-64">
                <div className="absolute inset-0 rounded-2xl bg-[#E8DCCA] -rotate-6" />
                <div className="absolute inset-0 rounded-2xl bg-[#8EC5FF] rotate-3" />
                <img src={img2} alt="Hero 8" className="relative w-full h-full object-cover rounded-2xl border-2 border-white shadow-xl" />
              </div>
            </div>
          </div>
        );

      case 9:
        return (
          <div className="bg-[#FAF7F2] text-[#3B2418] rounded-[32px] p-10 sm:p-16 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-8">
              <p className="text-[10px] uppercase tracking-[0.35em] text-[#3B2418]/50">Discover · Quiet Edition</p>
              <h2 className="mt-4 text-3xl sm:text-5xl font-light leading-snug">
                Quiet studies in pigment, paper, and natural timber.
              </h2>
            </div>
            <div className="md:col-span-4 aspect-[4/5] overflow-hidden rounded-xl bg-[#F2E8DA]">
              <img src={img3} alt="Hero 9" className="w-full h-full object-cover" />
            </div>
          </div>
        );

      case 10:
        return (
          <div className="bg-[#FFE58F] text-[#3B2418] rounded-[32px] p-8 sm:p-12 border-[3px] border-[#3B2418] shadow-[8px_8px_0px_#3B2418]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <span className="px-3 py-1 bg-[#8EC5FF] border-2 border-[#3B2418] text-xs font-black uppercase">VOL. 14</span>
              <span className="font-mono text-xs font-bold">MAKERSARK.COM/DISCOVER</span>
            </div>
            <h2 className="mt-6 text-4xl sm:text-6xl font-black uppercase tracking-tight leading-none">
              MAKE SOMETHING BOLD TODAY.
            </h2>
          </div>
        );

      case 11:
        return (
          <div className="bg-[#2B1910] text-white rounded-[32px] p-8 sm:p-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-center border border-white/10">
            <div className="md:col-span-6">
              <span className="text-xs font-bold uppercase tracking-widest text-[#8EC5FF]">Dual Collage</span>
              <h2 className="mt-2 text-4xl sm:text-5xl font-black">Layered Craft Inspiration</h2>
              <p className="mt-3 text-sm text-white/75">Every color palette paired with real studio photography.</p>
            </div>
            <div className="md:col-span-6 relative h-64">
              <img src={img1} alt="Hero 11a" className="w-48 h-48 object-cover rounded-2xl border-2 border-white/20 shadow-xl" />
              <img src={img2} alt="Hero 11b" className="w-48 h-48 object-cover rounded-2xl border-2 border-[#8EC5FF] shadow-2xl absolute right-4 bottom-0" />
            </div>
          </div>
        );

      case 12:
        return (
          <div className="bg-[#FBF8F4] text-[#3B2418] rounded-[32px] p-6 sm:p-10 space-y-6">
            <h2 className="text-4xl sm:text-7xl font-black uppercase tracking-tighter text-center">
              THE ART OF <span className="underline decoration-[#8EC5FF] decoration-4">MAKING.</span>
            </h2>
            <div className="aspect-[21/7] rounded-2xl overflow-hidden">
              <img src={img1} alt="Hero 12" className="w-full h-full object-cover" />
            </div>
          </div>
        );

      case 13:
        return (
          <div className="relative bg-[#8EC5FF] text-[#3B2418] rounded-[32px] overflow-hidden min-h-[320px] flex items-center p-8 sm:p-12">
            <div className="absolute inset-y-0 right-0 w-1/2 bg-[#3B2418]" style={{ clipPath: "polygon(22% 0, 100% 0, 100% 100%, 0 100%)" }}>
              <img src={img3} alt="Hero 13" className="w-full h-full object-cover opacity-60" />
            </div>
            <div className="relative z-10 max-w-md">
              <span className="text-xs font-black uppercase tracking-widest">Angle Edit</span>
              <h2 className="mt-2 text-4xl sm:text-5xl font-black uppercase leading-none">Discover in Motion.</h2>
            </div>
          </div>
        );

      case 14:
        return (
          <div className="bg-[#23140D] text-white rounded-[32px] p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8 border border-white/10">
            <div className="max-w-lg">
              <span className="text-xs uppercase tracking-[0.3em] text-[#8EC5FF]">Spotlight Orbit</span>
              <h2 className="mt-3 text-4xl sm:text-5xl font-light">Curated Around <span className="font-serif italic">You.</span></h2>
            </div>
            <div className="w-56 h-56 rounded-full p-2 border-2 border-dashed border-[#8EC5FF] shrink-0">
              <img src={img2} alt="Hero 14" className="w-full h-full rounded-full object-cover" />
            </div>
          </div>
        );

      case 15:
        return (
          <div className="bg-[#2D1A11] text-white rounded-[32px] p-8 sm:p-14 text-center border border-white/10">
            <h2 className="text-3xl sm:text-5xl font-black">Find Your Next Craft</h2>
            <div className="mt-6 max-w-xl mx-auto flex items-center justify-between px-5 py-3.5 rounded-2xl bg-white text-[#3B2418] shadow-lg">
              <div className="flex items-center gap-3 text-sm text-[#3B2418]/60">
                <Search className="w-4 h-4 text-[#2B7EA8]" />
                <span>Search gouache, macrame, wax seals...</span>
              </div>
              <kbd className="px-2 py-0.5 rounded bg-[#F2E8DA] text-xs font-mono font-bold">⌘K</kbd>
            </div>
          </div>
        );

      case 16:
        return (
          <div className="bg-[#F5EFE6] text-[#2D1B12] rounded-[32px] p-8 sm:p-12 border border-[#3B2418]/20">
            <div className="border-y-4 border-double border-[#3B2418] py-4 text-center">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em]">Sunday Craft Supplement · Vol. 14</p>
              <h2 className="mt-1 text-3xl sm:text-6xl font-serif font-black uppercase">The MakersArk Chronicle</h2>
            </div>
          </div>
        );

      case 17:
        return (
          <div
            className="bg-[#FBF8F4] text-[#3B2418] rounded-[32px] p-8 sm:p-12 border border-[#3B2418]/15"
            style={{ backgroundImage: "radial-gradient(rgba(59,36,24,0.18) 1px, transparent 1px)", backgroundSize: "18px 18px" }}
          >
            <div className="max-w-2xl bg-white/90 p-6 rounded-2xl border border-[#3B2418]/15 shadow-sm">
              <span className="font-mono text-[10px] text-[#2B7EA8] uppercase">BOARD_01 // DRAFTING TABLE</span>
              <h2 className="mt-2 text-3xl sm:text-5xl font-black">Studio Moodboard Canvas</h2>
            </div>
          </div>
        );

      case 18:
        return (
          <div className="bg-[#E8DCCA] text-[#3B2418] rounded-[32px] p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="max-w-md">
              <span className="px-3 py-1 bg-white rounded text-[10px] font-bold uppercase">Pinboard</span>
              <h2 className="mt-3 text-4xl font-black uppercase">Pinned on the Studio Wall.</h2>
            </div>
            <div className="flex -space-x-6">
              {[img1, img2, img3].map((src, i) => (
                <div key={i} className={`w-32 h-36 bg-white p-2 pb-5 shadow-lg ${i === 1 ? "rotate-3 z-10" : "-rotate-6"}`}>
                  <img src={src} alt="Polaroid" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>
        );

      case 19:
        return (
          <div className="bg-[#1B120C] text-white rounded-[32px] p-8 sm:p-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-7">
              <span className="text-xs font-bold uppercase tracking-widest text-[#8EC5FF]">Maker Spotlight</span>
              <h2 className="mt-2 text-4xl sm:text-5xl font-black">Watch Process Reels First.</h2>
              <p className="mt-3 text-sm text-white/75">Bite-sized 30-second studio tutorials before you start your kit.</p>
            </div>
            <div className="md:col-span-5 flex justify-center">
              <div className="w-44 aspect-[9/14] rounded-2xl overflow-hidden relative border border-white/20">
                <img src={img4} alt="Reel" className="w-full h-full object-cover" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                  <span className="w-12 h-12 rounded-full bg-[#8EC5FF] text-[#3B2418] flex items-center justify-center"><Play className="w-5 h-5 fill-current" /></span>
                </div>
              </div>
            </div>
          </div>
        );

      case 20:
        return (
          <div className="bg-[#2A1810] text-white rounded-[32px] p-6 sm:p-8 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2 rounded-2xl bg-[#3B2418] border border-white/10 p-6 flex flex-col justify-between min-h-[220px]">
              <span className="text-[10px] uppercase tracking-widest text-[#8EC5FF]">Bento Hero</span>
              <h2 className="text-3xl font-black">Discover &amp; Make</h2>
            </div>
            <div className="rounded-2xl overflow-hidden min-h-[220px]"><img src={img1} alt="Bento 1" className="w-full h-full object-cover" /></div>
            <div className="rounded-2xl bg-[#8EC5FF] text-[#3B2418] p-6 flex flex-col justify-between min-h-[220px]">
              <Compass className="w-6 h-6" />
              <p className="text-xl font-black">{CURATED_IDEAS.length + REEL_PREVIEWS.length} Guides</p>
            </div>
          </div>
        );

      case 21:
        return (
          <div className="bg-[#3B2418] text-[#FBF8F4] rounded-[32px] p-10 sm:p-16 border border-white/15">
            <span className="text-[10px] uppercase tracking-[0.35em] text-[#8EC5FF]">Espresso Monolith</span>
            <h2 className="mt-4 text-4xl sm:text-6xl font-light">
              The Art of <span className="underline decoration-[#8EC5FF] decoration-2 underline-offset-8">Making.</span>
            </h2>
          </div>
        );

      case 22:
        return (
          <div className="bg-[#8EC5FF] text-[#3B2418] rounded-[32px] p-10 sm:p-14 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <span className="text-xs font-black uppercase tracking-widest">Baby Blue Edition</span>
              <h2 className="mt-2 text-4xl sm:text-6xl font-black uppercase">Fresh Craft Energy.</h2>
            </div>
            <span className="px-5 py-2.5 rounded-full bg-[#3B2418] text-white text-xs font-bold uppercase">Explore</span>
          </div>
        );

      case 23:
        return (
          <div className="bg-[#23140D] text-[#F2E8DA] rounded-[32px] p-8 sm:p-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-center border border-white/10">
            <blockquote className="md:col-span-8 text-2xl sm:text-4xl font-serif italic leading-snug">
              “Every quiet morning at the studio table begins with good paper and honest pigment.”
            </blockquote>
            <img src={img2} alt="Quote" className="md:col-span-4 w-full h-48 rounded-2xl object-cover" />
          </div>
        );

      case 24:
        return (
          <div className="relative rounded-[32px] overflow-hidden min-h-[320px] grid grid-cols-4">
            {[img1, img2, img3, img4].map((src, i) => (
              <img key={i} src={src} alt="Slice" className="w-full h-full object-cover" />
            ))}
            <div className="absolute inset-0 bg-[#3B2418]/55 flex items-center justify-center text-center p-6">
              <h2 className="text-4xl sm:text-6xl font-black uppercase text-white tracking-tight">4-Slice Gallery</h2>
            </div>
          </div>
        );

      case 25:
        return (
          <div className="bg-[#2B1910] text-white rounded-[32px] p-8 sm:p-12 border border-white/10">
            <div className="flex flex-wrap gap-2 mb-6">
              {["01 Moodboards", "02 Studio Reels", "03 DIY Kits"].map((c, idx) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setActiveChapter(idx)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold ${activeChapter === idx ? "bg-[#8EC5FF] text-[#3B2418]" : "bg-white/10 text-white"}`}
                >
                  {c}
                </button>
              ))}
            </div>
            <h2 className="text-3xl sm:text-5xl font-black">
              {activeChapter === 0 ? "Curated Moodboards" : activeChapter === 1 ? "Maker Spotlight Reels" : "Guided Starter Kits"}
            </h2>
          </div>
        );

      case 26:
        return (
          <div className="bg-[#2A1810] text-[#E6C78B] rounded-[32px] p-4 border border-[#E6C78B]/30">
            <div className="border border-[#E6C78B]/30 rounded-[24px] p-8 sm:p-12 text-center">
              <span className="text-[10px] uppercase tracking-[0.3em]">Leather &amp; Brass Ledger</span>
              <h2 className="mt-3 text-4xl sm:text-5xl font-serif text-[#FBF8F4]">The Art of Making</h2>
            </div>
          </div>
        );

      case 27:
        return (
          <div
            className="bg-[#1B3B5F] text-white rounded-[32px] p-8 sm:p-12 font-mono"
            style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)", backgroundSize: "24px 24px" }}
          >
            <span className="text-[10px] text-[#8EC5FF]">BLUEPRINT // MK-HERO-27</span>
            <h2 className="mt-3 text-3xl sm:text-5xl font-bold uppercase">Discover Architecture</h2>
          </div>
        );

      case 28:
        return (
          <div className="bg-[#2B1910] p-6 sm:p-10 rounded-[32px]">
            <div className="bg-[#FBF8F4] text-[#3B2418] rounded-[36px] p-8 sm:p-12 shadow-[inset_0_-8px_16px_rgba(59,36,24,0.08)]">
              <h2 className="text-3xl sm:text-5xl font-black">Soft Clay Studio Hero</h2>
              <p className="mt-2 text-sm text-[#3B2418]/70">Tactile pillowed elevation on warm espresso.</p>
            </div>
          </div>
        );

      case 29:
        return (
          <div className="bg-[#FBF8F4] text-[#3B2418] rounded-[32px] overflow-hidden grid grid-cols-1 md:grid-cols-2 border border-[#3B2418]/15">
            <img src={img1} alt="Spread" className="w-full h-64 md:h-auto object-cover" />
            <div className="p-8 sm:p-12 flex flex-col justify-center">
              <span className="text-[10px] uppercase tracking-widest text-[#2B7EA8]">Page 01</span>
              <h2 className="mt-2 text-3xl sm:text-4xl font-serif">Open-Book Journal</h2>
            </div>
          </div>
        );

      case 30:
        return (
          <div className="bg-[#23140D] text-white rounded-[32px] p-8 sm:p-10 border border-white/10">
            <div className="flex gap-4 overflow-x-auto pb-5 border-b border-white/10">
              {REEL_PREVIEWS.map((r) => (
                <div key={r.id} className="shrink-0 w-14 h-14 rounded-full p-0.5 bg-gradient-to-tr from-[#8EC5FF] to-[#F2E8DA]">
                  <img src={r.image} alt={r.title} className="w-full h-full rounded-full object-cover" />
                </div>
              ))}
            </div>
            <h2 className="mt-6 text-3xl sm:text-5xl font-black">Stories &amp; Studio Boards</h2>
          </div>
        );

      case 31:
        return (
          <div className="bg-[#E5E5E0] text-[#1A1A1A] rounded-[32px] p-8 sm:p-12">
            <span className="bg-[#8EC5FF] px-3 py-1 text-xs font-black uppercase">RAW CONCRETE</span>
            <h2 className="mt-4 text-4xl sm:text-6xl font-black uppercase tracking-tighter">Discover Brutalism.</h2>
          </div>
        );

      case 32:
        return (
          <div className="bg-[#F7F3EE] text-[#3B2418] rounded-[32px] p-10 sm:p-14 flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <h2 className="text-3xl sm:text-5xl font-normal tracking-tight">Calm Craft &amp; Warm Light</h2>
              <p className="mt-2 text-sm text-[#3B2418]/65">Nordic hygge simplicity for MakersArk.</p>
            </div>
            <img src={img2} alt="Hygge" className="w-56 h-40 rounded-2xl object-cover" />
          </div>
        );

      case 33:
        return (
          <div className="bg-[#1A1715] text-white rounded-[32px] p-8 font-mono border-y-4 border-dashed border-white/25">
            <span className="text-[10px] text-amber-400">35MM // FRAME 001</span>
            <h2 className="mt-2 text-3xl sm:text-5xl font-bold">Analog Film Discover</h2>
          </div>
        );

      case 34:
        return (
          <div className="bg-[#EFE9DF] text-[#3B2418] rounded-[32px] p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
            <h2 className="text-4xl font-serif">The Salon Wall</h2>
            <div className="flex gap-3 items-end">
              <img src={img1} alt="Frame 1" className="w-24 h-32 object-cover border-4 border-[#3B2418] bg-white p-1" />
              <img src={img2} alt="Frame 2" className="w-28 h-24 object-cover border-4 border-[#3B2418] bg-white p-1" />
            </div>
          </div>
        );

      case 35:
        return (
          <div className="bg-black text-white rounded-[32px] p-8 sm:p-12 flex items-center justify-between">
            <div>
              <span className="w-3 h-3 rounded-full bg-[#8EC5FF] inline-block mb-3" />
              <h2 className="text-4xl sm:text-6xl font-black uppercase">Mono + Blue.</h2>
            </div>
            <img src={img3} alt="Mono" className="hidden sm:block w-40 h-40 object-cover grayscale rounded-xl" />
          </div>
        );

      case 36:
        return (
          <div className="bg-[#F9F4EC] text-[#3B2418] rounded-[32px] p-8 sm:p-12 border-2 border-dashed border-[#3B2418]/30 flex justify-between items-center">
            <div>
              <span className="text-[10px] font-bold uppercase text-[#2B7EA8]">Jaipur Studio Post</span>
              <h2 className="mt-2 text-3xl sm:text-5xl font-serif">Greetings from the Atelier</h2>
            </div>
            <div className="w-20 h-24 border-2 border-[#2B7EA8] flex items-center justify-center text-[10px] font-bold text-[#2B7EA8]">STAMP</div>
          </div>
        );

      case 37:
        return (
          <div className="bg-[#F2E8DA] text-[#3B2418] p-8 sm:p-12 shadow-[10px_10px_0px_rgba(0,0,0,0.2)]">
            <span className="text-xs font-black uppercase">ORIGAMI SHARP</span>
            <h2 className="mt-2 text-4xl sm:text-5xl font-black uppercase">Zero-Radius Crispness.</h2>
          </div>
        );

      case 38:
        return (
          <div className="bg-[#C86D51] text-[#FBF8F4] rounded-[32px] p-8 sm:p-12 flex items-center justify-between">
            <div>
              <span className="text-xs uppercase tracking-widest">Terracotta Edit</span>
              <h2 className="mt-2 text-4xl sm:text-5xl font-serif">Warm Earth &amp; Clay</h2>
            </div>
            <img src={img2} alt="Clay" className="hidden sm:block w-36 h-44 rounded-t-full object-cover border-2 border-[#FBF8F4]" />
          </div>
        );

      case 39:
        return (
          <div className="bg-[#0B0908] text-white rounded-[32px] p-8 sm:p-12 border border-[#8EC5FF]/40 shadow-[0_0_40px_-15px_#8EC5FF]">
            <span className="text-xs font-mono text-[#8EC5FF]">OBSIDIAN // 49</span>
            <h2 className="mt-2 text-4xl sm:text-5xl font-light">Dark Glass <span className="text-[#8EC5FF] italic font-serif">Studio.</span></h2>
          </div>
        );

      case 40:
        return (
          <div className="relative min-h-[340px] rounded-[32px] overflow-hidden flex flex-col justify-end p-6">
            <img src={img1} alt="Full bleed" className="absolute inset-0 w-full h-full object-cover" />
            <div className="relative z-10 mx-auto bg-[#3B2418]/80 backdrop-blur-xl text-white px-6 py-3 rounded-full border border-white/20 flex items-center gap-6 text-xs font-bold">
              <span>Moodboards</span>
              <span className="text-[#8EC5FF]">Discover</span>
              <span>Reels</span>
            </div>
          </div>
        );

      case 41:
        return (
          <div className="bg-[#23140D] text-white rounded-[32px] p-8 sm:p-12 border border-white/10">
            <h2 className="text-3xl sm:text-5xl font-black leading-tight flex flex-wrap items-center gap-3">
              <span>The Art of</span>
              <img src={img1} alt="Inline" className="w-20 h-11 rounded-full object-cover inline-block border border-[#8EC5FF]" />
              <span className="font-serif italic text-[#8EC5FF]">Making</span>
              <span>&amp; Craft.</span>
            </h2>
          </div>
        );

      case 42:
        return (
          <div className="bg-[#FBF8F4] text-[#3B2418] rounded-[32px] p-8 sm:p-12 border border-[#3B2418]/15">
            <p className="font-serif italic text-lg sm:text-2xl max-w-2xl">
              “Dear Maker — here is our quiet collection of pigments, papers, and short reels to spark your next table project.”
            </p>
            <p className="mt-4 text-xs font-bold uppercase tracking-widest text-[#2B7EA8]">— MakersArk Studio</p>
          </div>
        );

      case 43:
        return (
          <div className="relative rounded-[32px] overflow-hidden grid grid-cols-1 md:grid-cols-2 min-h-[280px]">
            <div className="bg-[#2B1910] text-white p-8 flex items-center"><h2 className="text-3xl font-black uppercase">Espresso</h2></div>
            <div className="bg-[#FBF8F4] text-[#3B2418] p-8 flex items-center justify-end"><h2 className="text-3xl font-black uppercase">Cream</h2></div>
            <img src={img2} alt="Center" className="hidden md:block w-44 h-44 object-cover rounded-2xl border-4 border-[#8EC5FF] absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 shadow-2xl" />
          </div>
        );

      case 44:
        return (
          <div className="bg-[#2D1A11] text-white rounded-[32px] p-8 sm:p-12 border border-white/10">
            <h2 className="text-3xl sm:text-5xl font-black">Pick Your Studio Mood: <span className="text-[#8EC5FF]">{activeMood}</span></h2>
            <div className="mt-5 flex flex-wrap gap-2">
              {["Botanical", "Tactile", "Monochrome", "Warm Earth"].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setActiveMood(m)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold ${activeMood === m ? "bg-[#8EC5FF] text-[#3B2418]" : "bg-white/10 text-white"}`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        );

      case 45:
        return (
          <div className="bg-[#23140D] text-white rounded-[32px] p-10 text-center border border-white/10">
            <div className="max-w-sm mx-auto bg-[#F2E8DA] p-5 rounded-xl">
              <img src={img3} alt="Pedestal" className="w-full h-44 object-cover" />
            </div>
            <h2 className="mt-5 text-2xl font-serif">The Art of Making — Plate I</h2>
          </div>
        );

      case 46:
        return (
          <div className="bg-[#2B1910] text-white rounded-[32px] p-8 sm:p-12 border border-white/10">
            <h2 className="text-4xl font-black uppercase">Discover Craft</h2>
            <div className="mt-6 flex flex-wrap gap-2">
              {["Gouache", "Archival 180 GSM", "Solid Teak", "Wax Seals", "Macrame", "Linen Journals"].map((tag) => (
                <span key={tag} className="px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-bold text-[#8EC5FF]">
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        );

      case 47:
        return (
          <div className="relative min-h-[320px] rounded-[32px] overflow-hidden p-8 flex items-center">
            <img src={img1} alt="Frosted" className="absolute inset-0 w-full h-full object-cover" />
            <div className="relative z-10 flex flex-wrap gap-4">
              <div className="backdrop-blur-xl bg-white/75 text-[#3B2418] p-6 rounded-3xl max-w-sm shadow-xl">
                <h2 className="text-3xl font-black">Layered Glass</h2>
                <p className="mt-1 text-xs">Window 01 · Moodboards</p>
              </div>
              <div className="backdrop-blur-xl bg-[#3B2418]/75 text-white p-6 rounded-3xl shadow-xl self-end">
                <p className="text-xs font-bold text-[#8EC5FF]">Window 02 · {REEL_PREVIEWS.length} Reels</p>
              </div>
            </div>
          </div>
        );

      case 48:
        return (
          <div className="relative bg-[#2A1810] text-white rounded-[32px] p-10 sm:p-14 overflow-hidden border border-white/10">
            <span className="absolute right-6 -bottom-8 text-[180px] font-black text-white/5 leading-none select-none">01</span>
            <span className="text-xs font-bold uppercase tracking-widest text-[#8EC5FF]">Index 001</span>
            <h2 className="mt-2 text-4xl sm:text-6xl font-light relative z-10">The Art of Making</h2>
          </div>
        );

      case 49:
        return (
          <div
            className="rounded-[32px] p-10 sm:p-14 text-white border border-white/10"
            style={{ background: "radial-gradient(circle at 75% 30%, rgba(142,197,255,0.28), transparent 50%), #1A100B" }}
          >
            <span className="text-xs uppercase tracking-[0.3em] text-[#8EC5FF]">Studio Lamp Glow</span>
            <h2 className="mt-3 text-4xl sm:text-5xl font-black">Warm Spotlight Discover</h2>
          </div>
        );

      case 50:
        return (
          <div className="bg-[#3B2418] p-4 sm:p-6 rounded-[32px] border border-white/15">
            <div className="bg-[#FBF8F4] text-[#3B2418] rounded-[24px] p-8 sm:p-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <h2 className="text-3xl sm:text-5xl font-black uppercase">
                  Discover &amp; <span className="underline decoration-[#8EC5FF] decoration-4 underline-offset-4">Create.</span>
                </h2>
                <p className="mt-2 text-sm text-[#3B2418]/70">Signature cream frame nested inside MakersArk brown.</p>
              </div>
              <span className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#3B2418] text-white text-xs font-bold uppercase shrink-0">
                Explore <ArrowDownRight className="w-4 h-4 text-[#8EC5FF]" />
              </span>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const modelsToRender =
    selectedModel === "all"
      ? HERO_MODELS
      : HERO_MODELS.filter((m) => m.id === selectedModel);

  return (
    <div className="min-h-screen w-full bg-[#3B2418] text-[#FBF8F4]">
      <header className="sticky top-0 z-40 bg-[#2B1910]/95 backdrop-blur-md border-b border-white/15 px-4 sm:px-8 py-4">
        <div className="max-w-7xl mx-auto flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-lg sm:text-xl font-black uppercase tracking-tight">
                Discover Hero Section — 50 Previews
              </h1>
              <p className="text-xs text-white/65">
                Pick any hero #01–#50 to inspect it solo, or scroll all 50 hero concepts below.
              </p>
            </div>
            <Link
              href="/discover"
              className="px-4 py-2 rounded-full bg-[#8EC5FF] text-[#3B2418] text-xs font-black uppercase tracking-wider hover:bg-white transition-colors"
            >
              Open Live /discover →
            </Link>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedModel("all")}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase transition-colors ${
                selectedModel === "all"
                  ? "bg-[#8EC5FF] text-[#3B2418]"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              All (50)
            </button>
            {HERO_MODELS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedModel(m.id)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                  selectedModel === m.id
                    ? "bg-[#8EC5FF] text-[#3B2418]"
                    : "bg-white/10 text-white/80 hover:bg-white/20"
                }`}
              >
                #{String(m.id).padStart(2, "0")} {m.name}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-10">
        {modelsToRender.map((model) => (
          <section key={model.id} className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-[#8EC5FF] text-[#3B2418] text-xs font-black">
                  #{String(model.id).padStart(2, "0")}
                </span>
                <h2 className="text-base sm:text-lg font-black tracking-tight">{model.name}</h2>
              </div>
              {selectedModel === "all" ? (
                <button
                  type="button"
                  onClick={() => setSelectedModel(model.id)}
                  className="text-xs font-bold uppercase tracking-wider text-[#8EC5FF] hover:underline"
                >
                  Focus Hero →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setSelectedModel("all")}
                  className="text-xs font-bold uppercase tracking-wider text-[#8EC5FF] hover:underline"
                >
                  ← Back to All 50
                </button>
              )}
            </div>

            {renderHero(model.id)}
          </section>
        ))}
      </main>
    </div>
  );
}
