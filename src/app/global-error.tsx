"use client";

import React from "react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen w-full bg-[#FBF8F4] text-[#3B2418] flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full rounded-[28px] bg-white border border-[#3B2418]/10 p-8 text-center space-y-4">
          <h1 className="text-2xl font-black uppercase tracking-tight">
            Application Error
          </h1>
          <p className="text-sm text-[#6E5649]">
            A critical error occurred. Please reload the page.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="px-6 py-3 rounded-full bg-[#3B2418] text-white text-xs font-extrabold uppercase tracking-wider cursor-pointer"
          >
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
