import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ProductDetailActions from "@/components/ProductDetailActions";
import ProductReviewsSection from "@/components/ProductReviewsSection";
import RelatedStudioPicksGrid from "@/components/RelatedStudioPicksGrid";
import TutorialReelModalButton from "@/components/TutorialReelModalButton";
import { FEATURED_PRODUCTS } from "@/lib/catalog";
import {
  getProductBySlugFromSanity,
  getProducts,
  getTutorials,
} from "@/sanity/lib/queries";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  PackageCheck,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export const revalidate = 60;

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || "https://makersark.in";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlugFromSanity(slug);
  if (!product) {
    return {
      title: "Product Not Found",
      description: "Explore handcrafted art supplies and DIY kits at MakersArk.",
    };
  }
  const title = `${product.title} | Buy Craft Supplies`;
  const description = (product.description || `Handcrafted ${product.title} from MakersArk Kannur studio. Ships across India.`).slice(0, 155);
  return {
    title,
    description,
    alternates: {
      canonical: `/shop/${product.slug}`,
    },
    openGraph: {
      type: "website",
      url: `${SITE_URL}/shop/${product.slug}`,
      title,
      description,
      images: product.image ? [{ url: product.image, alt: product.title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: product.image ? [product.image] : undefined,
    },
  };
}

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
  const [product, allProducts, allTutorials] = await Promise.all([
    getProductBySlugFromSanity(slug),
    getProducts(),
    getTutorials(),
  ]);

  if (!product) {
    notFound();
  }

  const connectedTutorials = allTutorials.filter((t) =>
    t.requiredProductSlugs.includes(product.slug)
  );

  const relatedProducts = allProducts.filter(
    (p) => p.slug !== product.slug
  ).slice(0, 4);

  const productJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: product.title,
        description: product.description,
        image: product.image.startsWith("http")
          ? product.image
          : `${SITE_URL}${product.image}`,
        brand: { "@type": "Brand", name: "MakersArk" },
        offers: {
          "@type": "Offer",
          priceCurrency: "INR",
          price: product.price,
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}/shop/${product.slug}`,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Shop", item: `${SITE_URL}/shop` },
          {
            "@type": "ListItem",
            position: 3,
            name: product.title,
            item: `${SITE_URL}/shop/${product.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen w-full bg-[#FBF8F4] text-[#3B2418] flex flex-col selection:bg-[#8EC5FF] selection:text-[#3B2418]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <Navbar />

      <main className="flex-1 w-full max-w-6xl mx-auto pt-24 sm:pt-28 pb-20 px-4 sm:px-6 md:px-10">
        {/* Editorial Top Bar */}
        <div className="pb-5 mb-8 border-b border-[#3B2418]/10 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#3B2418] hover:text-[#2B7EA8] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Shop</span>
          </Link>

          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#3B2418]/55">
            <span>Shop</span>
            <span>/</span>
            <span className="text-[#2B7EA8]">{product.category}</span>
          </div>
        </div>

        {/* Product Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: Stacked Paper Deck Product Frame + Assurance Strip */}
          <div className="lg:col-span-6 space-y-5">
            <div className="relative p-2 sm:p-3">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 rounded-[28px] sm:rounded-[34px] bg-[#E8DCCA] -rotate-2"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 rounded-[28px] sm:rounded-[34px] bg-[#8EC5FF]/35 rotate-1"
              />
              <div className="relative w-full aspect-[4/4.2] overflow-hidden rounded-[26px] sm:rounded-[32px] bg-white p-3 border border-[#3B2418]/10 shadow-[0_22px_50px_-15px_rgba(59,36,24,0.16)]">
                <div className="relative w-full h-full rounded-[18px] sm:rounded-[22px] overflow-hidden bg-[#F2E8DA]/40">
                  <img
                    src={product.image}
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3.5 left-3.5 px-3.5 py-1.5 rounded-full bg-[#3B2418] text-white text-[10px] font-extrabold uppercase tracking-wider shadow-sm">
                    {product.badge}
                  </span>
                </div>
              </div>
            </div>

            {/* 3-Item Studio Assurance Strip */}
            <div className="rounded-2xl bg-white border border-[#3B2418]/10 grid grid-cols-3 divide-x divide-[#3B2418]/10 shadow-xs">
              <div className="p-3 sm:p-4 text-center space-y-1">
                <PackageCheck className="w-4 h-4 text-[#2B7EA8] mx-auto" />
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#3B2418]">
                  Kannur Dispatch
                </p>
                <p className="text-[10px] text-[#3B2418]/55">24–48 Hours</p>
              </div>
              <div className="p-3 sm:p-4 text-center space-y-1">
                <ShieldCheck className="w-4 h-4 text-[#2B7EA8] mx-auto" />
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#3B2418]">
                  Studio Tested
                </p>
                <p className="text-[10px] text-[#3B2418]/55">Safe Packaging</p>
              </div>
              <div className="p-3 sm:p-4 text-center space-y-1">
                <Sparkles className="w-4 h-4 text-[#2B7EA8] mx-auto" />
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#3B2418]">
                  Small Batch
                </p>
                <p className="text-[10px] text-[#3B2418]/55">Studio Curated</p>
              </div>
            </div>
          </div>

          {/* Right Column: Product Info & Actions */}
          <div className="lg:col-span-6 flex flex-col justify-center lg:py-2">
            <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#2B7EA8] mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#8EC5FF]" />
              <span>{product.category}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-black uppercase tracking-tight text-[#3B2418] leading-[1.03] mb-4">
              {product.title}
            </h1>

            <div className="flex flex-wrap items-center gap-3 pb-5 mb-5 border-b border-[#3B2418]/10">
              <span className="text-3xl font-black text-[#3B2418]">
                ₹{product.price}
              </span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#3B2418]/50">
                Incl. all taxes
              </span>
              <span className="ml-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8EC5FF]/25 text-[10px] font-extrabold uppercase tracking-wider text-[#2B7EA8]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2B7EA8]" />
                In Stock
              </span>
            </div>

            <p className="text-sm sm:text-base text-[#3B2418]/80 leading-relaxed mb-6">
              {product.description}
            </p>

            {/* Highlights */}
            <div className="rounded-[24px] bg-white border border-[#3B2418]/10 p-5 sm:p-6 mb-7 shadow-xs">
              <div className="text-[11px] font-black uppercase tracking-[0.2em] text-[#3B2418]/60 mb-3.5">
                What&apos;s Inside
              </div>
              <ul className="space-y-2.5">
                {product.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-xs sm:text-sm font-semibold text-[#3B2418]/90"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#2B7EA8] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <ProductDetailActions productId={product.id} price={product.price} />

            {connectedTutorials.length > 0 && (
              <div className="space-y-2.5 pt-2">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#2B7EA8]">
                  Connected Studio Tutorials
                </p>
                {connectedTutorials.map((tut) => {
                  const tutProducts = tut.requiredProductSlugs
                    .map((s) => allProducts.find((p) => p.slug === s))
                    .filter((p): p is NonNullable<typeof p> => Boolean(p));
                  return (
                    <TutorialReelModalButton
                      key={tut.id}
                      reel={tut}
                      products={tutProducts.length > 0 ? tutProducts : [product]}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Verified Buyer Reviews & Craft Photos */}
        <ProductReviewsSection productId={product.id} productTitle={product.title} />

        {/* Related Products */}
        <section className="mt-16 pt-12 border-t border-[#3B2418]/10">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-[10px] font-bold tracking-[0.24em] uppercase text-[#2B7EA8] mb-1">
                Keep Exploring
              </p>
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#3B2418]">
                More Studio Picks.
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

          <RelatedStudioPicksGrid products={relatedProducts} />
        </section>
      </main>

      <Footer />
    </div>
  );
}
