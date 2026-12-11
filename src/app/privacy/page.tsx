import React from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Privacy Policy | MAKERS ARK",
  description: "How MakersArk collects, uses, and protects your data.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen w-full bg-[#FBF8F4] text-[#3B2418] flex flex-col">
      <Navbar />
      <main id="main-content" className="flex-1 w-full pt-28 pb-20 px-4 sm:px-6 md:px-10">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="space-y-3 border-b border-[#3B2418]/10 pb-6">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.24em] text-[#2C5F8D]">
              Legal &amp; Privacy
            </p>
            <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight">
              Privacy Policy
            </h1>
            <p className="text-xs text-[#6E5649]">
              Last updated: December 2026 · MakersArk Studio, Kannur, Kerala
            </p>
          </div>

          <section className="space-y-3 text-sm leading-relaxed text-[#5A4336]">
            <h2 className="text-base font-black uppercase tracking-tight text-[#3B2418]">
              1. Information We Collect
            </h2>
            <p>
              We collect only what is needed to run your MakersArk studio account and deliver your orders: your name, email address, order items, shipping destination, and saved wishlist/cart items.
            </p>
          </section>

          <section className="space-y-3 text-sm leading-relaxed text-[#5A4336]">
            <h2 className="text-base font-black uppercase tracking-tight text-[#3B2418]">
              2. Cookies &amp; Analytics Consent
            </h2>
            <p>
              Essential cookies/local storage keep your shopping bag and session working. Optional studio analytics run only if you choose <strong>Accept All</strong> in Cookie Preferences. You can change your preference anytime from the footer.
            </p>
          </section>

          <section className="space-y-3 text-sm leading-relaxed text-[#5A4336]">
            <h2 className="text-base font-black uppercase tracking-tight text-[#3B2418]">
              3. Your Data Rights (Export &amp; Contact)
            </h2>
            <p>
              Signed-in users can download a JSON copy of their profile, orders, cart, and wishlist directly from{" "}
              <Link href="/account" className="underline font-bold text-[#3B2418]">
                Account
              </Link>
              . For deletion or privacy inquiries, contact{" "}
              <a
                href="mailto:makersark.in@gmail.com"
                className="underline font-bold text-[#3B2418]"
              >
                makersark.in@gmail.com
              </a>
              .
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
