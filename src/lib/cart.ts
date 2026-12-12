"use client";

import { supabase } from "@/lib/supabase";

export const CART_KEY = "makersark_cart";
export const CART_EVENT = "makersark-cart-updated";

export type CartItem = {
  productId: number;
  qty: number;
};

function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        typeof item?.productId === "number" &&
        typeof item?.qty === "number" &&
        item.qty > 0
    );
  } catch {
    return [];
  }
}

function writeCart(items: CartItem[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CART_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event(CART_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

async function pushCartItemToCloud(productId: number, qty: number) {
  if (!supabase) return;
  try {
    const { data } = await supabase.auth.getUser();
    const userId = data.user?.id;
    if (!userId) return;

    if (qty <= 0) {
      await supabase
        .from("user_cart_items")
        .delete()
        .eq("user_id", userId)
        .eq("product_id", productId);
    } else {
      await supabase.from("user_cart_items").upsert(
        {
          user_id: userId,
          product_id: productId,
          qty,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,product_id" }
      );
    }
  } catch {
    // Keep local cart responsive even if offline
  }
}

async function clearCloudCart() {
  if (!supabase) return;
  try {
    const { data } = await supabase.auth.getUser();
    const userId = data.user?.id;
    if (!userId) return;
    await supabase.from("user_cart_items").delete().eq("user_id", userId);
  } catch {
    // ignore
  }
}

export async function syncCartFromSupabase(): Promise<void> {
  if (!supabase || typeof window === "undefined") return;
  try {
    const { data: authData } = await supabase.auth.getUser();
    const userId = authData.user?.id;
    if (!userId) return;

    const { data: cloudRows } = await supabase
      .from("user_cart_items")
      .select("product_id, qty")
      .eq("user_id", userId);

    const local = readCart();
    const mergedMap = new Map<number, number>();
    (cloudRows ?? []).forEach((r) => {
      mergedMap.set(r.product_id as number, r.qty as number);
    });
    local.forEach((item) => {
      const existingQty = mergedMap.get(item.productId) ?? 0;
      if (item.qty > existingQty) {
        mergedMap.set(item.productId, item.qty);
        void pushCartItemToCloud(item.productId, item.qty);
      }
    });

    const merged: CartItem[] = Array.from(mergedMap.entries()).map(
      ([productId, qty]) => ({ productId, qty })
    );
    writeCart(merged);
  } catch {
    // ignore
  }
}

export function getCartItems(): CartItem[] {
  return readCart();
}

export function getCartCount(): number {
  return readCart().reduce((sum, item) => sum + item.qty, 0);
}

export function addToCart(productId: number, qty = 1): CartItem[] {
  const current = readCart();
  const existing = current.find((item) => item.productId === productId);
  const nextQty = existing ? existing.qty + qty : Math.max(1, qty);
  const next = existing
    ? current.map((item) =>
        item.productId === productId ? { ...item, qty: nextQty } : item
      )
    : [...current, { productId, qty: nextQty }];
  writeCart(next);
  void pushCartItemToCloud(productId, nextQty);
  return next;
}

export function updateCartQty(productId: number, qty: number): CartItem[] {
  const current = readCart();
  const next =
    qty <= 0
      ? current.filter((item) => item.productId !== productId)
      : current.map((item) =>
          item.productId === productId ? { ...item, qty } : item
        );
  writeCart(next);
  void pushCartItemToCloud(productId, qty);
  return next;
}

export function removeFromCart(productId: number): CartItem[] {
  const next = readCart().filter((item) => item.productId !== productId);
  writeCart(next);
  void pushCartItemToCloud(productId, 0);
  return next;
}

export function clearCart(): CartItem[] {
  writeCart([]);
  void clearCloudCart();
  return [];
}
