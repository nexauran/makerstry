import React from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Terms of Service | MAKERS ARK",
  description: "Terms of service for shopping and using MakersArk Studio.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen w-full bg-[#FBF8F4] text-[#3B2418] flex flex-col">
      <Navbar />
      <main id="main-content" className="flex-1 w-full pt-28 pb-20 px-4 sm:px-6 md:px-10">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="space-y-3 border-b border-[#3B2418]/10 pb-6">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.24em] text-[#2C5F8D]">
              Legal &amp; Studio Terms
            </p>
            <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight">
              Terms of Service
            </h1>
            <p className="text-xs text-[#6E5649]">
              Last updated: December 2026 · MakersArk Studio, Kannur, Kerala
            </p>
          </div>

          <section className="space-y-3 text-sm leading-relaxed text-[#5A4336]">
            <h2 className="text-base font-black uppercase tracking-tight text-[#3B2418]">
              1. Studio Orders &amp; Pricing
            </h2>
            <p>
              All prices are listed in INR (₹). Orders are verified server-side at checkout. Free shipping applies on orders ₹999 and above; standard shipping is ₹79 below ₹999.
            </p>
          </section>

          <section className="space-y-3 text-sm leading-relaxed text-[#5A4336]">
            <h2 className="text-base font-black uppercase tracking-tight text-[#3B2418]">
              2. Content &amp; Tutorials
            </h2>
            <p>
              Moodboards, step-by-step guides, and Maker Spotlight reels are curated for personal creative inspiration. Commercial redistribution without permission is prohibited.
            </p>
          </section>

          <section className="space-y-3 text-sm leading-relaxed text-[#5A4336]">
            <h2 className="text-base font-black uppercase tracking-tight text-[#3B2418]">
              3. Support &amp; Inquiries
            </h2>
            <p>
              Need help with an order? Reach us via our{" "}
              <Link href="/contact" className="underline font-bold text-[#3B2418]">
                Contact Desk
              </Link>
              .
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
