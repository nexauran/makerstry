"use client";

import React, { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

export default function StepGuideCarousel({ steps }: { steps: string[] }) {
  const [activeStep, setActiveStep] = useState(0);

  if (!steps || steps.length === 0) return null;

  return (
    <div className="rounded-[24px] bg-white border border-[#3B2418]/10 p-5 sm:p-7 shadow-xs space-y-5">
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#3B2418]/10">
        <h2 className="text-sm font-black uppercase tracking-wider text-[#3B2418]">
          Step-by-Step Project Guide
        </h2>
        <span className="font-mono text-[11px] font-bold text-[#2B7EA8]">
          STEP {String(activeStep + 1).padStart(2, "0")} /{" "}
          {String(steps.length).padStart(2, "0")}
        </span>
      </div>

      {/* Numbered Step Pills */}
      <div className="flex flex-wrap gap-2">
        {steps.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setActiveStep(idx)}
            className={`w-9 h-9 rounded-full font-mono text-xs font-black transition-all cursor-pointer ${
              activeStep === idx
                ? "bg-[#3B2418] text-white shadow-sm"
                : "bg-[#F2E8DA] text-[#3B2418]/75 hover:bg-[#8EC5FF] hover:text-[#3B2418]"
            }`}
          >
            {String(idx + 1).padStart(2, "0")}
          </button>
        ))}
      </div>

      {/* Active Step Body */}
      <div className="p-5 rounded-2xl bg-[#FBF8F4] border border-[#3B2418]/10 min-h-[104px] flex items-center">
        <p className="text-sm sm:text-base font-medium text-[#3B2418] leading-relaxed">
          {steps[activeStep]}
        </p>
      </div>

      {/* Prev / Next Controls */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={activeStep === 0}
          onClick={() => setActiveStep((s) => Math.max(0, s - 1))}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F2E8DA] disabled:opacity-40 text-xs font-extrabold uppercase tracking-wider text-[#3B2418] cursor-pointer transition-opacity"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Prev
        </button>
        <button
          type="button"
          disabled={activeStep === steps.length - 1}
          onClick={() =>
            setActiveStep((s) => Math.min(steps.length - 1, s + 1))
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] disabled:opacity-40 text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
        >
          Next Step
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
