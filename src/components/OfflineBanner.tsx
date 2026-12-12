"use client";

import React, { useEffect, useState } from "react";
import { Wifi, WifiOff } from "lucide-react";

export default function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(false);
  const [reconnected, setReconnected] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    void Promise.resolve().then(() => setIsOffline(!navigator.onLine));

    const handleOffline = () => {
      setIsOffline(true);
      setReconnected(false);
    };
    const handleOnline = () => {
      setIsOffline(false);
      setReconnected(true);
      setTimeout(() => setReconnected(false), 3000);
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  if (!isOffline && !reconnected) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed top-20 left-1/2 -translate-x-1/2 z-[80] px-4 py-2 rounded-full shadow-lg border text-xs font-extrabold uppercase tracking-wider flex items-center gap-2 transition-all ${
        isOffline
          ? "bg-[#3B2418] text-white border-[#8EC5FF]/40"
          : "bg-emerald-900 text-white border-emerald-400/40"
      }`}
    >
      {isOffline ? (
        <>
          <WifiOff className="w-3.5 h-3.5 text-[#8EC5FF]" />
          <span>You are offline · Some actions may be unavailable</span>
        </>
      ) : (
        <>
          <Wifi className="w-3.5 h-3.5 text-emerald-300" />
          <span>Back online</span>
        </>
      )}
    </div>
  );
}
