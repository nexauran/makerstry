import { supabase } from "@/lib/supabase";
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

export interface TutorialReelItem extends ReelItem {
  requiredProductSlugs: string[];
  linkedIdeaSlugs: string[];
}

export async function getTutorials(): Promise<TutorialReelItem[]> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from("cms_tutorials")
      .select("*")
      .order("id", { ascending: false });
    if (error || !data) return [];
    return data.map((d) => ({
      id: d.id as number,
      slug: d.slug as string,
      handle: (d.handle as string) || "@makersark.in",
      tag: (d.tag as string) || "Tutorial",
      duration: (d.duration as string) || "0:45",
      title: d.title as string,
      likes: "0",
      comments: "0",
      views: "Studio Guide",
      audio: "MakersArk Studio Audio",
      image: (d.image as string) || "/hero/hero-bg-1.jpg",
      videoUrl: (d.video_url as string | null) ?? undefined,
      instagramUrl: (d.instagram_url as string | null) ?? undefined,
      description: (d.description as string) || "",
      steps: Array.isArray(d.steps) ? (d.steps as string[]) : [],
      featuredProductSlug: Array.isArray(d.required_product_slugs)
        ? ((d.required_product_slugs[0] as string) || "")
        : "",
      requiredProductSlugs: Array.isArray(d.required_product_slugs)
        ? (d.required_product_slugs as string[])
        : [],
      linkedIdeaSlugs: Array.isArray(d.linked_idea_slugs)
        ? (d.linked_idea_slugs as string[])
        : [],
    }));
  } catch {
    return [];
  }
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
