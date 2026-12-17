import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Clock,
  Eye,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ReelPlayerCard from "@/components/ReelPlayerCard";
import RelatedStudioPicksGrid from "@/components/RelatedStudioPicksGrid";
import StepGuideCarousel from "@/components/StepGuideCarousel";
import TutorialReelModalButton from "@/components/TutorialReelModalButton";
import { IdeaPinButton } from "@/components/DiscoverDetailActions";
import { CURATED_IDEAS, REEL_PREVIEWS } from "@/lib/catalog";
import {
  getIdeaBySlugFromSanity,
  getIdeas,
  getProductBySlugFromSanity,
  getProducts,
  getReelBySlugFromSanity,
  getReels,
  getTutorials,
} from "@/sanity/lib/queries";

export const revalidate = 60;

export function generateStaticParams() {
  return [
    ...REEL_PREVIEWS.map((reel) => ({ slug: reel.slug })),
    ...CURATED_IDEAS.map((idea) => ({ slug: idea.slug })),
  ];
}

export default async function DiscoverDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [reel, allIdeas, allReels, allProducts, allTutorials] = await Promise.all([
    getReelBySlugFromSanity(slug),
    getIdeas(),
    getReels(),
    getProducts(),
    getTutorials(),
  ]);
  const idea = reel ? undefined : await getIdeaBySlugFromSanity(slug);

  if (!reel && !idea) {
    notFound();
  }

  const featuredProductSlug = reel
    ? reel.featuredProductSlug
    : idea?.featuredProductSlug;
  const featuredProduct = featuredProductSlug
    ? await getProductBySlugFromSanity(featuredProductSlug)
    : undefined;

  const title = reel ? reel.title : idea!.title;
  const tag = reel ? reel.tag : idea!.tag;
  const description = reel
    ? reel.description
    : idea!.description ??
      "Explore this curated studio reference board, materials pairing, and step-by-step craft workflow.";
  const steps = reel
    ? reel.steps
    : idea!.steps ?? [
        "Gather your archival base sheet and studio tools on a clean flat surface.",
        "Block in primary proportions and test pigment or material layering on a swatch.",
        "Finish with protective sealing or framing to preserve texture and color.",
      ];

  // Build 4 required/recommended products for this project (featured product first)
  const complementaryProducts = allProducts.filter(
    (p) => p.slug !== featuredProduct?.slug
  ).sort((a, b) => {
    const aMatch = a.category.toLowerCase() === tag.toLowerCase() ? 0 : 1;
    const bMatch = b.category.toLowerCase() === tag.toLowerCase() ? 0 : 1;
    return aMatch - bMatch;
  });

  const selectedSlugs =
    (reel ? reel.requiredProductSlugs : idea?.requiredProductSlugs) ?? [];
  const selectedProducts = selectedSlugs
    .map((s) => allProducts.find((p) => p.slug === s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const requiredProducts =
    selectedProducts.length > 0
      ? selectedProducts
      : featuredProduct
        ? [featuredProduct, ...complementaryProducts.slice(0, 3)]
        : complementaryProducts.slice(0, 4);

  // Find a dedicated companion tutorial reel for idea pages (no random Spotlight Reel fallback)
  const matchedTutorial = idea
    ? allTutorials.find(
        (t) =>
          t.linkedIdeaSlugs.includes(idea.slug) ||
          (idea.featuredProductSlug &&
            t.requiredProductSlugs.includes(idea.featuredProductSlug))
      )
    : undefined;

  const companionReel = idea
    ? idea.videoUrl || idea.instagramUrl
      ? {
          id: idea.id,
          slug: idea.slug,
          handle: "@makersark.in",
          tag: idea.tag,
          duration: "0:45",
          title: idea.title,
          likes: "0",
          comments: "0",
          views: "Studio Guide",
          audio: "MakersArk Studio Audio",
          image: idea.image,
          videoUrl: idea.videoUrl,
          instagramUrl: idea.instagramUrl,
          description: idea.description ?? "",
          steps: idea.steps ?? [],
          featuredProductSlug: idea.featuredProductSlug ?? "",
          requiredProductSlugs: idea.requiredProductSlugs ?? [],
        }
      : matchedTutorial
    : undefined;

  const instagramHref =
    reel?.instagramUrl ??
    companionReel?.instagramUrl ??
    "https://www.instagram.com/makersark/";

  const moreIdeas = allIdeas.filter((item) => item.slug !== slug).slice(
    0,
    3
  );
  const moreReels = allReels.filter((item) => item.slug !== slug).slice(
    0,
    3
  );

  return (
    <div className="min-h-screen w-full bg-[#FBF8F4] text-[#3B2418] flex flex-col selection:bg-[#8EC5FF] selection:text-[#3B2418]">
      <Navbar />

      <main className="flex-1 w-full pt-24 sm:pt-28 pb-16 px-4 sm:px-6 lg:px-12">
        <div className="max-w-6xl mx-auto">
          {/* Top Editorial Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#3B2418]/10">
            <Link
              href="/discover"
              className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#3B2418] hover:text-[#2B7EA8] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Discover
            </Link>

            <div className="flex flex-wrap items-center gap-2.5">
              {reel ? (
                <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-[#F2E8DA] text-[11px] font-bold uppercase tracking-wider text-[#3B2418]">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#2B7EA8]" />
                    {reel.duration}
                  </span>
                  <span className="text-[#3B2418]/30">•</span>
                  <span className="inline-flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5 text-[#2B7EA8]" />
                    {reel.views}
                  </span>
                </div>
              ) : (
                <>
                  {idea?.meta && (
                    <span className="px-3.5 py-1.5 rounded-full bg-[#F2E8DA] text-[11px] font-bold uppercase tracking-wider text-[#3B2418]">
                      {idea.meta}
                    </span>
                  )}
                  <IdeaPinButton ideaId={idea!.id} />
                </>
              )}

              <a
                href={instagramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-[#3B2418] text-[#3B2418] hover:text-white border border-[#3B2418]/15 text-[11px] font-extrabold uppercase tracking-wider transition-colors"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-3.5 h-3.5 text-[#2B7EA8]"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
                <span>Watch on Instagram</span>
                <ArrowUpRight className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Main 2-Column Project & Tutorial Section */}
          <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Media / Tutorial Video Column */}
            <div className="lg:col-span-5 flex flex-col items-center gap-4">
              {reel ? (
                <div className="w-full max-w-[380px]">
                  <ReelPlayerCard reel={reel} />
                </div>
              ) : (
                <div className="w-full max-w-[420px] space-y-5">
                  <div className="relative pt-3 pb-3">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-3 top-0 bottom-4 rounded-[28px] bg-[#E8DCCA] border border-[#3B2418]/10 -rotate-2"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-1.5 top-1.5 bottom-2 rounded-[28px] bg-[#8EC5FF]/40 border border-[#8EC5FF]/60 rotate-1"
                    />
                    <div className="relative rounded-[26px] overflow-hidden bg-white border border-[#3B2418]/12 shadow-[0_16px_40px_-14px_rgba(59,36,24,0.22)]">
                      <div className="aspect-[4/5] w-full bg-[#F2E8DA] overflow-hidden">
                        <img
                          src={idea!.image}
                          alt={idea!.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Companion Tutorial Video Popup Trigger */}
                  {companionReel && (
                    <TutorialReelModalButton
                      reel={companionReel}
                      products={requiredProducts}
                    />
                  )}
                </div>
              )}
            </div>

            {/* Project Details & Written Step-by-Step Guide */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8EC5FF]/25 text-[#2B7EA8] text-[11px] font-extrabold uppercase tracking-wider">
                    <Sparkles className="w-3 h-3" />
                    {tag}
                  </span>
                  {reel && (
                    <span className="text-xs font-bold text-[#3B2418]/70">
                      by {reel.handle}
                    </span>
                  )}
                </div>

                <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-[#3B2418] leading-[1.03]">
                  {title}
                </h1>

                <p className="mt-4 text-sm sm:text-base text-[#3B2418]/80 leading-relaxed">
                  {description}
                </p>
              </div>

              {/* Written Step-by-Step Guide (Interactive Carousel) */}
              <StepGuideCarousel steps={steps} />

              {/* Quick Jump to Required Materials */}
              <div className="grid grid-cols-2 sm:flex sm:flex-nowrap items-center gap-2.5 sm:gap-3">
                <a
                  href="#required-materials"
                  className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-5 py-3 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] text-[10px] sm:text-xs font-black uppercase tracking-wider transition-colors shadow-sm whitespace-nowrap"
                >
                  <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                  <span>Shop Materials</span>
                </a>
                <Link
                  href="/cart"
                  className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-5 py-3 rounded-full bg-white hover:bg-[#F2E8DA] text-[#3B2418] border border-[#3B2418]/15 text-[10px] sm:text-xs font-black uppercase tracking-wider transition-colors whitespace-nowrap"
                >
                  <span>Go to Checkout</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#2B7EA8] shrink-0" />
                </Link>
              </div>
            </div>
          </div>

          {/* Dedicated Product Integration Section Below Instructions */}
          <section
            id="required-materials"
            className="mt-16 pt-12 border-t border-[#3B2418]/10 scroll-mt-24"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-[10px] font-bold tracking-[0.26em] uppercase text-[#2B7EA8] mb-1.5">
                  Shop the Supplies
                </p>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#3B2418] uppercase">
                  Materials for This Project.
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-[#3B2418]/70 max-w-xl">
                  Don&apos;t have the supplies yet? Add the frame, pigments, or DIY kit directly to your cart below and proceed to checkout.
                </p>
              </div>

              <Link
                href="/cart"
                className="w-fit inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] text-xs font-black uppercase tracking-wider transition-colors shadow-sm shrink-0"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Proceed to Checkout</span>
              </Link>
            </div>

            <RelatedStudioPicksGrid products={requiredProducts} />
          </section>

          {/* More to Explore (Maker Spotlight & Moodboards) */}
          <section className="mt-16 pt-12 border-t border-[#3B2418]/10">
            <div className="flex items-end justify-between gap-4 mb-6">
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#3B2418] uppercase">
                More from{" "}
                <span className="underline decoration-[#8EC5FF] decoration-[3px] sm:decoration-4 underline-offset-[5px]">
                  Discover.
                </span>
              </h2>
              <Link
                href="/discover"
                className="text-xs font-extrabold uppercase tracking-wider text-[#2B7EA8] hover:text-[#3B2418] transition-colors"
              >
                View All →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {(reel ? moreReels : moreIdeas).map((item) => (
                <Link
                  key={item.slug}
                  href={`/discover/${item.slug}`}
                  className="group flex items-center gap-4 p-3.5 rounded-[22px] bg-white border border-[#3B2418]/10 hover:border-[#8EC5FF] shadow-sm hover:shadow-md transition-all"
                >
                  <div className="w-20 h-20 rounded-2xl overflow-hidden bg-[#F2E8DA] shrink-0">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#2B7EA8]">
                      {item.tag}
                    </span>
                    <h3 className="mt-1 text-sm font-extrabold text-[#3B2418] line-clamp-2 group-hover:text-[#2B7EA8] transition-colors">
                      {item.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
