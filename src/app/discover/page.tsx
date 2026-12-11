"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, Play, Search, Sparkles, X } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CURATED_IDEAS, REEL_PREVIEWS } from "@/lib/catalog";
import { getIdeas, getReels } from "@/sanity/lib/queries";
import { WISHLIST_EVENT, getSavedIdeas, toggleSavedIdea } from "@/lib/wishlist";

function getInstagramEmbedUrl(url?: string): string | null {
  if (!url) return null;
  const match = url.match(/instagram\.com\/(?:reel|p)\/([^/?#]+)/i);
  if (!match) return null;
  return `https://www.instagram.com/p/${match[1]}/embed/`;
}

export default function DiscoverPage() {
  const [ideas, setIdeas] = useState(CURATED_IDEAS);
  const [reels, setReels] = useState(REEL_PREVIEWS);
  const heroImage = ideas[2]?.image ?? "/hero/hero-bg-5.jpg";

  const [searchQuery, setSearchQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string>("All");
  const [savedIdeaIds, setSavedIdeaIds] = useState<number[]>([]);

  useEffect(() => {
    void getIdeas().then(setIdeas);
    void getReels().then(setReels);
  }, []);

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
    ideas.forEach((idea) => tags.add(idea.tag));
    return ["All", ...Array.from(tags)];
  }, [ideas]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredIdeas = useMemo(() => {
    return ideas.filter((idea) => {
      const matchesTag = activeTag === "All" || idea.tag === activeTag;
      if (!matchesTag) return false;
      if (!normalizedQuery) return true;
      return (
        idea.title.toLowerCase().includes(normalizedQuery) ||
        idea.tag.toLowerCase().includes(normalizedQuery) ||
        (idea.description && idea.description.toLowerCase().includes(normalizedQuery))
      );
    });
  }, [ideas, activeTag, normalizedQuery]);

  const filteredReels = useMemo(() => {
    return reels.filter((reel) => {
      const matchesTag = activeTag === "All" || reel.tag === activeTag;
      if (!matchesTag) return false;
      if (!normalizedQuery) return true;
      return (
        reel.title.toLowerCase().includes(normalizedQuery) ||
        reel.tag.toLowerCase().includes(normalizedQuery) ||
        reel.handle.toLowerCase().includes(normalizedQuery) ||
        reel.description.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [reels, activeTag, normalizedQuery]);

  const handleTogglePin = (e: React.MouseEvent, ideaId: number) => {
    e.preventDefault();
    e.stopPropagation();
    const updated = toggleSavedIdea(ideaId);
    setSavedIdeaIds(updated);
  };

  return (
    <div className="relative min-h-screen w-full bg-[#3B2418] text-[#FBF8F4] flex flex-col overflow-x-clip">
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />

        <main className="flex-1 w-full">
          {/* Section 1: Stacked Paper Deck + Taped Polaroid Pinboard Hero (Faded into #3B2418 Bg) */}
          <section className="relative w-full pt-24 sm:pt-32 pb-10 sm:pb-16 overflow-hidden">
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
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-center">
                {/* Left Column: Clean Editorial Copy */}
                <div className="lg:col-span-6 space-y-3.5 sm:space-y-5">
                  <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-white/75">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#8EC5FF]" />
                    <span>MakersArk Studio Discover</span>
                  </div>

                  <h1 className="text-[36px] sm:text-5xl lg:text-[62px] font-black uppercase tracking-tight text-white leading-[0.98]">
                    On the Studio Table.
                  </h1>

                  <p className="text-[13px] sm:text-base text-white/80 font-light leading-relaxed max-w-lg">
                    Tactile moodboards, taped studio polaroids, and quiet process reels—curated for your creative table.
                  </p>
                </div>

                {/* Right Column: #08 Stacked Paper Deck + Taped Polaroid Pinboard */}
                <div className="lg:col-span-6 relative py-3 px-2 sm:px-0 sm:py-4">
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
                  <div className="relative z-10 grid grid-cols-2 gap-3.5 sm:gap-5">
                    {CURATED_IDEAS.slice(0, 4).map((idea, idx) => (
                      <Link
                        key={idea.id}
                        href={`/discover/${idea.slug}`}
                        className={`group relative bg-white text-[#3B2418] p-2 sm:p-3 pb-3.5 sm:pb-4 rounded-md shadow-[0_18px_36px_-10px_rgba(0,0,0,0.45)] transition-all duration-300 hover:rotate-0 hover:-translate-y-1 hover:z-20 ${
                          idx % 2 === 0 ? "-rotate-2" : "rotate-2"
                        }`}
                      >
                        {/* Baby-Blue Washi Tape Accent */}
                        <div
                          aria-hidden="true"
                          className="w-12 sm:w-16 h-3 sm:h-3.5 bg-[#8EC5FF]/75 absolute -top-1.5 sm:-top-2 left-1/2 -translate-x-1/2 rotate-1 shadow-sm"
                        />
                        <div className="aspect-square overflow-hidden bg-[#F2E8DA]">
                          <img
                            src={idea.image}
                            alt={idea.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                        <p className="mt-2 sm:mt-2.5 text-[11px] sm:text-xs font-extrabold text-center line-clamp-1">
                          {idea.title}
                        </p>
                        <p className="mt-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-center text-[#2B7EA8] truncate">
                          {idea.tag}
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Below-Hero Sections with #08 Paper Grain + Repeated MAKERSARK Watermark Bg */}
          <div className="relative w-full overflow-hidden">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
              {/* #08 Tactile Paper Grain & Speckles */}
              <div
                className="absolute inset-0 opacity-80"
                style={{
                  backgroundImage:
                    "radial-gradient(rgba(255,255,255,0.09) 1px, transparent 0), radial-gradient(rgba(142,197,255,0.08) 1px, transparent 0)",
                  backgroundSize: "16px 16px, 23px 23px",
                  backgroundPosition: "0 0, 8px 11px",
                }}
              />
              {/* #06 Repeated Giant Ghost Watermark Typography */}
              <div className="absolute inset-0 flex flex-col justify-between py-6 overflow-hidden select-none">
                {[0, 1, 2, 3, 4, 5].map((row) => (
                  <div
                    key={row}
                    className={`flex items-center gap-10 whitespace-nowrap ${
                      row % 2 === 1 ? "-translate-x-24" : "-translate-x-6"
                    }`}
                  >
                    {[0, 1, 2, 3].map((col) => (
                      <span
                        key={col}
                        className="text-[76px] sm:text-[120px] font-black uppercase tracking-tighter text-white/[0.038] leading-none"
                      >
                        MAKERSARK
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>

          {/* Section 2: Fresh Ideas & Moodboards (Stacked Paper Deck + Search & Tag Filters) */}
          <section id="moodboards" className="relative z-10 w-full py-10 sm:py-20 px-4 sm:px-6 lg:px-12">
            <div className="max-w-7xl mx-auto">
              {/* Section Header + Search */}
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 mb-6 sm:mb-8">
                <div>
                  <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white uppercase">
                    Fresh Ideas &amp;{" "}
                    <span className="underline decoration-[#8EC5FF] decoration-[3px] sm:decoration-4 underline-offset-[5px]">
                      Moodboards.
                    </span>
                  </h2>
                  <p className="mt-2.5 sm:mt-3 text-xs sm:text-sm text-white/70 max-w-xl">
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
                    className="w-full pl-11 pr-10 py-2.5 sm:py-3 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-[#8EC5FF] focus:ring-2 focus:ring-[#8EC5FF]/30 transition-all"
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

              {/* Filter Chips (Edge-to-Edge Scroll on Mobile) */}
              <div className="flex items-center justify-between gap-4 mb-7 sm:mb-10">
                <div className="flex items-center gap-2 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 pb-2 no-scrollbar">
                  {allTags.map((tag) => {
                    const isActive = activeTag === tag;
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setActiveTag(tag)}
                        className={`shrink-0 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-all border ${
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

              {/* Pinterest Masonry Grid (Using Exact Homepage Stacked Paper Deck Card) */}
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
                <div className="columns-2 md:columns-3 lg:columns-4 gap-3.5 sm:gap-6 lg:gap-7 space-y-4 sm:space-y-6 lg:space-y-7">
                  {filteredIdeas.map((idea, idx) => {
                    const isPinned = savedIdeaIds.includes(idea.id);
                    const aspectClass =
                      idx % 4 === 0
                        ? "aspect-[4/5]"
                        : idx % 4 === 1
                          ? "aspect-square"
                          : idx % 4 === 2
                            ? "aspect-[3/4]"
                            : "aspect-[4/6]";

                    return (
                      <div key={idea.id} className="break-inside-avoid pt-1 pb-1.5 px-1">
                        <Link
                          href={`/discover/${idea.slug}`}
                          className="group relative block w-full"
                        >
                          <div
                            className={`absolute inset-0 rounded-[16px] sm:rounded-[18px] transition-transform duration-300 ${
                              isPinned
                                ? "bg-[#8EC5FF] rotate-4 group-hover:rotate-6"
                                : "bg-[#8EC5FF]/55 rotate-3 group-hover:rotate-6"
                            }`}
                          />
                          <div className="absolute inset-0 rounded-[16px] sm:rounded-[18px] bg-[#F2E8DA]/25 -rotate-2 group-hover:-rotate-4 transition-transform duration-300" />
                          <div className="relative bg-white rounded-[16px] sm:rounded-[18px] p-2 sm:p-2.5 shadow-[0_14px_30px_rgba(0,0,0,0.28)]">
                            <div
                              className={`relative ${aspectClass} rounded-[11px] sm:rounded-[12px] overflow-hidden mb-2 sm:mb-2.5 bg-[#F7F3ED]`}
                            >
                              <img
                                src={idea.image}
                                alt={idea.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                              <button
                                type="button"
                                onClick={(e) => handleTogglePin(e, idea.id)}
                                aria-label={isPinned ? "Unpin idea" : "Pin idea"}
                                className={`absolute top-1.5 right-1.5 sm:top-2 sm:right-2 inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-full text-[8px] sm:text-[9px] font-extrabold uppercase tracking-wider shadow-sm transition-all cursor-pointer z-10 ${
                                  isPinned
                                    ? "bg-[#8EC5FF] text-[#3B2418]"
                                    : "bg-[#3B2418]/85 hover:bg-[#8EC5FF] text-white hover:text-[#3B2418]"
                                }`}
                              >
                                <Bookmark
                                  className={`w-2.5 h-2.5 ${
                                    isPinned ? "fill-[#3B2418]" : ""
                                  }`}
                                />
                                <span>{isPinned ? "Pinned" : "Pin It"}</span>
                              </button>
                            </div>
                            <p className="text-[8px] sm:text-[9px] font-extrabold uppercase tracking-wider text-[#2B7EA8] truncate">
                              {idea.tag}
                            </p>
                            <h3 className="text-[11px] sm:text-sm font-black text-[#3B2418] truncate mt-0.5">
                              {idea.title}
                            </h3>
                          </div>
                        </Link>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* Section 3: Maker Spotlight Reels (Swipe Carousel on Mobile, 4-Up Grid on Desktop) */}
          <section id="reels" className="relative z-10 w-full py-12 sm:py-16 px-4 sm:px-6 lg:px-12 border-t border-white/10">
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-6 sm:mb-10">
                <div>
                  <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white uppercase">
                    Maker{" "}
                    <span className="underline decoration-[#8EC5FF] decoration-[3px] sm:decoration-4 underline-offset-[5px]">
                      Spotlight.
                    </span>
                  </h2>
                  <p className="mt-2.5 sm:mt-3 text-xs sm:text-sm text-white/70 max-w-xl">
                    Short-form studio reels, material tests, and behind-the-scenes craft moments.
                  </p>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-3">
                  <span className="sm:hidden text-[11px] font-bold uppercase tracking-wider text-white/55">
                    Swipe reels →
                  </span>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#8EC5FF]">
                    {filteredReels.length} {filteredReels.length === 1 ? "Reel" : "Reels"}
                  </span>
                </div>
              </div>

              {filteredReels.length === 0 ? (
                <div className="rounded-3xl border border-white/15 bg-white/5 backdrop-blur-md p-10 text-center">
                  <p className="text-sm font-semibold text-white">
                    No spotlight reels match your current filter.
                  </p>
                </div>
              ) : (
                <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 overflow-x-auto sm:overflow-visible snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0 pb-2 sm:pb-0 no-scrollbar">
                  {filteredReels.map((reel) => {
                    const embedUrl = getInstagramEmbedUrl(reel.instagramUrl);
                    return (
                      <div
                        key={reel.id}
                        className="group relative w-[72vw] max-w-[280px] sm:w-auto sm:max-w-none shrink-0 snap-center rounded-[24px] sm:rounded-[26px] overflow-hidden bg-[#3B2418] shadow-[0_18px_40px_-14px_rgba(0,0,0,0.55)] border border-white/15 aspect-[9/16] flex flex-col justify-end"
                      >
                        <div className="absolute inset-0 overflow-hidden bg-[#3B2418]">
                          {embedUrl ? (
                            <iframe
                              src={embedUrl}
                              title={reel.title}
                              loading="lazy"
                              className="absolute -top-[78px] -left-[24%] w-[152%] h-[calc(100%+175px)] border-0 pointer-events-none"
                            />
                          ) : (
                            <img
                              src={reel.image}
                              alt={reel.title}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          )}
                        </div>

                        <div className="absolute top-3.5 left-3.5 right-3.5 z-10 flex items-center justify-between gap-2 pointer-events-none">
                          <span className="px-2.5 py-1 rounded-full bg-[#3B2418]/85 backdrop-blur-sm text-[10px] font-bold uppercase tracking-wider text-white border border-white/15">
                            {reel.tag}
                          </span>
                          <span className="px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-sm text-[10px] font-bold text-white">
                            {reel.duration}
                          </span>
                        </div>

                        <div
                          className="relative z-10 p-4 pt-20 flex flex-col gap-3"
                          style={{
                            background:
                              "linear-gradient(to top, #3B2418 0%, #3B2418 48%, rgba(59, 36, 24, 0.88) 74%, transparent 100%)",
                          }}
                        >
                          <div>
                            <p className="text-[11px] font-bold text-[#8EC5FF] tracking-wide">
                              {reel.handle}
                            </p>
                            <h3 className="mt-1 text-base font-extrabold text-white leading-snug line-clamp-2">
                              {reel.title}
                            </h3>
                          </div>

                          <Link
                            href={`/discover/${reel.slug}`}
                            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#8EC5FF] hover:bg-[#3B2418] text-[#3B2418] hover:text-[#FFFFFF] border border-[#8EC5FF] hover:border-white/30 text-xs font-extrabold uppercase tracking-wider transition-all shadow-sm"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            Watch
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}
