"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

const SAMPLE_STEPS = [
  "Unbox the solid A4 teak frame, 180 GSM archival sheets, and brass wax seal kit on a clean studio mat.",
  "Trim your printed photograph or botanical artwork to leave an even 1.5 cm warm cream border.",
  "Lightly pencil-mark corner alignment guides on the backing board so the print sits level.",
  "Mix a soft matte gouache wash to tint a handmade gift tag that complements your photo palette.",
  "Melt two sage or ivory wax beads in the brass spoon until smooth without bubbling.",
  "Pour a coin-sized wax pool onto the ribbon-tied parchment wrap and press the botanical stamp for 10 seconds.",
  "Mount the backing board into the teak frame, secure the brass tabs, and tuck in your hand-lettered note.",
];

export default function ExpPage() {
  // Preview 1 state
  const [completedSteps, setCompletedSteps] = useState<number[]>([0]);
  const [showAllSteps, setShowAllSteps] = useState(false);

  // Preview 3 state
  const [activeStep, setActiveStep] = useState(0);

  const toggleStep = (idx: number) => {
    setCompletedSteps((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const visibleSteps1 = showAllSteps ? SAMPLE_STEPS : SAMPLE_STEPS.slice(0, 3);
  const progressPct = Math.round(
    (completedSteps.length / SAMPLE_STEPS.length) * 100
  );

  return (
    <div className="min-h-screen w-full bg-[#FBF8F4] text-[#3B2418] py-10 px-4 sm:px-8">
      <div className="max-w-5xl mx-auto space-y-12">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#3B2418]/10">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#2B7EA8]">
              /discover/[slug] · 7-Step Guide Options
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-black uppercase tracking-tight">
              Step-by-Step Guide Previews (4+ Steps)
            </h1>
          </div>
          <Link
            href="/discover/gouache-botanical-study"
            className="px-4 py-2 rounded-full bg-[#3B2418] text-white text-xs font-extrabold uppercase tracking-wider hover:bg-[#8EC5FF] hover:text-[#3B2418] transition-colors"
          >
            Open Live Guide →
          </Link>
        </div>

        {/* Option 1: Interactive Checklist + Expandable */}
        <section className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-[#3B2418] text-white text-xs font-black">
              01
            </span>
            <h2 className="text-lg font-black uppercase tracking-tight">
              Interactive Checklist + Progress Bar + Show All Toggle
            </h2>
          </div>

          <div className="max-w-2xl rounded-[24px] bg-white border border-[#3B2418]/10 p-5 sm:p-7 shadow-sm">
            <div className="flex items-center justify-between gap-3 mb-3">
              <h3 className="text-sm font-black uppercase tracking-wider text-[#3B2418]">
                Step-by-Step Project Guide
              </h3>
              <span className="font-mono text-[11px] font-bold text-[#2B7EA8]">
                {completedSteps.length} / {SAMPLE_STEPS.length} DONE
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-1.5 rounded-full bg-[#F2E8DA] overflow-hidden mb-5">
              <div
                className="h-full bg-[#8EC5FF] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <ol className="space-y-3.5">
              {visibleSteps1.map((step, index) => {
                const done = completedSteps.includes(index);
                return (
                  <li key={index}>
                    <button
                      type="button"
                      onClick={() => toggleStep(index)}
                      className="w-full text-left flex items-start gap-3.5 group cursor-pointer"
                    >
                      <span
                        className={`shrink-0 w-7 h-7 rounded-full text-xs font-black flex items-center justify-center border transition-colors ${
                          done
                            ? "bg-[#8EC5FF] text-[#3B2418] border-[#8EC5FF]"
                            : "bg-[#F2E8DA] text-[#3B2418] border-[#3B2418]/10 group-hover:border-[#8EC5FF]"
                        }`}
                      >
                        {done ? <Check className="w-3.5 h-3.5" /> : index + 1}
                      </span>
                      <p
                        className={`text-sm leading-relaxed pt-0.5 transition-colors ${
                          done
                            ? "text-[#3B2418]/45 line-through"
                            : "text-[#3B2418]/85"
                        }`}
                      >
                        {step}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ol>

            <button
              type="button"
              onClick={() => setShowAllSteps((prev) => !prev)}
              className="mt-5 w-full py-2.5 px-4 rounded-full bg-[#FBF8F4] hover:bg-[#F2E8DA] border border-[#3B2418]/10 text-xs font-extrabold uppercase tracking-wider text-[#3B2418] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>
                {showAllSteps
                  ? "Show Fewer Steps"
                  : `Show All ${SAMPLE_STEPS.length} Steps`}
              </span>
              {showAllSteps ? (
                <ChevronUp className="w-4 h-4 text-[#2B7EA8]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#2B7EA8]" />
              )}
            </button>
          </div>
        </section>

        {/* Option 2: Full-Width Two-Column Step Grid */}
        <section className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-[#3B2418] text-white text-xs font-black">
              02
            </span>
            <h2 className="text-lg font-black uppercase tracking-tight">
              Full-Width 2-Column Step Grid (Below Hero)
            </h2>
          </div>

          <div className="rounded-[26px] bg-white border border-[#3B2418]/10 p-6 sm:p-8 shadow-sm">
            <div className="flex items-center justify-between gap-3 pb-4 mb-6 border-b border-[#3B2418]/10">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#2B7EA8]">
                  Complete Instructions
                </p>
                <h3 className="text-xl font-black uppercase tracking-tight">
                  Step-by-Step Project Guide
                </h3>
              </div>
              <span className="font-mono text-xs font-bold text-[#3B2418]/60">
                {SAMPLE_STEPS.length} STEPS
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SAMPLE_STEPS.map((step, index) => (
                <div
                  key={index}
                  className="p-4 rounded-2xl bg-[#FBF8F4] border border-[#3B2418]/10 flex items-start gap-3.5"
                >
                  <span className="shrink-0 w-8 h-8 rounded-full bg-[#3B2418] text-white text-xs font-black flex items-center justify-center">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className="text-xs sm:text-sm text-[#3B2418]/85 leading-relaxed pt-0.5">
                    {step}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Option 3: Interactive Step-by-Step Carousel */}
        <section className="space-y-3">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-[#3B2418] text-white text-xs font-black">
              03
            </span>
            <h2 className="text-lg font-black uppercase tracking-tight">
              Interactive Step-by-Step Carousel (Fixed Card Height)
            </h2>
          </div>

          <div className="max-w-2xl rounded-[24px] bg-white border border-[#3B2418]/10 p-5 sm:p-7 shadow-sm space-y-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-black uppercase tracking-wider text-[#3B2418]">
                Step-by-Step Project Guide
              </h3>
              <span className="font-mono text-[11px] font-bold text-[#2B7EA8]">
                STEP {String(activeStep + 1).padStart(2, "0")} /{" "}
                {String(SAMPLE_STEPS.length).padStart(2, "0")}
              </span>
            </div>

            {/* Numbered Pills */}
            <div className="flex flex-wrap gap-2">
              {SAMPLE_STEPS.map((_, idx) => (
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
            <div className="p-5 rounded-2xl bg-[#FBF8F4] border border-[#3B2418]/10 min-h-[100px] flex items-center">
              <p className="text-sm sm:text-base font-medium text-[#3B2418] leading-relaxed">
                {SAMPLE_STEPS[activeStep]}
              </p>
            </div>

            {/* Prev / Next Controls */}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={activeStep === 0}
                onClick={() => setActiveStep((s) => Math.max(0, s - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F2E8DA] disabled:opacity-40 text-xs font-extrabold uppercase tracking-wider cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Prev
              </button>
              <button
                type="button"
                disabled={activeStep === SAMPLE_STEPS.length - 1}
                onClick={() =>
                  setActiveStep((s) =>
                    Math.min(SAMPLE_STEPS.length - 1, s + 1)
                  )
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] disabled:opacity-40 text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Next Step
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
