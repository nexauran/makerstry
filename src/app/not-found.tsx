"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { 
  Compass, 
  ArrowRight, 
  ShoppingBag, 
  Home as HomeIcon, 
  Search, 
  Sparkles,
  Palette,
  BookOpen,
  Scissors,
  Gift
} from "lucide-react";

export default function NotFound() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push("/shop");
    }
  };

  const curatedCollections = [
    { 
      name: "Art & Craft", 
      desc: "Pigments, easels & studio brushes",
      href: "/shop?category=Art%20%26%20Craft",
      icon: Palette 
    },
    { 
      name: "Fine Stationery", 
      desc: "Handmade journals & wax seals",
      href: "/shop?category=Stationery",
      icon: BookOpen 
    },
    { 
      name: "DIY Atelier Kits", 
      desc: "Resin, clay & candlecraft",
      href: "/shop?category=DIY%20Kits",
      icon: Scissors 
    },
    { 
      name: "Bespoke Gifts", 
      desc: "Curated aesthetic gift boxes",
      href: "/shop?category=Gift%20Boxes",
      icon: Gift 
    },
  ];

  return (
    <div className="relative min-h-[100svh] w-full max-w-full bg-[#F2E8DA] text-[#3B2418] flex flex-col justify-between selection:bg-[#8EC5FF] selection:text-[#3B2418] overflow-hidden">
      {/* Floating Capsule Navbar */}
      <Navbar />

      {/* Atmospheric Atelier Background */}
      <div className="absolute inset-0 z-0 pointer-events-none select-none overflow-hidden">
        {/* Soft Warm Radial Illumination */}
        <div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[700px] md:w-[900px] h-[340px] sm:h-[600px] md:h-[750px] rounded-full blur-[70px] sm:blur-[110px] opacity-45 pointer-events-none"
          style={{
            background: "radial-gradient(ellipse at center, rgba(230, 180, 120, 0.5) 0%, rgba(245, 220, 175, 0.25) 45%, transparent 70%)"
          }}
        />

        {/* Tactile Craft Dot Matrix */}
        <div 
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage: "radial-gradient(#3B2418 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        {/* Delicate Celestial Astrolabe & Orbital Rings */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] sm:w-[540px] md:w-[680px] h-[280px] sm:h-[540px] md:h-[680px] pointer-events-none">
          {/* Outer Dashed Orbit */}
          <div className="absolute inset-0 rounded-full border border-[#3B2418]/10 border-dashed animate-[spin_160s_linear_infinite]" />
          
          {/* Inner Golden Ellipse */}
          <div className="absolute inset-[10%] rounded-full border border-[#C88A4B]/25 transform rotate-12 animate-[spin_120s_linear_infinite_reverse]" />
          
          {/* Fine Drafting Ray Dials */}
          <svg viewBox="0 0 400 400" className="absolute inset-[-5%] w-[110%] h-[110%] opacity-15 text-[#C88A4B] animate-[spin_200s_linear_infinite]">
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <line
                key={deg}
                x1="200"
                y1="30"
                x2="200"
                y2="50"
                stroke="currentColor"
                strokeWidth="0.75"
                transform={`rotate(${deg} 200 200)`}
              />
            ))}
          </svg>
        </div>

        {/* Subtle Starlight Sparkles */}
        <Sparkles className="hidden md:block absolute top-[22%] left-[16%] w-4 h-4 text-[#C88A4B]/35 animate-pulse duration-[3000ms]" />
        <Sparkles className="hidden md:block absolute top-[28%] right-[18%] w-3.5 h-3.5 text-[#8EC5FF]/50 animate-pulse duration-[4000ms]" />
        <Sparkles className="hidden md:block absolute bottom-[24%] left-[22%] w-3.5 h-3.5 text-[#C88A4B]/30 animate-pulse duration-[3500ms]" />

        {/* Atelier Technical Archive Guidelines - Gracefully positioned below floating navbar */}
        <div className="hidden xl:flex absolute top-24 left-10 items-center gap-2.5 text-[9px] tracking-[0.28em] text-[#3B2418]/35 font-mono pointer-events-none">
          <span className="text-[#C88A4B] font-bold">+</span>
          <span>ATELIER ARCHIVE &bull; REGISTRY 404</span>
        </div>
        <div className="hidden xl:flex absolute top-24 right-10 items-center gap-2.5 text-[9px] tracking-[0.28em] text-[#3B2418]/35 font-mono pointer-events-none">
          <span>JAIPUR CRAFT STUDIO &bull; EST. 2024</span>
          <span className="text-[#C88A4B] font-bold">+</span>
        </div>

        {/* Corner Folio Accents */}
        <div className="hidden xl:block absolute top-28 left-12 w-3.5 h-3.5 border-t border-l border-[#3B2418]/15 pointer-events-none" />
        <div className="hidden xl:block absolute top-28 right-12 w-3.5 h-3.5 border-t border-r border-[#3B2418]/15 pointer-events-none" />
        <div className="hidden xl:block absolute bottom-12 left-12 w-3.5 h-3.5 border-b border-l border-[#3B2418]/15 pointer-events-none" />
        <div className="hidden xl:block absolute bottom-12 right-12 w-3.5 h-3.5 border-b border-r border-[#3B2418]/15 pointer-events-none" />
      </div>

      {/* Main 404 Atelier Exhibition Stage */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-4 sm:px-6 pt-20 sm:pt-24 pb-8 max-w-3xl mx-auto w-full my-auto">
        
        {/* MAKERS ARK Brand Logo Seal */}
        <div className="relative mb-3 sm:mb-4 flex flex-col items-center">
          <img
            src="/exp-assets/makers_ark_clean_no_background.png"
            alt="MAKERS ARK"
            className="h-16 sm:h-20 md:h-24 w-auto object-contain drop-shadow-[0_10px_24px_rgba(59,36,24,0.16)]"
          />
          <span className="block mt-2 text-[9px] sm:text-[10px] font-mono tracking-[0.28em] uppercase text-[#3B2418]/50">
            FOLIO &bull; INDEX 404
          </span>
        </div>

        {/* Sculptural Luxury 404 Typographic Centerpiece */}
        <div className="relative inline-block select-none my-0 sm:my-1">
          <div className="font-luxury-brand text-6xl sm:text-7xl md:text-8xl lg:text-[8.5rem] font-bold tracking-[0.12em] text-[#3B2418] drop-shadow-[0_12px_24px_rgba(59,36,24,0.12)] leading-none flex items-center justify-center">
            <span>4</span>
            <span className="relative mx-1 sm:mx-2 text-[#8EC5FF] font-black inline-flex items-center justify-center">
              0
              {/* Micro-sparkle inside zero */}
              <span className="absolute inset-0 flex items-center justify-center text-xs text-[#3B2418]/40 font-mono tracking-normal pointer-events-none">
                ✦
              </span>
            </span>
            <span>4</span>
          </div>
          
          {/* Gilded Editorial Baseline */}
          <div className="flex items-center justify-center gap-2 sm:gap-3 mt-1 px-4">
            <div className="h-px w-6 sm:w-16 bg-gradient-to-r from-transparent via-[#C88A4B]/60 to-[#C88A4B]" />
            <span className="text-[8px] sm:text-[10px] text-[#C88A4B] font-mono tracking-[0.18em] sm:tracking-[0.3em] uppercase whitespace-nowrap">
              PAGE NOT FOUND
            </span>
            <div className="h-px w-6 sm:w-16 bg-gradient-to-l from-transparent via-[#C88A4B]/60 to-[#C88A4B]" />
          </div>
        </div>

        {/* Editorial Heading in Bespoke Luxury Brand Typography */}
        <h1 className="mt-3 sm:mt-4 font-luxury-brand text-base sm:text-2xl md:text-3xl text-[#3B2418] tracking-[0.14em] sm:tracking-[0.22em] uppercase font-bold leading-snug max-w-xs sm:max-w-xl mx-auto px-2">
          Lost in the <br className="sm:hidden" />Atelier Archive
        </h1>

        {/* Warm Storytelling Copy */}
        <p className="mt-2 text-xs sm:text-sm text-[#3B2418]/75 max-w-xs sm:max-w-lg mx-auto leading-relaxed font-normal">
          The artisanal piece, limited craft supply, or studio page you are seeking has wandered off our workbench or is temporarily resting in the archives.
        </p>

        {/* Atelier Concierge Quick Search */}
        <form 
          onSubmit={handleSearch}
          className="mt-4 sm:mt-5 w-full max-w-xs sm:max-w-md mx-auto relative flex items-center"
        >
          <div className="relative w-full flex items-center">
            <Search className="absolute left-3.5 sm:left-4 w-3.5 sm:w-4 h-3.5 sm:h-4 text-[#3B2418]/40 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search art supplies, DIY kits..."
              className="w-full pl-9 sm:pl-11 pr-20 sm:pr-24 py-2.5 sm:py-3 rounded-full bg-[#FAF5EE]/90 backdrop-blur-md border border-[#3B2418]/15 text-xs text-[#3B2418] placeholder-[#3B2418]/45 focus:outline-none focus:ring-2 focus:ring-[#8EC5FF] focus:border-transparent transition-all shadow-xs"
            />
            <button
              type="submit"
              className="absolute right-1 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-[#F2E8DA] hover:text-[#3B2418] text-[10px] sm:text-[11px] font-bold tracking-wider uppercase transition-all duration-200 cursor-pointer"
            >
              Search
            </button>
          </div>
        </form>

        {/* Primary Action Buttons */}
        <div className="mt-4 sm:mt-5 flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3 w-full sm:w-auto px-4">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 rounded-full bg-[#3B2418] text-[#F2E8DA] hover:bg-[#8EC5FF] hover:text-[#3B2418] font-bold text-xs uppercase tracking-[0.18em] transition-all duration-300 shadow-[0_6px_20px_rgba(59,36,24,0.18)] active:scale-98 group"
          >
            <HomeIcon className="w-3.5 h-3.5" />
            <span>Return to Atelier</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-200" />
          </Link>

          <Link
            href="/shop"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 rounded-full bg-[#FAF5EE]/85 hover:bg-[#FAF5EE] text-[#3B2418] font-bold text-xs uppercase tracking-[0.18em] transition-all duration-300 border border-[#3B2418]/18 shadow-xs active:scale-98"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#3B2418]/70" />
            <span>Explore Collection</span>
          </Link>
        </div>

        {/* Curated Atelier Department Cards */}
        <div className="mt-6 sm:mt-7 pt-4 sm:pt-5 border-t border-[#3B2418]/12 w-full max-w-2xl">
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="text-[9px] sm:text-[10px] font-mono uppercase tracking-[0.25em] text-[#3B2418]/60 font-semibold">
              CURATED DEPARTMENTS
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
            {curatedCollections.map((col) => {
              const Icon = col.icon;
              return (
                <Link
                  key={col.name}
                  href={col.href}
                  className="group relative p-2.5 sm:p-3 rounded-2xl bg-[#FAF5EE]/70 hover:bg-[#FAF5EE] border border-[#3B2418]/10 hover:border-[#8EC5FF] transition-all duration-300 shadow-2xs hover:shadow-md text-left flex flex-col justify-between"
                >
                  <div>
                    <div className="w-6 h-6 rounded-lg bg-white/90 border border-[#3B2418]/8 flex items-center justify-center mb-1.5 text-[#3B2418] group-hover:text-[#8EC5FF] transition-colors">
                      <Icon className="w-3 h-3" />
                    </div>
                    <h3 className="font-bold text-[11px] sm:text-xs text-[#3B2418] leading-tight group-hover:text-[#8EC5FF] transition-colors">
                      {col.name}
                    </h3>
                    <p className="hidden sm:block mt-0.5 text-[9px] text-[#3B2418]/60 leading-tight">
                      {col.desc}
                    </p>
                  </div>
                  <div className="mt-1.5 flex items-center text-[9px] font-mono text-[#3B2418]/40 group-hover:text-[#3B2418] tracking-wider uppercase font-semibold">
                    <span>Explore</span>
                    <ArrowRight className="w-2.5 h-2.5 ml-1 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

      </main>

      {/* Hallmark Atelier Footer */}
      <footer className="relative z-10 shrink-0 py-3 sm:py-4 text-center select-none text-[8.5px] sm:text-[10px] tracking-[0.14em] sm:tracking-[0.25em] font-mono text-[#3B2418]/45 border-t border-[#3B2418]/8 px-4">
        G COLLECTION &bull; JAIPUR &bull; PAN-INDIA
      </footer>
    </div>
  );
}
