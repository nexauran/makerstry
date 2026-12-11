import { supabase } from "@/lib/supabase";
import { sanityClient } from "@/sanity/lib/client";
import {
  CURATED_IDEAS,
  FEATURED_PRODUCTS,
  REEL_PREVIEWS,
  type IdeaItem,
  type ProductItem,
  type ReelItem,
} from "@/lib/catalog";

export async function getProducts(): Promise<ProductItem[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("cms_products")
        .select("*")
        .order("id", { ascending: true });
      if (!error && data && data.length > 0) {
        return data.map((d) => ({
          id: d.id as number,
          slug: d.slug as string,
          title: d.title as string,
          category: d.category as string,
          price: d.price as number,
          badge: (d.badge as string) || "Studio Pick",
          image: (d.image as string) || "/hero/hero-bg-1.jpg",
          description: (d.description as string) || "",
          highlights: Array.isArray(d.highlights)
            ? (d.highlights as string[])
            : [],
        }));
      }
    } catch {
      // fall through
    }
  }

  if (sanityClient) {
    try {
      const docs = await sanityClient.fetch<
        Array<{
          numericId: number;
          title: string;
          slug: string;
          category: string;
          price: number;
          badge?: string;
          imageUrl?: string;
          description?: string;
          highlights?: string[];
        }>
      >(
        `*[_type == "product"] | order(numericId asc) {
          numericId,
          title,
          "slug": slug.current,
          category,
          price,
          badge,
          "imageUrl": image.asset->url,
          description,
          highlights
        }`
      );
      if (docs && docs.length > 0) {
        return docs.map((d, idx) => ({
          id: d.numericId || idx + 1,
          slug: d.slug,
          title: d.title,
          category: d.category,
          price: d.price,
          badge: d.badge || "Studio Pick",
          image: d.imageUrl || "/hero/hero-bg-1.jpg",
          description: d.description || "",
          highlights: d.highlights || [],
        }));
      }
    } catch {
      // fall through
    }
  }

  return FEATURED_PRODUCTS;
}

export async function getIdeas(): Promise<IdeaItem[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("cms_ideas")
        .select("*")
        .order("id", { ascending: true });
      if (!error && data && data.length > 0) {
        return data.map((d) => ({
          id: d.id as number,
          slug: d.slug as string,
          tag: d.tag as string,
          title: d.title as string,
          meta: (d.meta as string) || "15 min · Beginner",
          image: (d.image as string) || "/hero/hero-bg-1.jpg",
          href: `/discover/${d.slug}`,
          description: (d.description as string) || "",
          steps: Array.isArray(d.steps) ? (d.steps as string[]) : [],
          featuredProductSlug: (d.featured_product_slug as string) || "",
          requiredProductSlugs: Array.isArray(d.required_product_slugs)
            ? (d.required_product_slugs as string[])
            : [],
          videoUrl: (d.video_url as string | null) ?? undefined,
          instagramUrl: (d.instagram_url as string | null) ?? undefined,
        }));
      }
    } catch {
      // fall through
    }
  }

  if (sanityClient) {
    try {
      const docs = await sanityClient.fetch<
        Array<{
          numericId: number;
          title: string;
          slug: string;
          tag: string;
          meta?: string;
          imageUrl?: string;
          description?: string;
          steps?: string[];
          featuredProductSlug?: string;
        }>
      >(
        `*[_type == "idea"] | order(numericId asc) {
          numericId,
          title,
          "slug": slug.current,
          tag,
          meta,
          "imageUrl": image.asset->url,
          description,
          steps,
          featuredProductSlug
        }`
      );
      if (docs && docs.length > 0) {
        return docs.map((d, idx) => ({
          id: d.numericId || idx + 1,
          slug: d.slug,
          tag: d.tag,
          title: d.title,
          meta: d.meta || "15 min · Beginner",
          image: d.imageUrl || "/hero/hero-bg-1.jpg",
          href: `/discover/${d.slug}`,
          description: d.description || "",
          steps: d.steps || [],
          featuredProductSlug: d.featuredProductSlug || "",
        }));
      }
    } catch {
      // fall through
    }
  }

  return CURATED_IDEAS;
}

export async function getReels(): Promise<ReelItem[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("cms_reels")
        .select("*")
        .order("id", { ascending: true });
      if (!error && data && data.length > 0) {
        return data.map((d) => ({
          id: d.id as number,
          slug: d.slug as string,
          handle: (d.handle as string) || "@makersark.in",
          tag: d.tag as string,
          duration: (d.duration as string) || "0:30",
          title: d.title as string,
          likes: (d.likes as string) || "120",
          comments: (d.comments as string) || "18",
          views: (d.views as string) || "1.2K",
          audio: (d.audio as string) || "Original Studio Audio",
          image: (d.image as string) || "/hero/hero-bg-1.jpg",
          videoUrl: (d.video_url as string | null) ?? undefined,
          instagramUrl: (d.instagram_url as string | null) ?? undefined,
          description: (d.description as string) || "",
          steps: Array.isArray(d.steps) ? (d.steps as string[]) : [],
          featuredProductSlug: (d.featured_product_slug as string) || "",
          requiredProductSlugs: Array.isArray(d.required_product_slugs)
            ? (d.required_product_slugs as string[])
            : [],
        }));
      }
    } catch {
      // fall through
    }
  }

  if (sanityClient) {
    try {
      const docs = await sanityClient.fetch<
        Array<{
          numericId: number;
          title: string;
          slug: string;
          handle?: string;
          tag: string;
          duration?: string;
          views?: string;
          likes?: string;
          comments?: string;
          audio?: string;
          imageUrl?: string;
          videoUrl?: string;
          instagramUrl?: string;
          description?: string;
          steps?: string[];
          featuredProductSlug?: string;
        }>
      >(
        `*[_type == "reel"] | order(numericId asc) {
          numericId,
          title,
          "slug": slug.current,
          handle,
          tag,
          duration,
          views,
          likes,
          comments,
          audio,
          "imageUrl": image.asset->url,
          videoUrl,
          instagramUrl,
          description,
          steps,
          featuredProductSlug
        }`
      );
      if (docs && docs.length > 0) {
        return docs.map((d, idx) => ({
          id: d.numericId || idx + 1,
          slug: d.slug,
          handle: d.handle || "@makersark.in",
          tag: d.tag,
          duration: d.duration || "0:30",
          title: d.title,
          likes: d.likes || "120",
          comments: d.comments || "18",
          views: d.views || "1.2K",
          audio: d.audio || "Original Studio Audio",
          image: d.imageUrl || "/hero/hero-bg-1.jpg",
          videoUrl: d.videoUrl,
          instagramUrl: d.instagramUrl,
          description: d.description || "",
          steps: d.steps || [],
          featuredProductSlug: d.featuredProductSlug || "",
        }));
      }
    } catch {
      // fall through
    }
  }

  return REEL_PREVIEWS;
}

export async function getProductBySlugFromSanity(
  slug: string
): Promise<ProductItem | undefined> {
  const all = await getProducts();
  return all.find((p) => p.slug === slug);
}

export async function getIdeaBySlugFromSanity(
  slug: string
): Promise<IdeaItem | undefined> {
  const all = await getIdeas();
  return all.find((i) => i.slug === slug);
}

export async function getReelBySlugFromSanity(
  slug: string
): Promise<ReelItem | undefined> {
  const all = await getReels();
  return all.find((r) => r.slug === slug);
}

export interface CmsCategory {
  id: number;
  name: string;
  slug: string;
  type: string;
  description: string;
  sort_order: number;
}

export interface CmsBadge {
  id: number;
  name: string;
  slug: string;
  color: string;
}

const DEFAULT_CATEGORIES: CmsCategory[] = [
  { id: 1, name: "Frames & Mounts", slug: "frames-mounts", type: "product", description: "Solid teak & matte archival frames", sort_order: 1 },
  { id: 2, name: "Art & Painting", slug: "art-painting", type: "product", description: "Gouache pigments, brushes & palettes", sort_order: 2 },
  { id: 3, name: "Stationery", slug: "stationery", type: "product", description: "Linen journals & cotton paper packs", sort_order: 3 },
  { id: 4, name: "DIY Kits", slug: "diy-kits", type: "product", description: "Complete guided craft & macrame kits", sort_order: 4 },
  { id: 5, name: "Curated Hampers", slug: "curated-hampers", type: "product", description: "Ready-to-gift studio bundles", sort_order: 5 },
  { id: 6, name: "Desk & Studio", slug: "desk-studio", type: "product", description: "Brass clips, seals & workspace tools", sort_order: 6 },
];

const DEFAULT_BADGES: CmsBadge[] = [
  { id: 1, name: "Studio Pick", slug: "studio-pick", color: "#3B2418" },
  { id: 2, name: "Best Seller", slug: "best-seller", color: "#2C5F8D" },
  { id: 3, name: "Curated", slug: "curated", color: "#8B5E3C" },
  { id: 4, name: "DIY Favorite", slug: "diy-favorite", color: "#3D6B4F" },
  { id: 5, name: "New", slug: "new", color: "#B45309" },
  { id: 6, name: "Limited", slug: "limited", color: "#7C3AED" },
];

export async function getCategories(): Promise<CmsCategory[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("cms_categories")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true });
      if (!error && data && data.length > 0) {
        return data as CmsCategory[];
      }
    } catch {
      // fall through
    }
  }
  return DEFAULT_CATEGORIES;
}

export async function getBadges(): Promise<CmsBadge[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("cms_badges")
        .select("*")
        .order("id", { ascending: true });
      if (!error && data && data.length > 0) {
        return data as CmsBadge[];
      }
    } catch {
      // fall through
    }
  }
  return DEFAULT_BADGES;
}
