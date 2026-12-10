import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import ProductDetailActions from "@/components/ProductDetailActions";
import { FEATURED_PRODUCTS, getProductBySlug } from "@/lib/catalog";
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from "lucide-react";

export function generateStaticParams() {
  return FEATURED_PRODUCTS.map((product) => ({
    slug: product.slug,
  }));
}

export default async function ProductSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = FEATURED_PRODUCTS.filter(
    (p) => p.slug !== product.slug
  ).slice(0, 4);

  return (
    <div className="min-h-screen w-full bg-[#FBF8F4] text-[#3B2418] selection:bg-[#8EC5FF] selection:text-[#3B2418]">
      <Navbar />

      <main className="max-w-6xl mx-auto pt-28 sm:pt-32 pb-24 px-4 sm:px-6 md:px-10">
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F2E8DA] hover:bg-white border border-[#3B2418]/10 text-xs font-extrabold uppercase tracking-wider text-[#3B2418] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>

          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#3B2418]/60">
            {product.category}
          </span>
        </div>

        {/* Product Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          {/* Left: Product Image */}
          <div className="relative w-full aspect-[4/4.3] overflow-hidden rounded-[32px] sm:rounded-[40px] bg-white border-[4px] border-white shadow-[0_14px_36px_rgba(59,36,24,0.10)]">
            <img
              src={product.image}
              alt={product.title}
              className="w-full h-full object-cover"
            />
            <span className="absolute top-4 left-4 px-3.5 py-1.5 rounded-full bg-[#F2E8DA]/90 backdrop-blur-md border border-[#3B2418]/10 text-[10px] font-extrabold uppercase tracking-wider text-[#3B2418]">
              {product.badge}
            </span>
          </div>

          {/* Right: Product Info & Actions */}
          <div className="flex flex-col justify-center lg:py-4">
            <div className="inline-flex w-fit items-center gap-2 px-3.5 py-1 rounded-full bg-[#F2E8DA] border border-[#3B2418]/10 text-[11px] font-bold tracking-[0.22em] uppercase text-[#3B2418] mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#8EC5FF]" />
              <span>{product.category}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-[#3B2418] leading-tight mb-3">
              {product.title}
            </h1>

            <div className="inline-flex items-baseline gap-2 mb-5">
              <span className="text-2xl sm:text-3xl font-black text-[#3B2418]">
                ₹{product.price}
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#3B2418]/50">
                Incl. all taxes
              </span>
            </div>

            <p className="text-sm sm:text-base text-[#3B2418]/75 leading-relaxed mb-6">
              {product.description}
            </p>

            {/* Highlights */}
            <div className="rounded-[24px] bg-[#F2E8DA]/55 border border-[#3B2418]/10 p-5 mb-6">
              <div className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#3B2418]/65 mb-3">
                What&apos;s Inside
              </div>
              <ul className="space-y-2.5">
                {product.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-xs sm:text-sm font-semibold text-[#3B2418]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#2B7EA8] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <ProductDetailActions productId={product.id} price={product.price} />
          </div>
        </div>

        {/* Related Products */}
        <section className="mt-16 pt-12 border-t border-[#3B2418]/10">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#3B2418]/60 mb-1">
                Keep Exploring
              </div>
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-[#3B2418]">
                More Studio Picks
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#3B2418] hover:text-[#2B7EA8]"
            >
              <span>All Products</span>
              <ArrowUpRight className="w-4 h-4 text-[#8EC5FF]" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {relatedProducts.map((item) => (
              <Link
                key={item.id}
                href={`/shop/${item.slug}`}
                className="group overflow-hidden rounded-[24px] sm:rounded-[32px] bg-white border-[3px] border-white shadow-[0_8px_20px_rgba(59,36,24,0.08)] hover:-translate-y-1 transition-all duration-300"
              >
                <div className="relative w-full aspect-[4/4.5] overflow-hidden bg-white">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/85 backdrop-blur-md border border-[#3B2418]/10 text-[11px] font-bold text-[#3B2418]">
                    ₹{item.price}
                  </span>
                </div>
                <div className="p-3 sm:p-4">
                  <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#2B7EA8] mb-0.5 truncate">
                    {item.category}
                  </div>
                  <h3 className="text-xs sm:text-sm font-black uppercase leading-snug text-[#3B2418] line-clamp-2">
                    {item.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
