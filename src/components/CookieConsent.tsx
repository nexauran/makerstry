"use client";

import React, { useEffect, useState } from "react";
import { Cookie, X } from "lucide-react";

export const COOKIE_CONSENT_KEY = "makersark_cookie_consent";
export const COOKIE_RESET_EVENT = "makersark-reset-cookies";

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("resetCookies") === "1") {
        window.localStorage.removeItem(COOKIE_CONSENT_KEY);
      }
      const saved = window.localStorage.getItem(COOKIE_CONSENT_KEY);
      if (!saved) {
        timer = setTimeout(() => setVisible(true), 500);
      }
    } catch {
      // Ignore storage access errors
    }

    const handleReset = () => {
      try {
        window.localStorage.removeItem(COOKIE_CONSENT_KEY);
      } catch {
        // Ignore storage access errors
      }
      setVisible(true);
    };

    window.addEventListener(COOKIE_RESET_EVENT, handleReset);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener(COOKIE_RESET_EVENT, handleReset);
    };
  }, []);

  const handleChoice = (choice: "accepted" | "essential") => {
    try {
      window.localStorage.setItem(COOKIE_CONSENT_KEY, choice);
    } catch {
      // Ignore storage quota errors
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed bottom-24 left-3 right-3 sm:bottom-6 sm:left-6 sm:right-auto sm:w-[360px] z-[70] pointer-events-auto"
    >
      <div className="relative rounded-[24px] bg-[#FBF8F4]/95 backdrop-blur-xl border border-[#3B2418]/12 shadow-[0_18px_48px_rgba(59,36,24,0.18)] p-4 sm:p-5 text-[#3B2418]">
        <button
          type="button"
          onClick={() => handleChoice("essential")}
          aria-label="Dismiss cookie banner"
          className="absolute top-3.5 right-3.5 w-7 h-7 rounded-full hover:bg-[#3B2418]/8 flex items-center justify-center text-[#3B2418]/55 hover:text-[#3B2418] transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-start gap-3 pr-6">
          <div className="w-9 h-9 rounded-2xl bg-[#3B2418] text-[#8EC5FF] flex items-center justify-center shrink-0">
            <Cookie className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider">
              Cookies &amp; Studio Preferences
            </h3>
            <p className="text-[11px] text-[#3B2418]/70 leading-relaxed mt-1">
              We use essential cookies to keep your shopping bag, wishlist pins,
              and studio experience smooth.{" "}
              <a href="/privacy" className="underline font-bold text-[#3B2418]">
                Privacy
              </a>{" "}
              ·{" "}
              <a href="/terms" className="underline font-bold text-[#3B2418]">
                Terms
              </a>
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleChoice("essential")}
            className="flex-1 py-2 px-3 rounded-full bg-white border border-[#3B2418]/15 hover:border-[#3B2418]/35 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-[#3B2418] transition-colors cursor-pointer"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => handleChoice("accepted")}
            className="flex-1 py-2 px-3 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider transition-colors cursor-pointer shadow-xs"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
