"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  PackageCheck,
  Palette,
  Send,
  Sparkles,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import TurnstileWidget from "@/components/TurnstileWidget";
import { supabase } from "@/lib/supabase";

const CREATOR_SPECIALTIES = [
  "Painting & Gouache",
  "Stationery & Seals",
  "Crochet & Yarn",
  "Frames & Decor",
  "DIY Starter Kits",
] as const;

const CREATOR_PERKS = [
  {
    num: "01",
    title: "Featured in Maker Spotlight",
    description:
      "Your studio process reels and moodboards are showcased directly on MakersArk Discover and our home editorial feed.",
    Icon: Camera,
  },
  {
    num: "02",
    title: "Co-Curate Signature Kits",
    description:
      "Partner with our Kannur studio to bundle your favorite pigments, 180 GSM sheets, and tools into guided DIY kits.",
    Icon: PackageCheck,
  },
  {
    num: "03",
    title: "Monthly Supply Drops",
    description:
      "Receive seasonal studio materials to test and create with, plus creator commissions on every kit inspired by your work.",
    Icon: Palette,
  },
];

export default function BecomeACreatorPage() {
  const [specialty, setSpecialty] = useState<string>(CREATOR_SPECIALTIES[0]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [handle, setHandle] = useState("");
  const [pitch, setPitch] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !handle.trim()) return;
    setSubmitting(true);
    setErrorMsg(null);

    if (supabase) {
      const { error } = await supabase.from("creator_applications").insert({
        specialty,
        name: name.trim(),
        email: email.trim(),
        handle: handle.trim(),
        pitch: pitch.trim() || null,
      });
      if (error) {
        setErrorMsg("Could not submit application right now. Please try again.");
        setSubmitting(false);
        return;
      }
    }

    fetch("/api/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "creator",
        specialty,
        name: name.trim(),
        email: email.trim(),
        handle: handle.trim(),
        pitch: pitch.trim() || undefined,
        turnstileToken: turnstileToken || undefined,
      }),
    }).catch(() => {});

    setSubmitting(false);
    setSubmitted(true);
  };

  const handleReset = () => {
    setName("");
    setEmail("");
    setHandle("");
    setPitch("");
    setSubmitted(false);
  };

  return (
    <div className="min-h-screen w-full bg-[#FBF8F4] text-[#3B2418] flex flex-col">
      <Navbar />

      <main className="flex-1 w-full">
        {/* Editorial Hero */}
        <section className="relative w-full overflow-hidden bg-[#FBF8F4] pt-28 sm:pt-32 pb-12 sm:pb-16 px-4 sm:px-6 md:px-10 border-b border-[#3B2418]/10">
          <img
            src="/hero/hero-bg-2.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(to bottom, #FBF8F4 0%, rgba(251,248,244,0.78) 50%, #FBF8F4 100%)",
            }}
          />

          <div className="relative z-10 max-w-6xl mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-4 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#3B2418]/70">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8EC5FF]" />
                <span>MakersArk Creator Collective</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[60px] font-black uppercase tracking-tight leading-[0.98]">
                Create with the Ark.
              </h1>

              <p className="text-xs sm:text-sm text-[#3B2418]/75 font-light max-w-xl leading-relaxed">
                Are you an illustrator, ceramicist, calligrapher, or DIY maker? Join our creator collective to film Maker Spotlight reels, build moodboards, and co-curate studio kits.
              </p>
            </div>

            <Link
              href="/discover"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-[#8EC5FF] border border-[#3B2418]/12 text-xs font-extrabold uppercase tracking-wider text-[#3B2418] shadow-sm transition-colors self-start lg:self-auto"
            >
              <span>See Maker Spotlight</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#2B7EA8]" />
            </Link>
          </div>
        </section>

        {/* Three Creator Perks (Espresso Band) */}
        <section className="w-full py-14 sm:py-16 px-4 sm:px-6 md:px-10 bg-[#3B2418] text-[#FBF8F4]">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {CREATOR_PERKS.map(({ num, title, description, Icon }) => (
                <div
                  key={num}
                  className="rounded-[24px] bg-[#2B1910] border border-white/10 p-6 sm:p-7 flex flex-col justify-between gap-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#8EC5FF]">
                      {num}
                    </span>
                    <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center">
                      <Icon className="w-4 h-4 text-[#8EC5FF]" />
                    </div>
                  </div>
                  <div>
                    <h2 className="text-lg font-black uppercase tracking-tight text-white">
                      {title}
                    </h2>
                    <p className="mt-2 text-xs sm:text-sm text-white/75 leading-relaxed">
                      {description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Creator Application Form */}
        <section className="w-full py-14 sm:py-20 px-4 sm:px-6 md:px-10">
          <div className="max-w-3xl mx-auto">
            <div className="rounded-[28px] bg-white border border-[#3B2418]/10 shadow-[0_18px_48px_-16px_rgba(59,36,24,0.10)] p-6 sm:p-10">
              {submitted ? (
                <div className="py-10 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-[#8EC5FF]/30 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7 text-[#2B7EA8]" />
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
                    Application Received.
                  </h2>
                  <p className="text-sm text-[#3B2418]/75 max-w-md mx-auto leading-relaxed">
                    Thank you, <span className="font-bold text-[#3B2418]">{name}</span>. Our Kannur studio curation team will review{" "}
                    <span className="font-bold text-[#2B7EA8]">{handle}</span> for{" "}
                    <span className="font-bold text-[#3B2418]">{specialty}</span> and reach out at{" "}
                    <span className="font-bold text-[#3B2418]">{email}</span>.
                  </p>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-2 px-6 py-2.5 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Submit Another Application
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-[#2B7EA8]">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Creator Application</span>
                    </div>
                    <h2 className="mt-2 text-2xl sm:text-3xl font-black uppercase tracking-tight">
                      Tell Us About Your Craft.
                    </h2>
                  </div>

                  <div>
                    <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[#3B2418]/70 mb-2.5">
                      Primary Craft Specialty
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {CREATOR_SPECIALTIES.map((item) => {
                        const active = specialty === item;
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setSpecialty(item)}
                            className={`px-3.5 py-2 rounded-full text-[11px] font-extrabold uppercase tracking-wider transition-all border cursor-pointer ${
                              active
                                ? "bg-[#3B2418] text-white border-[#3B2418]"
                                : "bg-[#FBF8F4] text-[#3B2418]/75 border-[#3B2418]/12 hover:bg-[#F2E8DA]"
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="creator-name"
                        className="block text-[11px] font-extrabold uppercase tracking-wider text-[#3B2418]/70 mb-1.5"
                      >
                        Your Name *
                      </label>
                      <input
                        id="creator-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Meera Krishnan"
                        className="w-full px-4 py-3 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-sm text-[#3B2418] placeholder:text-[#3B2418]/40 focus:outline-none focus:border-[#8EC5FF] focus:ring-2 focus:ring-[#8EC5FF]/30 transition-all"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="creator-email"
                        className="block text-[11px] font-extrabold uppercase tracking-wider text-[#3B2418]/70 mb-1.5"
                      >
                        Email Address *
                      </label>
                      <input
                        id="creator-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="creator@studio.com"
                        className="w-full px-4 py-3 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-sm text-[#3B2418] placeholder:text-[#3B2418]/40 focus:outline-none focus:border-[#8EC5FF] focus:ring-2 focus:ring-[#8EC5FF]/30 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="creator-handle"
                      className="block text-[11px] font-extrabold uppercase tracking-wider text-[#3B2418]/70 mb-1.5"
                    >
                      Instagram Handle or Portfolio Link *
                    </label>
                    <input
                      id="creator-handle"
                      type="text"
                      required
                      value={handle}
                      onChange={(e) => setHandle(e.target.value)}
                      placeholder="@meera.atelier or https://..."
                      className="w-full px-4 py-3 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-sm text-[#3B2418] placeholder:text-[#3B2418]/40 focus:outline-none focus:border-[#8EC5FF] focus:ring-2 focus:ring-[#8EC5FF]/30 transition-all"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="creator-pitch"
                      className="block text-[11px] font-extrabold uppercase tracking-wider text-[#3B2418]/70 mb-1.5"
                    >
                      What would you love to create with MakersArk?
                    </label>
                    <textarea
                      id="creator-pitch"
                      rows={4}
                      value={pitch}
                      onChange={(e) => setPitch(e.target.value)}
                      placeholder="Share a quick note about your style, reel ideas, or a DIY kit concept..."
                      className="w-full px-4 py-3 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-sm text-[#3B2418] placeholder:text-[#3B2418]/40 focus:outline-none focus:border-[#8EC5FF] focus:ring-2 focus:ring-[#8EC5FF]/30 transition-all resize-none"
                    />
                  </div>

                  {errorMsg && (
                    <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
                      {errorMsg}
                    </p>
                  )}

                  <TurnstileWidget onToken={setTurnstileToken} />

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] disabled:opacity-60 text-white hover:text-[#3B2418] text-xs font-black uppercase tracking-wider transition-colors shadow-sm cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {submitting ? "Submitting..." : "Apply to Join"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
