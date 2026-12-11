"use client";

import { NextStudio } from "next-sanity/studio";
import config from "../../../../sanity.config";

export default function StudioPage() {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;

  if (!projectId) {
    return (
      <div className="min-h-screen w-full bg-[#FBF8F4] text-[#3B2418] flex items-center justify-center p-6">
        <div className="max-w-lg w-full rounded-[28px] bg-white border border-[#3B2418]/10 p-8 shadow-sm space-y-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#2B7EA8]">
            Sanity CMS Setup
          </p>
          <h1 className="text-2xl font-black uppercase tracking-tight">
            Connect Your Sanity Project ID
          </h1>
          <p className="text-sm text-[#3B2418]/75 leading-relaxed">
            Your Sanity schemas (<strong>Products</strong>,{" "}
            <strong>Moodboards &amp; Ideas</strong>, and{" "}
            <strong>Maker Spotlight Reels</strong>) are ready. Add your{" "}
            <code className="px-1.5 py-0.5 rounded bg-[#F2E8DA] text-xs font-mono">
              NEXT_PUBLIC_SANITY_PROJECT_ID
            </code>{" "}
            to{" "}
            <code className="px-1.5 py-0.5 rounded bg-[#F2E8DA] text-xs font-mono">
              .env.local
            </code>{" "}
            and restart the dev server to launch Sanity Studio here at{" "}
            <code className="px-1.5 py-0.5 rounded bg-[#F2E8DA] text-xs font-mono">
              /studio
            </code>
            .
          </p>
        </div>
      </div>
    );
  }

  return <NextStudio config={config} />;
}
