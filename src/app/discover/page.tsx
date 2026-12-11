"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, Search, Sparkles, X } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CURATED_IDEAS, REEL_PREVIEWS } from "@/lib/catalog";
import { WISHLIST_EVENT, getSavedIdeas, toggleSavedIdea } from "@/lib/wishlist";

export default function DiscoverPage() {
  const heroImage = CURATED_IDEAS[2]?.image ?? "/hero/hero-bg-5.jpg";

  const [searchQuery, setSearchQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string>("All");
  const [savedIdeaIds, setSavedIdeaIds] = useState<number[]>([]);

  useEffect(() => {
    const syncWishlist = () => {
      setSavedIdeaIds(getSavedIdeas());
    };
    syncWishlist();
    window.addEventListener(WISHLIST_EVENT, syncWishlist);
    return () => window.removeEventListener(WISHLIST_EVENT, syncWishlist);
  }, []);

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    CURATED_IDEAS.forEach((idea) => tags.add(idea.tag));
    return ["All", ...Array.from(tags)];
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredIdeas = useMemo(() => {
    return CURATED_IDEAS.filter((idea) => {
      const matchesTag = activeTag === "All" || idea.tag === activeTag;
      if (!matchesTag) return false;
      if (!normalizedQuery) return true;
      return (
        idea.title.toLowerCase().includes(normalizedQuery) ||
        idea.tag.toLowerCase().includes(normalizedQuery) ||
        (idea.description && idea.description.toLowerCase().includes(normalizedQuery))
      );
    });
  }, [activeTag, normalizedQuery]);

  const handleTogglePin = (e: React.MouseEvent, ideaId: number) => {
    e.preventDefault();
    e.stopPropagation();
    const updated = toggleSavedIdea(ideaId);
    setSavedIdeaIds(updated);
  };

  return (
    <div className="relative min-h-screen w-full bg-[#3B2418] text-[#FBF8F4] flex flex-col overflow-x-clip">
      {/* Ambient & Architectural Background Elements */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="absolute -top-36 -left-36 w-[520px] h-[520px] rounded-full blur-[130px]"
          style={{ background: "rgba(142, 197, 255, 0.14)" }}
        />
        <div
          className="absolute -bottom-40 -right-32 w-[560px] h-[560px] rounded-full blur-[140px]"
          style={{ background: "rgba(242, 232, 218, 0.10)" }}
        />
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(rgba(242, 232, 218, 0.11) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="max-w-7xl mx-auto h-full border-x border-white/[0.04]" />
        <div className="absolute top-28 right-[6%] w-72 h-72 rounded-full border border-[#8EC5FF]/[0.09]" />
        <div className="absolute top-36 right-[8%] w-56 h-56 rounded-full border border-dashed border-white/[0.07]" />
        <div className="absolute bottom-24 left-[4%] w-64 h-64 rounded-full border border-white/[0.05]" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />

        <main className="flex-1 w-full">
          {/* Section 1: Stacked Paper Deck + Taped Polaroid Pinboard Hero (Faded into #3B2418 Bg) */}
          <section className="relative w-full pt-28 sm:pt-32 pb-12 sm:pb-16 overflow-hidden">
            {/* Soft Faded Studio Backdrop */}
            <img
              src={heroImage}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover opacity-25"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(to bottom, #3B2418 0%, rgba(59, 36, 24, 0.72) 45%, #3B2418 100%)",
              }}
            />

            <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                {/* Left Column: Clean Editorial Copy */}
                <div className="lg:col-span-6 space-y-5">
                  <h1 className="text-4xl sm:text-5xl lg:text-[62px] font-black uppercase tracking-tight text-white leading-[0.98]">
                    Pinned on the Wall.
                  </h1>

                  <p className="text-sm sm:text-base text-white/80 font-light leading-relaxed max-w-lg">
                    Tactile moodboards, taped studio polaroids, and quiet process reels—curated for your creative table.
                  </p>
                </div>

                {/* Right Column: #08 Stacked Paper Deck + Taped Polaroid Pinboard */}
                <div className="lg:col-span-6 relative py-4">
                  {/* Stacked Paper Deck Backing (All Devices) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none block absolute inset-2 sm:inset-4 rounded-[24px] sm:rounded-[28px] bg-[#E8DCCA]/20 border border-white/10 -rotate-3"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none block absolute inset-2 sm:inset-4 rounded-[24px] sm:rounded-[28px] bg-[#8EC5FF]/15 border border-[#8EC5FF]/25 rotate-2"
                  />

                  {/* 2x2 Taped Polaroid Pinboard Grid */}
                  <div className="relative z-10 grid grid-cols-2 gap-4 sm:gap-5">
                    {CURATED_IDEAS.slice(0, 4).map((idea, idx) => (
                      <Link
                        key={idea.id}
                        href={`/discover/${idea.slug}`}
                        className={`group relative bg-white text-[#3B2418] p-2.5 sm:p-3 pb-4 rounded-md shadow-[0_18px_36px_-10px_rgba(0,0,0,0.45)] transition-all duration-300 hover:rotate-0 hover:-translate-y-1 hover:z-20 ${
                          idx % 2 === 0 ? "-rotate-2" : "rotate-2"
                        }`}
                      >
                        {/* Baby-Blue Washi Tape Accent */}
                        <div
                          aria-hidden="true"
                          className="w-14 sm:w-16 h-3.5 bg-[#8EC5FF]/75 absolute -top-2 left-1/2 -translate-x-1/2 rotate-1 shadow-sm"
                        />
                        <div className="aspect-square overflow-hidden bg-[#F2E8DA]">
                          <img
                            src={idea.image}
                            alt={idea.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                        <p className="mt-2.5 text-[11px] sm:text-xs font-extrabold text-center line-clamp-1">
                          {idea.title}
                        </p>
                        <p className="mt-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-center text-[#2B7EA8]">
                          {idea.tag}
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Section 2: Fresh Ideas & Moodboards (Stacked Paper Deck + Search & Tag Filters) */}
          <section id="moodboards" className="w-full py-14 sm:py-20 px-4 sm:px-6 lg:px-12">
            <div className="max-w-7xl mx-auto">
              {/* Section Header + Search */}
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
                <div>
                  <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white uppercase">
                    Fresh Ideas &amp;{" "}
                    <span className="underline decoration-[#8EC5FF] decoration-[3px] sm:decoration-4 underline-offset-[5px]">
                      Moodboards.
                    </span>
                  </h2>
                  <p className="mt-3 text-xs sm:text-sm text-white/70 max-w-xl">
                    Pin your favorite studio references to your wishlist or open any board for step-by-step craft guides.
                  </p>
                </div>

                <div className="w-full lg:w-80 relative">
                  <Search className="w-4 h-4 text-white/50 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search moodboards or tags..."
                    aria-label="Search moodboards"
                    className="w-full pl-11 pr-10 py-3 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-[#8EC5FF] focus:ring-2 focus:ring-[#8EC5FF]/30 transition-all"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/60 hover:text-white p-1"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Filter Chips */}
              <div className="flex items-center justify-between gap-4 mb-10">
                <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
                  {allTags.map((tag) => {
                    const isActive = activeTag === tag;
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setActiveTag(tag)}
                        className={`shrink-0 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all border ${
                          isActive
                            ? "bg-[#8EC5FF] text-[#3B2418] border-[#8EC5FF] shadow-sm"
                            : "bg-white/10 text-white/80 border-white/15 hover:bg-white/20 hover:text-white"
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
                <span className="hidden sm:inline-block shrink-0 text-xs font-bold uppercase tracking-widest text-[#8EC5FF]">
                  {filteredIdeas.length} {filteredIdeas.length === 1 ? "Board" : "Boards"}
                </span>
              </div>

              {/* Stacked Paper Deck Grid */}
              {filteredIdeas.length === 0 ? (
                <div className="rounded-3xl border border-white/15 bg-white/5 backdrop-blur-md p-10 text-center">
                  <Sparkles className="w-6 h-6 text-[#8EC5FF] mx-auto mb-3" />
                  <p className="text-sm font-semibold text-white">
                    No moodboards match your current filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTag("All");
                      setSearchQuery("");
                    }}
                    className="mt-4 px-5 py-2 rounded-full bg-[#8EC5FF] text-[#3B2418] text-xs font-extrabold uppercase tracking-wider hover:bg-white transition-colors"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                  {filteredIdeas.map((idea) => {
                    const isPinned = savedIdeaIds.includes(idea.id);
                    return (
                      <div key={idea.id} className="group relative pt-2 pb-2">
                        {/* Stacked Paper Deck back layers */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-2 top-0 bottom-3 rounded-[26px] bg-[#E8DCCA]/85 border border-white/20 -rotate-2 transition-transform duration-300 group-hover:-rotate-3"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-1 top-1 bottom-2 rounded-[26px] bg-[#8EC5FF]/60 border border-[#8EC5FF]/70 rotate-1 transition-transform duration-300 group-hover:rotate-2"
                        />

                        {/* Foreground Deck Card */}
                        <Link
                          href={`/discover/${idea.slug}`}
                          className="relative flex flex-col bg-[#FBF8F4] text-[#3B2418] rounded-[24px] border border-white/20 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.45)] overflow-hidden transition-transform duration-300 group-hover:-translate-y-1"
                        >
                          <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F2E8DA]">
                            <img
                              src={idea.image}
                              alt={idea.title}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute top-3 left-3">
                              <span className="inline-block px-3 py-1 rounded-full bg-[#FBF8F4]/95 backdrop-blur-sm text-[10px] font-extrabold uppercase tracking-wider text-[#3B2418] border border-[#3B2418]/10 shadow-sm">
                                {idea.tag}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => handleTogglePin(e, idea.id)}
                              aria-pressed={isPinned}
                              className={`absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all shadow-sm border ${
                                isPinned
                                  ? "bg-[#3B2418] text-white border-[#3B2418]"
                                  : "bg-[#8EC5FF] text-[#3B2418] border-[#8EC5FF] hover:bg-[#3B2418] hover:text-white hover:border-[#3B2418]"
                              }`}
                            >
                              <Bookmark
                                className={`w-3.5 h-3.5 ${isPinned ? "fill-current" : ""}`}
                              />
                              {isPinned ? "Pinned" : "Pin It"}
                            </button>
                          </div>

                          <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between bg-[#FBF8F4]">
                            <div>
                              <h3 className="text-base sm:text-lg font-extrabold text-[#3B2418] leading-snug line-clamp-2 group-hover:text-[#2B7EA8] transition-colors">
                                {idea.title}
                              </h3>
                              {idea.description && (
                                <p className="mt-1.5 text-xs text-[#3B2418]/70 line-clamp-2 leading-relaxed">
                                  {idea.description}
                                </p>
                              )}
                            </div>
                            <div className="mt-4 pt-3 border-t border-[#3B2418]/10 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#2B7EA8]">
                              <span>View Studio Guide</span>
                              <span aria-hidden="true">→</span>
                            </div>
                          </div>
                        </Link>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </div>
  );
}
