"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Compass, PackageCheck, Sparkles, X } from "lucide-react";

const STORAGE_KEY = "makersark_onboarding_done";

const STEPS = [
  {
    icon: Sparkles,
    eyebrow: "Welcome to MakersArk",
    title: "Your Creative Ecosystem.",
    body: "Explore handcrafted teak frames, gouache kits, wax seals, and studio supplies curated from our Kannur workshop.",
  },
  {
    icon: Compass,
    eyebrow: "Discover & Pin",
    title: "Moodboards & Tutorials.",
    body: "Watch step-by-step reels, save inspiration to your board, and add every required supply to your bag in one click.",
  },
  {
    icon: PackageCheck,
    eyebrow: "Studio Checkout",
    title: "Live Order Updates.",
    body: "Get instant email confirmations, 1-tap WhatsApp & Telegram studio updates, and track your parcel anytime.",
  },
];

export default function StudioOnboardingModal() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) {
        const timer = setTimeout(() => setOpen(true), 1200);
        return () => clearTimeout(timer);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const dismiss = () => {
    setOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  };

  if (!open) return null;

  const current = STEPS[step];
  const Icon = current.icon;
  const isLast = step === STEPS.length - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      className="fixed inset-0 z-[90] bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="relative w-full max-w-md rounded-[30px] bg-[#FBF8F4] border border-[#3B2418]/15 p-7 sm:p-8 text-[#3B2418] shadow-2xl">
        <button
          type="button"
          onClick={dismiss}
          aria-label="Skip studio tour"
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#3B2418]/5 hover:bg-[#3B2418]/15 flex items-center justify-center text-[#3B2418] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-12 h-12 rounded-2xl bg-[#3B2418] text-[#8EC5FF] flex items-center justify-center mb-5">
          <Icon className="w-6 h-6" />
        </div>

        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-[#2B7EA8] mb-1">
          {current.eyebrow}
        </p>
        <h2
          id="onboarding-title"
          className="text-2xl font-black uppercase tracking-tight mb-2"
        >
          {current.title}
        </h2>
        <p className="text-xs sm:text-sm text-[#6E5649] leading-relaxed mb-6">
          {current.body}
        </p>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {STEPS.map((s, idx) => (
              <span
                key={s.title}
                className={`h-1.5 rounded-full transition-all ${
                  idx === step ? "w-6 bg-[#3B2418]" : "w-1.5 bg-[#3B2418]/20"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={dismiss}
              className="px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-wider text-[#6E5649] hover:text-[#3B2418] cursor-pointer"
            >
              Skip
            </button>
            {isLast ? (
              <Link
                href="/shop"
                onClick={dismiss}
                className="px-5 py-2.5 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] text-[11px] font-extrabold uppercase tracking-wider transition-colors"
              >
                Explore Shop
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="px-5 py-2.5 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] text-[11px] font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Next
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
