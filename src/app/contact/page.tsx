"use client";

import React, { useState } from "react";
import {
  Check,
  ChevronDown,
  Clock,
  Copy,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  Sparkles,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import TurnstileWidget from "@/components/TurnstileWidget";
import { supabase } from "@/lib/supabase";

const INQUIRY_TOPICS = [
  "Order Support",
  "Custom & Gifting",
  "Creator Collab",
  "Bulk Studio",
] as const;

const STUDIO_FAQS = [
  {
    q: "How long does pan-India delivery take?",
    a: "Orders are dispatched from our Kannur studio within 24–48 business hours. Metro deliveries arrive in 3–5 days, and pan-India shipping is free on orders over ₹999.",
  },
  {
    q: "Do you take custom or corporate gifting DIY kit orders?",
    a: "Yes. We curate bespoke craft kits, wax seal sets, and custom-branded archival journals for teams, workshops, and weddings starting from 15 kits.",
  },
  {
    q: "How are solid teak frames protected during transit?",
    a: "Every frame is corner-guarded, foam-wrapped, and packed in double-wall corrugated studio boxes so it arrives ready for your wall.",
  },
  {
    q: "What if an item arrives damaged or missing?",
    a: "Share your order number and a quick photo within 48 hours of delivery, and we will ship a free replacement right away.",
  },
];

export default function ContactPage() {
  const [topic, setTopic] = useState<string>(INQUIRY_TOPICS[0]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [orderId, setOrderId] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText("hello@makersark.com");
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitting(true);
    setErrorMsg(null);

    if (supabase) {
      const { error } = await supabase.from("contact_inquiries").insert({
        topic,
        name: name.trim(),
        email: email.trim(),
        order_id: orderId.trim() || null,
        message: message.trim(),
      });
      if (error) {
        setErrorMsg("Could not send your note right now. Please try again.");
        setSubmitting(false);
        return;
      }
    }

    fetch("/api/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "contact",
        topic,
        name: name.trim(),
        email: email.trim(),
        orderId: orderId.trim() || undefined,
        message: message.trim(),
        turnstileToken: turnstileToken || undefined,
      }),
    }).catch(() => {});

    setSubmitting(false);
    setSubmitted(true);
  };

  const handleReset = () => {
    setName("");
    setEmail("");
    setOrderId("");
    setMessage("");
    setSubmitted(false);
  };

  return (
    <div className="min-h-screen w-full bg-[#FBF8F4] text-[#3B2418] flex flex-col">
      <Navbar />

      <main className="flex-1 w-full">
        {/* Editorial Hero */}
        <section className="relative w-full overflow-hidden bg-[#FBF8F4] pt-28 sm:pt-32 pb-12 sm:pb-16 px-4 sm:px-6 md:px-10 border-b border-[#3B2418]/10">
          <img
            src="/hero/hero-bg-5.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(to bottom, #FBF8F4 0%, rgba(251,248,244,0.75) 50%, #FBF8F4 100%)",
            }}
          />

          <div className="relative z-10 max-w-6xl mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-4 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#3B2418]/70">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8EC5FF]" />
                <span>Care &amp; Studio Concierge</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-black uppercase tracking-tight leading-[0.98]">
                Get in Touch.
              </h1>

              <p className="text-xs sm:text-sm text-[#3B2418]/75 font-light max-w-lg leading-relaxed">
                Questions about your order, custom gifting kits, or creator collaborations? Write directly to our Kannur studio desk.
              </p>
            </div>

            <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-white border border-[#3B2418]/10 shadow-sm text-xs font-bold text-[#3B2418] self-start lg:self-auto">
              <Clock className="w-4 h-4 text-[#2B7EA8]" />
              <span>Replies within 4 business hours</span>
            </div>
          </div>
        </section>

        {/* Main 2-Column Studio Desk */}
        <section className="w-full py-12 sm:py-16 px-4 sm:px-6 md:px-10">
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: Direct Channels */}
            <div className="lg:col-span-5 space-y-4">
              {/* Email Card */}
              <div className="p-5 sm:p-6 rounded-[24px] bg-white border border-[#3B2418]/10 shadow-sm flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-[#F2E8DA] flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-[#3B2418]" />
                  </div>
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#2B7EA8]">
                      Studio Email
                    </p>
                    <a
                      href="mailto:hello@makersark.com"
                      className="mt-1 block text-sm sm:text-base font-black text-[#3B2418] hover:text-[#2B7EA8] transition-colors"
                    >
                      hello@makersark.com
                    </a>
                    <p className="mt-1 text-xs text-[#3B2418]/60">
                      For orders, custom kits &amp; press
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="p-2 rounded-full bg-[#FBF8F4] hover:bg-[#8EC5FF]/30 border border-[#3B2418]/10 transition-colors cursor-pointer"
                >
                  {copiedEmail ? (
                    <Check className="w-3.5 h-3.5 text-[#2B7EA8]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-[#3B2418]/70" />
                  )}
                </button>
              </div>

              {/* Phone / Concierge Card */}
              <div className="p-5 sm:p-6 rounded-[24px] bg-white border border-[#3B2418]/10 shadow-sm flex items-start gap-4">
                <div className="w-10 h-10 rounded-2xl bg-[#8EC5FF]/30 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4 text-[#3B2418]" />
                </div>
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#2B7EA8]">
                    Artisan Helpline
                  </p>
                  <a
                    href="tel:+917306328115"
                    className="mt-1 block text-sm sm:text-base font-black text-[#3B2418] hover:text-[#2B7EA8] transition-colors"
                  >
                    +91 73063 28115
                  </a>
                  <p className="mt-1 text-xs text-[#3B2418]/60">
                    Mon – Sat · 10:00 AM to 6:00 PM IST
                  </p>
                </div>
              </div>

              {/* Studio Address Card */}
              <div className="p-5 sm:p-6 rounded-[24px] bg-[#3B2418] text-white shadow-lg flex items-start gap-4">
                <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-[#8EC5FF]" />
                </div>
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#8EC5FF]">
                    MakersArk Atelier
                  </p>
                  <p className="mt-1 text-sm sm:text-base font-bold">
                    MakersArk Studio, Kannur
                  </p>
                  <p className="mt-1 text-xs text-white/70 leading-relaxed">
                    Every pigment, 180 GSM sheet, and teak frame is curated, packed, and dispatched from our studio.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Contact Form */}
            <div className="lg:col-span-7">
              <div className="rounded-[28px] bg-white border border-[#3B2418]/10 shadow-[0_18px_48px_-16px_rgba(59,36,24,0.10)] p-6 sm:p-9">
                {submitted ? (
                  <div className="py-10 text-center space-y-4">
                    <div className="w-14 h-14 rounded-full bg-[#8EC5FF]/30 text-[#3B2418] flex items-center justify-center mx-auto">
                      <Sparkles className="w-6 h-6 text-[#2B7EA8]" />
                    </div>
                    <h2 className="text-2xl font-black uppercase tracking-tight">
                      Note Received.
                    </h2>
                    <p className="text-sm text-[#3B2418]/75 max-w-md mx-auto leading-relaxed">
                      Thank you, <span className="font-bold text-[#3B2418]">{name}</span>. Our{" "}
                      <span className="font-bold text-[#2B7EA8]">{topic}</span> team will reply to{" "}
                      <span className="font-bold text-[#3B2418]">{email}</span> shortly.
                    </p>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="mt-2 px-6 py-2.5 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Send Another Note
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <MessageSquare className="w-4 h-4 text-[#2B7EA8]" />
                        <span className="text-xs font-black uppercase tracking-wider">
                          What can we help with?
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {INQUIRY_TOPICS.map((item) => {
                          const active = topic === item;
                          return (
                            <button
                              key={item}
                              type="button"
                              onClick={() => setTopic(item)}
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
                          htmlFor="contact-name"
                          className="block text-[11px] font-extrabold uppercase tracking-wider text-[#3B2418]/70 mb-1.5"
                        >
                          Your Name *
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Aarav Mehta"
                          className="w-full px-4 py-3 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-sm text-[#3B2418] placeholder:text-[#3B2418]/40 focus:outline-none focus:border-[#8EC5FF] focus:ring-2 focus:ring-[#8EC5FF]/30 transition-all"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-[11px] font-extrabold uppercase tracking-wider text-[#3B2418]/70 mb-1.5"
                        >
                          Email Address *
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@studio.com"
                          className="w-full px-4 py-3 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-sm text-[#3B2418] placeholder:text-[#3B2418]/40 focus:outline-none focus:border-[#8EC5FF] focus:ring-2 focus:ring-[#8EC5FF]/30 transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-order"
                        className="block text-[11px] font-extrabold uppercase tracking-wider text-[#3B2418]/70 mb-1.5"
                      >
                        Order ID (Optional)
                      </label>
                      <input
                        id="contact-order"
                        type="text"
                        value={orderId}
                        onChange={(e) => setOrderId(e.target.value)}
                        placeholder="#MA-1042"
                        className="w-full px-4 py-3 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-sm text-[#3B2418] placeholder:text-[#3B2418]/40 focus:outline-none focus:border-[#8EC5FF] focus:ring-2 focus:ring-[#8EC5FF]/30 transition-all"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-[11px] font-extrabold uppercase tracking-wider text-[#3B2418]/70 mb-1.5"
                      >
                        Message *
                      </label>
                      <textarea
                        id="contact-message"
                        required
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Tell us about your order, workshop idea, or custom kit request..."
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
                      {submitting ? "Sending..." : "Send Message"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Studio Concierge FAQs */}
        <section className="w-full py-12 sm:py-16 px-4 sm:px-6 md:px-10 border-t border-[#3B2418]/10 bg-[#F2E8DA]/35">
          <div className="max-w-4xl mx-auto">
            <div className="mb-8">
              <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#2B7EA8]">
                Quick Answers
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-black uppercase tracking-tight">
                Studio Concierge FAQs.
              </h2>
            </div>

            <div className="space-y-3">
              {STUDIO_FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className="rounded-2xl bg-white border border-[#3B2418]/10 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <span className="text-sm font-extrabold text-[#3B2418]">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#2B7EA8] shrink-0 transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 sm:px-6 pb-4 text-xs sm:text-sm text-[#3B2418]/75 leading-relaxed">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
