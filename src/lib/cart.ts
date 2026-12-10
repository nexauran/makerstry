"use client";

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

export function getCartItems(): CartItem[] {
  return readCart();
}

export function getCartCount(): number {
  return readCart().reduce((sum, item) => sum + item.qty, 0);
}

export function addToCart(productId: number, qty = 1): CartItem[] {
  const current = readCart();
  const existing = current.find((item) => item.productId === productId);
  const next = existing
    ? current.map((item) =>
        item.productId === productId ? { ...item, qty: item.qty + qty } : item
      )
    : [...current, { productId, qty: Math.max(1, qty) }];
  writeCart(next);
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
  return next;
}

export function removeFromCart(productId: number): CartItem[] {
  const next = readCart().filter((item) => item.productId !== productId);
  writeCart(next);
  return next;
}

export function clearCart(): CartItem[] {
  writeCart([]);
  return [];
}
