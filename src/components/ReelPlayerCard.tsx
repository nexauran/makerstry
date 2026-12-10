"use client";

import React, { useEffect, useRef, useState } from "react";
import { Heart, Pause, Play, Volume2, VolumeX } from "lucide-react";
import type { ReelItem } from "@/lib/catalog";
import {
  WISHLIST_EVENT,
  getLikedReels,
  toggleLikedReel,
} from "@/lib/wishlist";

function getInstagramEmbedUrl(url?: string): string | null {
  if (!url) return null;
  const match = url.match(/instagram\.com\/(?:reel|p)\/([^/?#]+)/i);
  if (!match?.[1]) return null;
  return `https://www.instagram.com/reel/${match[1]}/embed/`;
}

export default function ReelPlayerCard({ reel }: { reel: ReelItem }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [videoError, setVideoError] = useState(false);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    const syncLiked = () => {
      setLiked(getLikedReels().includes(reel.slug));
    };
    syncLiked();
    window.addEventListener(WISHLIST_EVENT, syncLiked);
    return () => window.removeEventListener(WISHLIST_EVENT, syncLiked);
  }, [reel.slug]);

  const handleToggleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = toggleLikedReel(reel.slug);
    setLiked(updated.includes(reel.slug));
  };

  const hasVideo = Boolean(reel.videoUrl) && !videoError;
  const embedUrl = getInstagramEmbedUrl(reel.instagramUrl);

  const togglePlay = () => {
    if (!hasVideo || !videoRef.current) {
      setPlaying((p) => !p);
      return;
    }

    if (videoRef.current.paused) {
      videoRef.current
        .play()
        .then(() => setPlaying(true))
        .catch(() => {
          setPlaying(false);
          setVideoError(true);
        });
    } else {
      videoRef.current.pause();
      setPlaying(false);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  };

  if (!hasVideo && embedUrl) {
    return (
      <div className="relative w-full max-w-[360px] mx-auto aspect-[9/16] overflow-hidden rounded-[30px] sm:rounded-[36px] bg-[#3B2418] border-[4px] border-white shadow-[0_18px_42px_rgba(59,36,24,0.16)]">
        {/* Crop out Instagram's white header, black sidebars, and bottom chrome */}
        <iframe
          src={embedUrl}
          title={reel.title}
          className="absolute -top-[78px] -left-[24%] w-[152%] h-[calc(100%+175px)] border-0"
          allowFullScreen
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
        />

        {/* #24 Frosted Top Bar */}
        <div className="absolute top-3 inset-x-3 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 px-3 py-1.5 flex items-center justify-between text-white text-[10px] font-extrabold uppercase tracking-wider pointer-events-none z-10">
          <span>{reel.tag}</span>
          <span>{reel.duration}</span>
        </div>

        {/* #24 Bottom-Right Espresso Like Button */}
        <button
          type="button"
          onClick={handleToggleLike}
          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute bottom-3.5 right-3.5 w-9 h-9 rounded-full border flex items-center justify-center z-20 cursor-pointer transition-all active:scale-90 shadow ${
            liked
              ? "bg-[#8EC5FF] border-[#8EC5FF] text-[#3B2418]"
              : "bg-[#3B2418]/90 border-white/30 text-white hover:bg-[#3B2418]"
          }`}
        >
          <Heart className={`w-4 h-4 ${liked ? "fill-[#3B2418]" : ""}`} />
        </button>

        {/* Solid-bottom gradient mask to cleanly hide Instagram's footer */}
        <div
          className="absolute inset-x-0 bottom-0 h-32 pointer-events-none"
          style={{
            background:
              "linear-gradient(to top, #3B2418 52%, rgba(59, 36, 24, 0.85) 75%, transparent 100%)",
          }}
        />
        <div className="absolute inset-x-4 bottom-4 pr-12 z-10 text-white text-left pointer-events-none">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#8EC5FF] mb-0.5">
            {reel.tag} &middot; {reel.handle}
          </div>
          <h2 className="text-sm font-black uppercase leading-tight line-clamp-2">
            {reel.title}
          </h2>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-[360px] mx-auto aspect-[9/16] overflow-hidden rounded-[30px] sm:rounded-[36px] bg-[#3B2418] border-[4px] border-white shadow-[0_18px_42px_rgba(59,36,24,0.16)]">
      {hasVideo ? (
        <video
          ref={videoRef}
          src={reel.videoUrl}
          poster={reel.image}
          playsInline
          loop
          muted={muted}
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => setVideoError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <img
          src={reel.image}
          alt={reel.title}
          className={`w-full h-full object-cover transition-transform duration-700 ${
            playing ? "scale-105" : "scale-100 opacity-90"
          }`}
        />
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-[#3B2418] via-black/15 to-[#3B2418]/40 pointer-events-none" />

      {/* Top Bar */}
      <div className="absolute top-4 inset-x-4 flex items-center justify-between gap-2 z-20">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/45 backdrop-blur-md text-[10px] font-extrabold uppercase tracking-wider text-white">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              playing ? "bg-emerald-400 animate-pulse" : "bg-[#8EC5FF]"
            }`}
          />
          <span>{playing ? "Playing" : "Reels"}</span>
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggleLike}
            aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
            className={`w-7 h-7 rounded-full backdrop-blur-md border flex items-center justify-center cursor-pointer transition-all active:scale-90 ${
              liked
                ? "bg-[#3B2418]/85 border-[#8EC5FF] text-[#8EC5FF]"
                : "bg-black/45 border-white/25 text-white hover:bg-black/70"
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${liked ? "fill-[#8EC5FF]" : ""}`} />
          </button>

          {hasVideo && (
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "Unmute video" : "Mute video"}
              className="w-7 h-7 rounded-full bg-black/45 backdrop-blur-md flex items-center justify-center text-white hover:bg-black/70 transition-colors cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
            </button>
          )}
          <span className="px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md text-[10px] font-bold text-white">
            {reel.duration}
          </span>
        </div>
      </div>

      {/* Center Play / Pause Button */}
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? "Pause reel" : "Play reel"}
        className="absolute inset-0 flex items-center justify-center z-10 cursor-pointer group"
      >
        <span
          className={`w-16 h-16 rounded-full bg-white/20 backdrop-blur-md border border-white/45 flex items-center justify-center text-white shadow-xl group-hover:scale-110 group-hover:bg-[#8EC5FF] group-hover:text-[#3B2418] group-hover:border-[#8EC5FF] transition-all duration-300 ${
            playing && hasVideo ? "opacity-0 group-hover:opacity-100" : ""
          }`}
        >
          {playing ? (
            <Pause className="w-6 h-6 fill-current" />
          ) : (
            <Play className="w-6 h-6 fill-current translate-x-0.5" />
          )}
        </span>
      </button>

      {/* Bottom Info */}
      <div className="absolute inset-x-4 bottom-4 z-20 text-white text-left">
        <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#8EC5FF] mb-1">
          {reel.tag} &middot; {reel.handle}
        </div>
        <h2 className="text-base font-black uppercase leading-tight line-clamp-2">
          {reel.title}
        </h2>
      </div>
    </div>
  );
}
