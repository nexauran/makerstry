"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Minus,
  Play,
  Plus,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import type { ProductItem, ReelItem } from "@/lib/catalog";
import ReelPlayerCard from "@/components/ReelPlayerCard";
import {
  CART_EVENT,
  addToCart,
  getCartItems,
  updateCartQty,
  type CartItem,
} from "@/lib/cart";

export default function TutorialReelModalButton({
  reel,
  products,
}: {
  reel: ReelItem;
  products: ProductItem[];
}) {
  const [open, setOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const syncCart = () => setCartItems(getCartItems());
    syncCart();
    window.addEventListener(CART_EVENT, syncCart);
    return () => window.removeEventListener(CART_EVENT, syncCart);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const handleAddToCart = (id: number) => {
    setCartItems(addToCart(id, 1));
  };

  const handleQtyChange = (id: number, nextQty: number) => {
    setCartItems(updateCartQty(id, nextQty));
  };

  const handleAddAll = () => {
    let updated = getCartItems();
    products.forEach((product) => {
      const existing = updated.find((item) => item.productId === product.id);
      if (!existing) {
        updated = addToCart(product.id, 1);
      }
    });
    setCartItems(updated);
  };

  const totalKitPrice = products.reduce((sum, p) => sum + p.price, 0);
  const allAdded =
    products.length > 0 &&
    products.every((p) => cartItems.some((c) => c.productId === p.id && c.qty > 0));

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full text-left group flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white border border-[#3B2418]/10 hover:border-[#8EC5FF] shadow-xs transition-all cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative w-12 h-14 rounded-xl overflow-hidden bg-[#3B2418] shrink-0">
            <img
              src={reel.image}
              alt={reel.title}
              className="w-full h-full object-cover opacity-85"
            />
            <span className="absolute inset-0 flex items-center justify-center">
              <Play className="w-4 h-4 text-white fill-current" />
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#2B7EA8]">
              Watch Video Tutorial · {reel.duration}
            </p>
            <p className="text-xs font-black text-[#3B2418] truncate mt-0.5">
              {reel.title}
            </p>
          </div>
        </div>
        <ArrowUpRight className="w-4 h-4 text-[#2B7EA8] shrink-0 group-hover:translate-x-0.5 transition-transform" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={reel.title}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl bg-[#2A1810] border border-white/15 rounded-[28px] p-4 sm:p-6 shadow-2xl my-auto"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-4 pb-4 mb-5 border-b border-white/10 text-white">
              <div className="min-w-0">
                <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#8EC5FF]">
                  {reel.tag} · {reel.duration}
                </p>
                <p className="text-sm sm:text-base font-black truncate mt-0.5">
                  {reel.title}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {reel.instagramUrl && (
                  <a
                    href={reel.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] text-[10px] font-extrabold uppercase tracking-wider transition-colors"
                  >
                    <span>Instagram</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close video popup"
                  className="w-9 h-9 rounded-full bg-white/15 hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 2-Column Content: Left Video | Right Items Needed (Equal Height) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
              {/* Left: Video Player */}
              <div className="md:col-span-5 flex items-center justify-center">
                <div className="w-full max-w-[300px]">
                  <ReelPlayerCard reel={reel} />
                </div>
              </div>

              {/* Right: Items Needed List */}
              <div className="md:col-span-7 flex flex-col justify-between bg-[#FBF8F4] text-[#3B2418] rounded-[22px] p-4 sm:p-6">
                <div>
                  <div className="flex items-center justify-between gap-2 pb-3.5 mb-4 border-b border-[#3B2418]/10">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#2B7EA8]">
                        Shop the Supplies
                      </p>
                      <h3 className="text-lg sm:text-xl font-black uppercase tracking-tight">
                        Items Needed
                      </h3>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#F2E8DA] font-mono text-[10px] font-bold text-[#3B2418]">
                      {products.length} ITEMS
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {products.map((product) => {
                      const cartQty =
                        cartItems.find((item) => item.productId === product.id)
                          ?.qty ?? 0;

                      return (
                        <div
                          key={product.id}
                          className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-white border border-[#3B2418]/10 hover:border-[#8EC5FF] transition-colors shadow-2xs"
                        >
                          <Link
                            href={`/shop/${product.slug}`}
                            className="flex items-center gap-3 min-w-0 flex-1"
                          >
                            <img
                              src={product.image}
                              alt={product.title}
                              className="w-13 h-13 rounded-xl object-cover bg-[#F2E8DA] shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-[9px] font-extrabold uppercase tracking-wider text-[#2B7EA8] truncate">
                                {product.category}
                              </p>
                              <p className="text-xs font-black text-[#3B2418] truncate">
                                {product.title}
                              </p>
                              <p className="text-xs font-bold text-[#3B2418]/75 mt-0.5">
                                ₹{product.price}
                              </p>
                            </div>
                          </Link>

                          {cartQty > 0 ? (
                            <div className="inline-flex items-center gap-2 rounded-full bg-[#3B2418] text-white px-2 py-1 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  handleQtyChange(product.id, cartQty - 1)
                                }
                                aria-label="Decrease quantity"
                                className="w-6 h-6 rounded-full hover:bg-[#8EC5FF] hover:text-[#3B2418] flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-black tabular-nums min-w-[14px] text-center">
                                {cartQty}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleQtyChange(product.id, cartQty + 1)
                                }
                                aria-label="Increase quantity"
                                className="w-6 h-6 rounded-full hover:bg-[#8EC5FF] hover:text-[#3B2418] flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleAddToCart(product.id)}
                              className="px-3.5 py-2 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] text-[10px] font-black uppercase tracking-wider transition-colors shrink-0 cursor-pointer"
                            >
                              Add
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-[#3B2418]/10 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleAddAll}
                    disabled={allAdded}
                    className={`inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-full text-xs font-black uppercase tracking-wider transition-colors border cursor-pointer ${
                      allAdded
                        ? "bg-[#8EC5FF]/35 text-[#3B2418] border-[#8EC5FF]"
                        : "bg-white hover:bg-[#F2E8DA] text-[#3B2418] border-[#3B2418]/15"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#2B7EA8]" />
                    <span>
                      {allAdded ? "All Added" : `Add All · ₹${totalKitPrice}`}
                    </span>
                  </button>

                  <Link
                    href="/cart"
                    onClick={() => setOpen(false)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] text-xs font-black uppercase tracking-wider transition-colors shadow-sm"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Checkout</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
