"use client";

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

export function getLikedReels(): string[] {
  return readList<string>(LIKED_REELS_KEY);
}

export function toggleLikedReel(slug: string): string[] {
  const current = getLikedReels();
  const next = current.includes(slug)
    ? current.filter((item) => item !== slug)
    : [...current, slug];
  writeList(LIKED_REELS_KEY, next);
  return next;
}

export function getSavedProducts(): number[] {
  return readList<number>(SAVED_PRODUCTS_KEY);
}

export function toggleSavedProduct(id: number): number[] {
  const current = getSavedProducts();
  const next = current.includes(id)
    ? current.filter((item) => item !== id)
    : [...current, id];
  writeList(SAVED_PRODUCTS_KEY, next);
  return next;
}

export function getSavedIdeas(): number[] {
  return readList<number>(SAVED_IDEAS_KEY);
}

export function toggleSavedIdea(id: number): number[] {
  const current = getSavedIdeas();
  const next = current.includes(id)
    ? current.filter((item) => item !== id)
    : [...current, id];
  writeList(SAVED_IDEAS_KEY, next);
  return next;
}
