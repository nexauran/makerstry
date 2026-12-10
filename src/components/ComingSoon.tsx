"use client";

import React, { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { Sparkles, ArrowRight, Compass, Bell, CheckCircle2 } from "lucide-react";

interface ComingSoonProps {
  pageName: string;
  badge?: string;
  description?: string;
}

export default function ComingSoon({
  pageName,
  badge = "ATELIER IN PROGRESS",
  description = "We are handcrafting this space with thoughtful curations, fine stationery, and creative art essentials.",
}: ComingSoonProps) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleNotify = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#F2E8DA] text-[#3B2418] flex flex-col justify-between selection:bg-[#8EC5FF] selection:text-[#3B2418] overflow-hidden relative">
      <Navbar />

      {/* Ambient Radial Glow Gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] sm:w-[550px] h-[350px] sm:h-[550px] rounded-full bg-gradient-to-tr from-[#8EC5FF]/20 via-[#F2E8DA]/0 to-[#C88A4B]/15 blur-3xl pointer-events-none -z-10" />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 pt-24 sm:pt-28 pb-28 text-center max-w-xl mx-auto w-full z-10">
        
        {/* Animated Visual Centerpiece */}
        <div className="relative mb-6 sm:mb-8 flex items-center justify-center py-4 sm:py-6">
          {/* Outer Pulsing Expanding Rings */}
          <div className="absolute w-48 sm:w-60 h-48 sm:h-60 rounded-full border border-[#8EC5FF]/30 animate-ping opacity-30 pointer-events-none" />
          <div className="absolute w-40 sm:w-52 h-40 sm:h-52 rounded-full border-2 border-dashed border-[#3B2418]/15 animate-[spin_20s_linear_infinite] pointer-events-none" />

          {/* Floating Enlarged Brand Logo & Sparkle Badge */}
          <div className="relative flex items-center justify-center group z-10">
            <img
              src="/exp-assets/makers_ark_clean_no_background.png"
              alt="MAKERS ARK"
              className="h-20 sm:h-24 w-auto max-w-[220px] sm:max-w-[280px] object-contain filter drop-shadow-[0_10px_25px_rgba(59,36,24,0.14)] transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute -top-2.5 -right-3.5 sm:-top-3 sm:-right-4 w-6 sm:w-7 h-6 sm:h-7 rounded-full bg-[#8EC5FF] text-[#3B2418] flex items-center justify-center shadow-sm animate-bounce">
              <Sparkles className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
            </div>
          </div>
        </div>

        {/* Status Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 border border-white/80 shadow-2xs mb-3.5">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#8EC5FF] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#8EC5FF]" />
          </span>
          <span className="text-[10px] sm:text-xs font-mono font-bold tracking-[0.2em] uppercase text-[#3B2418]/80">
            {badge}
          </span>
        </div>

        {/* Page Title & Main Headline */}
        <h1 className="text-sm sm:text-base font-mono font-bold tracking-[0.28em] uppercase text-[#3B2418]/60 mb-1">
          {pageName}
        </h1>
        <h2 className="font-druk-wide text-2xl sm:text-3xl md:text-4xl text-[#3B2418] tracking-tight leading-none uppercase mb-3">
          COMING SOON
        </h2>

        {/* Narrative Description */}
        <p className="text-xs sm:text-sm text-[#3B2418]/75 leading-relaxed max-w-md mx-auto mb-6 sm:mb-8 font-medium">
          {description}
        </p>

        {/* Interactive "Notify Me" Form */}
        <div className="w-full max-w-sm mb-6">
          {subscribed ? (
            <div className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-white/90 border border-[#8EC5FF] text-[#3B2418] shadow-2xs animate-in fade-in duration-300">
              <CheckCircle2 className="w-4 h-4 text-[#8EC5FF]" />
              <span className="text-xs font-bold uppercase tracking-wider">
                You&apos;re on the VIP launch list!
              </span>
            </div>
          ) : (
            <form onSubmit={handleNotify} className="flex items-center gap-1.5 p-1 rounded-full bg-white/90 border border-[#3B2418]/15 shadow-sm focus-within:border-[#3B2418] transition-colors">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email for early access..."
                required
                className="flex-1 bg-transparent px-3.5 py-2 text-xs font-medium text-[#3B2418] placeholder-[#3B2418]/45 focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-full bg-[#8EC5FF] hover:bg-[#3B2418] text-[#3B2418] hover:text-[#FAF5EE] text-xs font-bold uppercase tracking-wider transition-colors duration-200 flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>Notify</span>
              </button>
            </form>
          )}
        </div>

        {/* Action Button: Return to Home */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white/70 hover:bg-[#3B2418] text-[#3B2418] hover:text-[#FAF5EE] border border-[#3B2418]/15 hover:border-[#3B2418] text-xs font-extrabold uppercase tracking-[0.16em] transition-all duration-200 shadow-2xs active:scale-95 group cursor-pointer"
        >
          <span>EXPLORE FRONT PAGE</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#8EC5FF] group-hover:translate-x-1 transition-transform" />
        </Link>
      </main>

      {/* Free Pan-India Delivery Hallmark Footer Ribbon */}
      <footer className="w-full pb-6 text-center text-[10px] text-[#3B2418]/50 font-medium flex items-center justify-center gap-2 select-none pointer-events-none">
        <span className="text-[#8EC5FF]">&bull;</span>
        <span>The G Collection Jaipur Atelier &bull; Discover More. Create More.</span>
        <span className="text-[#8EC5FF]">&bull;</span>
      </footer>
    </div>
  );
}
