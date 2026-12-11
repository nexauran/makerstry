"use client";

import React, { useEffect } from "react";
import Link from "next/link";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled route error:", error);
  }, [error]);

  return (
    <div className="min-h-screen w-full bg-[#FBF8F4] text-[#3B2418] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-[28px] bg-white border border-[#3B2418]/10 p-8 text-center space-y-4 shadow-[0_22px_50px_-15px_rgba(59,36,24,0.12)]">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.24em] text-[#2C5F8D]">
          MakersArk Studio
        </p>
        <h1 className="text-2xl font-black uppercase tracking-tight">
          Something went wrong.
        </h1>
        <p className="text-sm text-[#6E5649]">
          We hit an unexpected error loading this page. Try refreshing or head back to the studio.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="px-5 py-2.5 rounded-full bg-[#3B2418] text-white text-xs font-extrabold uppercase tracking-wider cursor-pointer"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-full bg-[#F2E8DA] text-[#3B2418] text-xs font-extrabold uppercase tracking-wider"
          >
            Back Home
          </Link>
        </div>
      </div>
    </div>
  );
}
