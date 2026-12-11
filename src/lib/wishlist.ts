"use client";

import { supabase } from "@/lib/supabase";

export const LIKED_REELS_KEY = "makersark_liked_reels";
export const SAVED_PRODUCTS_KEY = "makersark_saved_products";
export const SAVED_IDEAS_KEY = "makersark_saved_ideas";
export const WISHLIST_EVENT = "makersark-wishlist-updated";

function readList<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeList<T>(key: string, items: T[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
    window.dispatchEvent(new Event(WISHLIST_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

async function syncSavedToggleToCloud(
  itemType: "product" | "idea" | "reel",
  itemKey: string,
  shouldSave: boolean
) {
  if (!supabase) return;
  try {
    const { data } = await supabase.auth.getUser();
    const userId = data.user?.id;
    if (!userId) return;

    if (shouldSave) {
      await supabase.from("user_saved_items").upsert(
        {
          user_id: userId,
          item_type: itemType,
          item_key: itemKey,
        },
        { onConflict: "user_id,item_type,item_key" }
      );
    } else {
      await supabase
        .from("user_saved_items")
        .delete()
        .eq("user_id", userId)
        .eq("item_type", itemType)
        .eq("item_key", itemKey);
    }
  } catch {
    // Keep local wishlist responsive
  }
}

export async function syncWishlistFromSupabase(): Promise<void> {
  if (!supabase || typeof window === "undefined") return;
  try {
    const { data: authData } = await supabase.auth.getUser();
    const userId = authData.user?.id;
    if (!userId) return;

    const { data: cloudRows } = await supabase
      .from("user_saved_items")
      .select("item_type, item_key")
      .eq("user_id", userId);

    const cloudProducts = new Set<number>();
    const cloudIdeas = new Set<number>();
    const cloudReels = new Set<string>();

    (cloudRows ?? []).forEach((row) => {
      if (row.item_type === "product") {
        const num = Number(row.item_key);
        if (!Number.isNaN(num)) cloudProducts.add(num);
      } else if (row.item_type === "idea") {
        const num = Number(row.item_key);
        if (!Number.isNaN(num)) cloudIdeas.add(num);
      } else if (row.item_type === "reel") {
        cloudReels.add(String(row.item_key));
      }
    });

    getSavedProducts().forEach((id) => {
      if (!cloudProducts.has(id)) {
        cloudProducts.add(id);
        void syncSavedToggleToCloud("product", String(id), true);
      }
    });
    getSavedIdeas().forEach((id) => {
      if (!cloudIdeas.has(id)) {
        cloudIdeas.add(id);
        void syncSavedToggleToCloud("idea", String(id), true);
      }
    });
    getLikedReels().forEach((slug) => {
      if (!cloudReels.has(slug)) {
        cloudReels.add(slug);
        void syncSavedToggleToCloud("reel", slug, true);
      }
    });

    writeList(SAVED_PRODUCTS_KEY, Array.from(cloudProducts));
    writeList(SAVED_IDEAS_KEY, Array.from(cloudIdeas));
    writeList(LIKED_REELS_KEY, Array.from(cloudReels));
  } catch {
    // ignore
  }
}

export function getLikedReels(): string[] {
  return readList<string>(LIKED_REELS_KEY);
}

export function toggleLikedReel(slug: string): string[] {
  const current = getLikedReels();
  const exists = current.includes(slug);
  const next = exists
    ? current.filter((item) => item !== slug)
    : [...current, slug];
  writeList(LIKED_REELS_KEY, next);
  void syncSavedToggleToCloud("reel", slug, !exists);
  return next;
}

export function getSavedProducts(): number[] {
  return readList<number>(SAVED_PRODUCTS_KEY);
}

export function toggleSavedProduct(id: number): number[] {
  const current = getSavedProducts();
  const exists = current.includes(id);
  const next = exists
    ? current.filter((item) => item !== id)
    : [...current, id];
  writeList(SAVED_PRODUCTS_KEY, next);
  void syncSavedToggleToCloud("product", String(id), !exists);
  return next;
}

export function getSavedIdeas(): number[] {
  return readList<number>(SAVED_IDEAS_KEY);
}

export function toggleSavedIdea(id: number): number[] {
  const current = getSavedIdeas();
  const exists = current.includes(id);
  const next = exists
    ? current.filter((item) => item !== id)
    : [...current, id];
  writeList(SAVED_IDEAS_KEY, next);
  void syncSavedToggleToCloud("idea", String(id), !exists);
  return next;
}
