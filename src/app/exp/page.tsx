"use client";

import React, { useState } from "react";
import ExpProductCardStudio from "@/components/ExpProductCardStudio";
import {
  ArrowUpRight,
  Bookmark,
  Heart,
  MessageCircle,
  Music2,
  Play,
  Share2,
  Sparkles,
  Volume2,
} from "lucide-react";

const IG_EMBED_URL = "https://www.instagram.com/reel/C32HI-Hpza_/embed/";

const PLAYER_MODELS = [
  "Classic Espresso Fade",
  "Top Pill + Clean Fade",
  "Minimalist White Frame",
  "Glassmorphic Dock",
  "Cinema Letterbox",
  "Sky Accent Glow",
  "Neo-Brutalist Border",
  "Polaroid Story Footer",
  "Creator Ring Header",
  "Segmented Story Bar",
  "Giant Lower Headline",
  "Top-Aligned Title",
  "Floating Play Pill",
  "Right Action Rail",
  "Audio Vinyl Badge",
  "Double Hairline Frame",
  "Warm Sand Matting",
  "Asymmetric Corner",
  "Squircle 42px Bezel",
  "Live Preview Tag",
  "Bottom Split Actions",
  "Shoppable Kit Tag",
  "Index Number Corner",
  "Frosted Top Bar",
  "Tactile Paper Card",
  "Offset Shadow Card",
  "Studio Ticket Frame",
  "Waveform Equalizer",
  "Full-Width Watch CTA",
  "Ice Blue Tint",
  "Dark Vignette Pro",
  "Thin Gold/Sand Trim",
  "Compact Pill Overlay",
  "Centered Outline Play",
  "Bottom-Left Play Dock",
  "Top-Right Mini Play",
  "Gradient Border Frame",
  "Floating Share Pill",
  "Editorial Masthead",
  "Two-Tone Split Footer",
  "Muted Audio Top Pill",
  "Bookmark Corner Badge",
  "Soft Drop-Shadow",
  "Bold Duotone Espresso",
  "Floating Mini Thumb",
  "Clean Borderless",
  "Phone Bezel Frame",
  "Pill Tag + Duration",
  "Studio Showcase Card",
  "Ultra-Minimal Player",
];

function ReelEmbedCore({
  isLive,
  onActivate,
  poster,
  children,
}: {
  isLive: boolean;
  onActivate: () => void;
  poster: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      onClick={!isLive ? onActivate : undefined}
      className="relative w-full h-full overflow-hidden bg-[#3B2418] cursor-pointer"
    >
      {isLive ? (
        <iframe
          src={IG_EMBED_URL}
          title="Instagram Reel Preview"
          className="absolute -top-[78px] -left-[24%] w-[152%] h-[calc(100%+175px)] border-0"
          allowFullScreen
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
        />
      ) : (
        <img
          src={poster}
          alt="Reel preview"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      )}
      {children}
    </div>
  );
}

function LikeButton({
  id,
  liked,
  onToggle,
}: {
  id: number;
  liked: boolean;
  onToggle: (e: React.MouseEvent) => void;
}) {
  // Choose a distinct like-button style & position based on model style family
  const variant = id % 10;

  if (variant === 1) {
    // Top-left frosted circle
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-label="Like reel"
        className={`absolute top-3 left-3 w-8 h-8 rounded-full backdrop-blur-md border flex items-center justify-center z-20 cursor-pointer transition-all active:scale-90 ${
          liked
            ? "bg-[#3B2418]/85 border-[#8EC5FF] text-[#8EC5FF]"
            : "bg-black/45 border-white/25 text-white hover:bg-black/70"
        }`}
      >
        <Heart className={`w-4 h-4 ${liked ? "fill-[#8EC5FF]" : ""}`} />
      </button>
    );
  }

  if (variant === 2) {
    // Bottom-right white pill with "Save / Liked"
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-label="Like reel"
        className={`absolute bottom-3 right-3 px-2.5 py-1 rounded-full border flex items-center gap-1 text-[9px] font-black uppercase z-20 cursor-pointer transition-all active:scale-90 ${
          liked
            ? "bg-[#8EC5FF] border-[#8EC5FF] text-[#3B2418]"
            : "bg-white/90 border-white text-[#3B2418] hover:bg-white"
        }`}
      >
        <Heart className={`w-3 h-3 ${liked ? "fill-[#3B2418]" : ""}`} />
        <span>{liked ? "Saved" : "Like"}</span>
      </button>
    );
  }

  if (variant === 3) {
    // Top-right frosted glass pill with count
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-label="Like reel"
        className={`absolute top-3 right-3 px-2.5 py-1 rounded-full backdrop-blur-md border flex items-center gap-1 text-[9px] font-extrabold z-20 cursor-pointer transition-all active:scale-90 ${
          liked
            ? "bg-[#8EC5FF] border-[#8EC5FF] text-[#3B2418]"
            : "bg-white/15 border-white/30 text-white hover:bg-white/25"
        }`}
      >
        <Heart className={`w-3 h-3 ${liked ? "fill-[#3B2418]" : ""}`} />
        <span>{liked ? "2.5K" : "2.4K"}</span>
      </button>
    );
  }

  if (variant === 4) {
    // Bottom-right circular espresso button
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-label="Like reel"
        className={`absolute bottom-3 right-3 w-8 h-8 rounded-full border flex items-center justify-center z-20 cursor-pointer transition-all active:scale-90 shadow ${
          liked
            ? "bg-[#8EC5FF] border-[#8EC5FF] text-[#3B2418]"
            : "bg-[#3B2418]/90 border-white/30 text-white hover:bg-[#3B2418]"
        }`}
      >
        <Heart className={`w-3.5 h-3.5 ${liked ? "fill-[#3B2418]" : ""}`} />
      </button>
    );
  }

  if (variant === 5) {
    // Top-left square rounded badge
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-label="Like reel"
        className={`absolute top-3 left-3 w-8 h-8 rounded-xl border flex items-center justify-center z-20 cursor-pointer transition-all active:scale-90 ${
          liked
            ? "bg-[#8EC5FF] border-[#3B2418] text-[#3B2418]"
            : "bg-white/85 border-[#3B2418]/20 text-[#3B2418]"
        }`}
      >
        <Heart className={`w-4 h-4 ${liked ? "fill-[#3B2418]" : ""}`} />
      </button>
    );
  }

  if (variant === 6) {
    // Top-right soft rose/sky heart circle
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-label="Like reel"
        className={`absolute top-3 right-3 w-8 h-8 rounded-full backdrop-blur-md border flex items-center justify-center z-20 cursor-pointer transition-all active:scale-90 ${
          liked
            ? "bg-rose-500 border-rose-400 text-white"
            : "bg-black/40 border-white/25 text-white hover:bg-black/65"
        }`}
      >
        <Heart className={`w-4 h-4 ${liked ? "fill-white" : ""}`} />
      </button>
    );
  }

  if (variant === 7) {
    // Neo-brutalist sticker heart at top-left
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-label="Like reel"
        className={`absolute top-3 left-3 px-2.5 py-1 rounded-full border-2 border-[#3B2418] shadow-[2px_2px_0_#3B2418] flex items-center gap-1 text-[9px] font-black uppercase z-20 cursor-pointer transition-all active:scale-90 ${
          liked ? "bg-[#8EC5FF] text-[#3B2418]" : "bg-[#FBF8F4] text-[#3B2418]"
        }`}
      >
        <Heart className={`w-3 h-3 ${liked ? "fill-[#3B2418]" : ""}`} />
        <span>{liked ? "Liked" : "Like"}</span>
      </button>
    );
  }

  if (variant === 8) {
    // Top-left outline circle
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-label="Like reel"
        className={`absolute top-3 left-3 w-8 h-8 rounded-full border-2 flex items-center justify-center z-20 cursor-pointer transition-all active:scale-90 ${
          liked
            ? "border-[#8EC5FF] bg-[#8EC5FF]/25 text-[#8EC5FF]"
            : "border-white/70 bg-black/20 text-white hover:bg-black/40"
        }`}
      >
        <Heart className={`w-4 h-4 ${liked ? "fill-[#8EC5FF]" : ""}`} />
      </button>
    );
  }

  if (variant === 9) {
    // Bottom-right vertical mini pill
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-label="Like reel"
        className={`absolute bottom-14 right-3 px-2 py-2 rounded-full backdrop-blur-md border flex flex-col items-center gap-0.5 text-[8px] font-black z-20 cursor-pointer transition-all active:scale-90 ${
          liked
            ? "bg-[#3B2418]/90 border-[#8EC5FF] text-[#8EC5FF]"
            : "bg-black/40 border-white/25 text-white"
        }`}
      >
        <Heart className={`w-3.5 h-3.5 ${liked ? "fill-[#8EC5FF]" : ""}`} />
        <span>{liked ? "SAVED" : "LIKE"}</span>
      </button>
    );
  }

  // variant === 0: Top-left cream pill
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label="Like reel"
      className={`absolute top-3 left-3 px-2.5 py-1 rounded-full border flex items-center gap-1 text-[9px] font-black uppercase z-20 cursor-pointer transition-all active:scale-90 ${
        liked
          ? "bg-[#3B2418] border-[#8EC5FF] text-[#8EC5FF]"
          : "bg-[#FBF8F4]/90 border-[#3B2418]/15 text-[#3B2418]"
      }`}
    >
      <Heart className={`w-3 h-3 ${liked ? "fill-[#8EC5FF]" : ""}`} />
      <span>{liked ? "Saved" : "Save"}</span>
    </button>
  );
}

function PlayerModelCard({
  id,
  name,
  isLive,
  liked,
  onActivate,
  onToggleLike,
}: {
  id: number;
  name: string;
  isLive: boolean;
  liked: boolean;
  onActivate: () => void;
  onToggleLike: (e: React.MouseEvent) => void;
}) {
  const poster =
    id % 2 === 0 ? "/hero/hero-bg-7.jpg" : "/hero/hero-bg-5.jpg";

  // Frame wrapper classes vary across the 50 models
  const wrapperClass =
    id === 7
      ? "rounded-[20px] border-2 border-[#3B2418] shadow-[5px_5px_0_#3B2418]"
      : id === 6
      ? "rounded-[30px] border-2 border-[#8EC5FF] shadow-[0_0_24px_rgba(142,197,255,0.35)]"
      : id === 16
      ? "rounded-[28px] border border-[#3B2418]/30 ring-4 ring-white shadow-md"
      : id === 18
      ? "rounded-tl-md rounded-tr-[34px] rounded-b-[34px] border-[4px] border-white shadow-lg"
      : id === 19
      ? "rounded-[42px] border-[4px] border-white shadow-lg"
      : id === 26
      ? "rounded-[26px] border-[3px] border-white shadow-[6px_6px_0_#F2E8DA]"
      : id === 27
      ? "rounded-[18px] border-2 border-dashed border-[#3B2418]/35 p-1.5 bg-[#FBF8F4]"
      : id === 46
      ? "rounded-[24px] shadow-xl"
      : id === 47
      ? "rounded-[38px] border-[7px] border-[#1A1A1A] shadow-2xl"
      : "rounded-[30px] border-[4px] border-white shadow-[0_14px_34px_rgba(59,36,24,0.14)]";

  // Models with an external footer below the 9:16 video
  if (id === 8 || id === 25 || id === 40 || id === 21) {
    return (
      <div
        className={`group w-full aspect-[9/16] overflow-hidden flex flex-col bg-white ${wrapperClass}`}
      >
        <div className="relative flex-1 overflow-hidden">
          <ReelEmbedCore isLive={isLive} onActivate={onActivate} poster={poster}>
            <LikeButton id={id} liked={liked} onToggle={onToggleLike} />
            {!isLive && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/15 pointer-events-none">
                <span className="w-11 h-11 rounded-full bg-white/90 text-[#3B2418] flex items-center justify-center shadow">
                  <Play className="w-4 h-4 fill-current translate-x-0.5" />
                </span>
              </div>
            )}
          </ReelEmbedCore>
        </div>

        {id === 21 || id === 40 ? (
          <div className="grid grid-cols-2 border-t border-[#3B2418]/10 text-[9px] font-extrabold uppercase">
            <button
              type="button"
              onClick={onToggleLike}
              className="py-2.5 bg-[#FBF8F4] hover:bg-white text-[#3B2418] flex items-center justify-center gap-1 cursor-pointer"
            >
              <Heart
                className={`w-3 h-3 ${
                  liked ? "fill-[#8EC5FF] text-[#3B2418]" : ""
                }`}
              />
              <span>{liked ? "Saved" : "Save"}</span>
            </button>
            <button
              type="button"
              onClick={onActivate}
              className="py-2.5 bg-[#3B2418] text-white flex items-center justify-center gap-1 cursor-pointer"
            >
              <Play className="w-3 h-3 fill-current" /> {isLive ? "Live" : "Play"}
            </button>
          </div>
        ) : (
          <div className="p-2.5 bg-[#FBF8F4] text-[#3B2418]">
            <div className="text-[9px] font-extrabold uppercase text-[#2B7EA8]">
              Gouache Reel
            </div>
            <p className="text-[11px] font-black leading-tight line-clamp-1">
              Layering matte gouache cleanly
            </p>
          </div>
        )}
      </div>
    );
  }

  // Cinema letterbox (#5)
  if (id === 5) {
    return (
      <div
        className={`group w-full aspect-[9/16] overflow-hidden flex flex-col bg-[#3B2418] ${wrapperClass}`}
      >
        <div className="px-3 py-2 flex items-center justify-between text-[9px] font-bold uppercase tracking-widest text-white/75">
          <span>MAKERS ARK REEL</span>
          <span>0:32</span>
        </div>
        <div className="relative flex-1 overflow-hidden">
          <ReelEmbedCore isLive={isLive} onActivate={onActivate} poster={poster}>
            <LikeButton id={id} liked={liked} onToggle={onToggleLike} />
            {!isLive && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="px-3.5 py-1.5 rounded-full bg-white text-[#3B2418] text-[10px] font-black uppercase flex items-center gap-1 shadow">
                  <Play className="w-3 h-3 fill-current" /> Play Reel
                </span>
              </div>
            )}
          </ReelEmbedCore>
        </div>
        <div className="p-3 text-white text-[11px] font-black uppercase leading-tight line-clamp-1">
          Layering Matte Gouache
        </div>
      </div>
    );
  }

  // Standard full-bleed 9:16 with 45+ distinct overlay variations
  return (
    <div
      className={`group relative w-full aspect-[9/16] overflow-hidden ${wrapperClass}`}
    >
      <ReelEmbedCore isLive={isLive} onActivate={onActivate} poster={poster}>
        <LikeButton id={id} liked={liked} onToggle={onToggleLike} />
        {/* Bottom solid-to-transparent mask hiding IG footer */}
        <div
          className="absolute inset-x-0 bottom-0 h-32 pointer-events-none"
          style={{
            background:
              id === 44
                ? "linear-gradient(to top, #1A100A 55%, transparent 100%)"
                : "linear-gradient(to top, #3B2418 52%, rgba(59, 36, 24, 0.85) 75%, transparent 100%)",
          }}
        />

        {/* Top overlays based on model ID */}
        {id === 9 && (
          <div className="absolute top-3 inset-x-3 flex items-center justify-between pointer-events-none">
            <div className="flex items-center gap-1.5">
              <span className="w-6 h-6 rounded-full bg-[#8EC5FF] text-[#3B2418] text-[9px] font-black flex items-center justify-center">
                M
              </span>
              <span className="text-[10px] font-bold text-white drop-shadow">
                @makersark.in
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-black/45 text-[9px] font-bold text-white">
              0:32
            </span>
          </div>
        )}

        {id === 10 && (
          <div className="absolute top-3 inset-x-3 grid grid-cols-3 gap-1 pointer-events-none">
            <div className="h-1 rounded-full bg-white" />
            <div className="h-1 rounded-full bg-white/75" />
            <div className="h-1 rounded-full bg-white/30" />
          </div>
        )}

        {(id === 2 || id === 20 || id === 48 || id === 49) && (
          <div className="absolute top-3 inset-x-3 flex items-center justify-between pointer-events-none">
            <span
              className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase ${
                id === 20
                  ? "bg-rose-500 text-white"
                  : id === 49
                  ? "bg-[#8EC5FF] text-[#3B2418]"
                  : "bg-black/45 backdrop-blur-md text-white"
              }`}
            >
              {id === 20 ? "Live Reel" : "Gouache"}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-black/45 text-[9px] font-bold text-white">
              0:32
            </span>
          </div>
        )}

        {id === 24 && (
          <div className="absolute top-3 inset-x-3 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 px-3 py-1.5 flex items-center justify-between text-white text-[9px] font-bold pointer-events-none">
            <span>GOUACHE REEL</span>
            <span>0:32</span>
          </div>
        )}

        {id === 28 && (
          <div className="absolute top-3 right-3 px-2 py-1 rounded-full bg-black/45 flex items-center gap-1 pointer-events-none">
            <span className="w-0.5 h-2 bg-[#8EC5FF] rounded-full" />
            <span className="w-0.5 h-3.5 bg-[#8EC5FF] rounded-full" />
            <span className="w-0.5 h-2.5 bg-[#8EC5FF] rounded-full" />
          </div>
        )}

        {id === 23 && (
          <div className="absolute top-3 left-3 text-xl font-black text-white/35 pointer-events-none">
            #23
          </div>
        )}

        {(id === 36 || id === 41 || id === 42) && (
          <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-[#3B2418] flex items-center justify-center shadow pointer-events-none">
            {id === 41 ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : id === 42 ? (
              <Bookmark className="w-3.5 h-3.5" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current translate-x-0.5" />
            )}
          </div>
        )}

        {/* Right action rail (#14, #38) */}
        {(id === 14 || id === 38) && (
          <div className="absolute right-2.5 bottom-24 flex flex-col items-center gap-2.5 text-white pointer-events-none">
            <Heart className="w-4 h-4" />
            <MessageCircle className="w-4 h-4" />
            <Share2 className="w-4 h-4" />
          </div>
        )}

        {/* Center play trigger when poster is showing */}
        {!isLive && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div
              className={`flex items-center justify-center transition-transform group-hover:scale-110 ${
                id === 13
                  ? "px-4 py-2 rounded-full bg-white/25 backdrop-blur-md border border-white/40 text-white gap-1.5 text-[10px] font-black uppercase"
                  : id === 34
                  ? "w-14 h-14 rounded-full border-2 border-white/85 text-white"
                  : id === 30
                  ? "w-12 h-12 rounded-full bg-[#8EC5FF] text-[#3B2418] shadow-lg"
                  : "w-12 h-12 rounded-full bg-white/20 backdrop-blur-md border border-white/40 text-white"
              }`}
            >
              <Play className="w-4 h-4 fill-current translate-x-0.5" />
              {id === 13 && <span>Watch</span>}
            </div>
          </div>
        )}

        {/* Bottom overlay variations */}
        {id === 4 ? (
          <div className="absolute inset-x-2.5 bottom-2.5 rounded-2xl bg-white/15 backdrop-blur-xl border border-white/25 p-2.5 text-white pointer-events-none">
            <div className="text-[9px] font-extrabold uppercase text-[#8EC5FF]">
              Gouache Reel
            </div>
            <p className="text-[11px] font-black leading-tight line-clamp-2">
              Layering matte gouache without muddy blends
            </p>
          </div>
        ) : id === 3 ? (
          <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-white/95 p-2.5 text-[#3B2418] pointer-events-none">
            <div className="text-[9px] font-extrabold uppercase text-[#2B7EA8]">
              @makersark.in
            </div>
            <p className="text-[11px] font-black leading-tight line-clamp-2">
              Layering matte gouache cleanly
            </p>
          </div>
        ) : id === 29 ? (
          <div className="absolute inset-x-3 bottom-3 text-white pointer-events-none">
            <p className="text-[11px] font-black uppercase leading-tight mb-2 line-clamp-1">
              Layering Matte Gouache
            </p>
            <div className="w-full py-1.5 px-3 rounded-full bg-[#8EC5FF] text-[#3B2418] flex items-center justify-between text-[9px] font-black uppercase">
              <span>Watch Reel</span>
              <ArrowUpRight className="w-3 h-3" />
            </div>
          </div>
        ) : (
          <div className="absolute inset-x-3.5 bottom-3.5 z-10 text-white text-left pointer-events-none">
            {id === 22 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FBF8F4] text-[#3B2418] text-[9px] font-extrabold mb-1.5">
                <Sparkles className="w-2.5 h-2.5 text-[#2B7EA8]" /> Gouache Kit
              </span>
            )}
            {id === 15 && (
              <div className="inline-flex items-center gap-1 text-[9px] text-white/80 mb-1">
                <Music2 className="w-3 h-3 text-[#8EC5FF]" /> Studio Morning
              </div>
            )}
            <div className="text-[9px] font-extrabold uppercase tracking-wider text-[#8EC5FF] mb-0.5">
              Gouache Reel &middot; @makersark.in
            </div>
            <p
              className={`font-black uppercase leading-tight line-clamp-2 ${
                id === 11 ? "text-sm" : "text-xs"
              }`}
            >
              Layering matte gouache without muddy blends
            </p>
          </div>
        )}
      </ReelEmbedCore>
    </div>
  );
}

export default function ExpFiftyReelModelsPage() {
  const [activeTab, setActiveTab] = useState<"cards" | "reels">("cards");
  const [liveIds, setLiveIds] = useState<number[]>([1]);
  const [likedIds, setLikedIds] = useState<number[]>([]);

  const toggleLive = (id: number) => {
    setLiveIds((prev) =>
      prev.includes(id) ? prev : [...prev, id]
    );
  };

  const toggleLike = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="min-h-screen w-full bg-[#FBF8F4] py-8 sm:py-12 px-3 sm:px-6 md:px-10 text-[#3B2418]">
      <div className="max-w-7xl mx-auto">
        {/* Top Experiment Switcher */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex items-center gap-1 p-1.5 rounded-full bg-[#F2E8DA] border border-[#3B2418]/10 shadow-sm">
            <button
              type="button"
              onClick={() => setActiveTab("cards")}
              className={`px-4 py-2 rounded-full text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === "cards"
                  ? "bg-[#3B2418] text-white shadow-sm"
                  : "text-[#3B2418]/75 hover:text-[#3B2418]"
              }`}
            >
              Product Card Studio (A–Z)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("reels")}
              className={`px-4 py-2 rounded-full text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === "reels"
                  ? "bg-[#3B2418] text-white shadow-sm"
                  : "text-[#3B2418]/75 hover:text-[#3B2418]"
              }`}
            >
              50 Reel Embed Models
            </button>
          </div>
        </div>

        {activeTab === "cards" ? (
          <div>
            <div className="mb-8 text-center">
              <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight mb-2">
                Product Card{" "}
                <span className="text-[#8EC5FF]">UI Kit Studio</span>
              </h1>
              <p className="text-xs sm:text-sm text-[#3B2418]/70 font-medium">
                Customize every detail A–Z: layout variants, theme colors,
                typography, radii, shadows, and interactive controls.
              </p>
            </div>
            <ExpProductCardStudio />
          </div>
        ) : (
          <>
            <div className="mb-8 text-center">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F2E8DA] border border-[#3B2418]/10 text-[11px] font-bold tracking-[0.22em] uppercase mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8EC5FF]" />
                <span>50 Reel Embed Models</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight mb-2">
                50 Instagram Reel{" "}
                <span className="text-[#8EC5FF]">Player Models</span>
              </h1>
              <p className="text-xs sm:text-sm text-[#3B2418]/70 font-medium">
                Model #01 is live-loaded. Click any other card (#02–#50) to load
                the live Instagram Reel inside that frame.
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {PLAYER_MODELS.map((name, index) => {
                const id = index + 1;
                return (
                  <div key={id} className="flex flex-col">
                    <div className="mb-1.5 px-1 flex items-center justify-between text-[10px] sm:text-xs font-extrabold uppercase tracking-wider text-[#3B2418]/75">
                      <span>#{String(id).padStart(2, "0")}</span>
                      <span className="truncate ml-2">{name}</span>
                    </div>
                    <PlayerModelCard
                      id={id}
                      name={name}
                      isLive={liveIds.includes(id)}
                      liked={likedIds.includes(id)}
                      onActivate={() => toggleLive(id)}
                      onToggleLike={(e) => toggleLike(e, id)}
                    />
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
