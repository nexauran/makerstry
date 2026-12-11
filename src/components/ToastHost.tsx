"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import { TOAST_EVENT, type ToastPayload } from "@/lib/toast";

export default function ToastHost() {
  const [toasts, setToasts] = useState<ToastPayload[]>([]);

  useEffect(() => {
    const handleToast = (e: Event) => {
      const detail = (e as CustomEvent<ToastPayload>).detail;
      if (!detail) return;
      setToasts((prev) => [...prev.slice(-2), detail]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== detail.id));
      }, 4000);
    };
    window.addEventListener(TOAST_EVENT, handleToast);
    return () => window.removeEventListener(TOAST_EVENT, handleToast);
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-24 sm:bottom-6 right-4 z-[85] flex flex-col gap-2 max-w-xs w-full pointer-events-none"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-center justify-between gap-2.5 px-4 py-3 rounded-2xl shadow-lg border text-xs font-bold ${
            t.tone === "error"
              ? "bg-red-950 text-white border-red-400/30"
              : t.tone === "success"
                ? "bg-[#3B2418] text-white border-[#8EC5FF]/40"
                : "bg-white text-[#3B2418] border-[#3B2418]/15"
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {t.tone === "error" ? (
              <XCircle className="w-4 h-4 text-red-300 shrink-0" />
            ) : t.tone === "success" ? (
              <CheckCircle2 className="w-4 h-4 text-[#8EC5FF] shrink-0" />
            ) : (
              <Info className="w-4 h-4 text-[#2C5F8D] shrink-0" />
            )}
            <span className="truncate">{t.message}</span>
          </div>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() =>
              setToasts((prev) => prev.filter((item) => item.id !== t.id))
            }
            className="opacity-65 hover:opacity-100 cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
