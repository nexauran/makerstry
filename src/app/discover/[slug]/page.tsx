import { CURATED_IDEAS, REEL_PREVIEWS } from "@/lib/catalog";

export function generateStaticParams() {
  return [
    ...REEL_PREVIEWS.map((reel) => ({ slug: reel.slug })),
    ...CURATED_IDEAS.map((idea) => ({ slug: idea.slug })),
  ];
}

export default function DiscoverReelSlugPage() {
  return <div className="min-h-screen w-full bg-[#FBF8F4]" />;
}
