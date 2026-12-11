"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Minus, Plus } from "lucide-react";
import type { ProductItem } from "@/lib/catalog";
import {
  CART_EVENT,
  addToCart,
  getCartItems,
  updateCartQty,
  type CartItem,
} from "@/lib/cart";
import {
  WISHLIST_EVENT,
  getSavedProducts,
  toggleSavedProduct,
} from "@/lib/wishlist";

export default function RelatedStudioPicksGrid({
  products,
}: {
  products: ProductItem[];
}) {
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const syncWishlist = () => setSavedIds(getSavedProducts());
    const syncCart = () => setCartItems(getCartItems());
    syncWishlist();
    syncCart();
    window.addEventListener(WISHLIST_EVENT, syncWishlist);
    window.addEventListener(CART_EVENT, syncCart);
    return () => {
      window.removeEventListener(WISHLIST_EVENT, syncWishlist);
      window.removeEventListener(CART_EVENT, syncCart);
    };
  }, []);

  const handleToggleSave = (id: number) => {
    setSavedIds(toggleSavedProduct(id));
  };

  const handleAddToCart = (id: number) => {
    setCartItems(addToCart(id, 1));
  };

  const handleQtyChange = (id: number, nextQty: number) => {
    setCartItems(updateCartQty(id, nextQty));
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
      {products.map((product) => {
        const isSaved = savedIds.includes(product.id);
        const cartQty =
          cartItems.find((item) => item.productId === product.id)?.qty ?? 0;

        return (
          <div
            key={product.id}
            className="group relative w-full overflow-hidden flex flex-col rounded-[28px] sm:rounded-[42px] border-[3px] border-white shadow-[0_8px_20px_rgba(59,36,24,0.10)] hover:-translate-y-1.5 transition-all duration-300"
          >
            {/* Top Full-Bleed Image (4/5) + Deep Espresso Gradient Overlay */}
            <Link
              href={`/shop/${product.slug}`}
              className="relative w-full aspect-[4/5] overflow-hidden bg-white block"
            >
              <img
                src={product.image}
                alt={product.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />

              {/* Gradient Overlay (#3B2418 at 95%) */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    "linear-gradient(to top, rgba(59, 36, 24, 0.95) 0%, rgba(59, 36, 24, 0.33) 48%, transparent 100%)",
                }}
              />

              {/* Top-Right Price Pill */}
              <div className="absolute top-0 inset-x-0 p-3 sm:p-[20px] flex items-center justify-end z-10">
                <span className="px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-white/80 backdrop-blur-md border border-[#3B2418]/10 text-[#3B2418] text-xs sm:text-sm font-bold tracking-tight">
                  ₹{product.price}
                </span>
              </div>

              {/* Bottom Overlay Text */}
              <div className="absolute inset-x-0 bottom-0 p-3 sm:p-[20px] z-10 text-left">
                <div className="text-[9px] sm:text-[10px] font-bold tracking-[0.2em] uppercase text-[#8EC5FF] mb-1 truncate">
                  {product.category}
                </div>

                <h3 className="text-[11px] sm:text-sm md:text-base font-black tracking-wide uppercase leading-tight text-[#FFFFFF] line-clamp-2">
                  {product.title}
                </h3>
              </div>
            </Link>

            {/* Integrated 50/50 Split Footer (Save | Add to Cart) */}
            <div className="grid grid-cols-2 border-t border-[#3B2418]/12 text-[10px] sm:text-xs font-extrabold uppercase">
              <button
                type="button"
                onClick={() => handleToggleSave(product.id)}
                className="py-2.5 sm:py-3 bg-[#FBF8F4] hover:bg-white flex items-center justify-center gap-1.5 transition-colors border-r border-[#3B2418]/12 text-[#3B2418] cursor-pointer"
              >
                <Heart
                  className={`w-3.5 h-3.5 ${
                    isSaved ? "fill-[#8EC5FF] text-[#3B2418]" : ""
                  }`}
                />
                <span>{isSaved ? "Saved" : "Save"}</span>
              </button>
              {cartQty > 0 ? (
                <div className="bg-[#3B2418] text-[#FFFFFF] flex items-center justify-between px-2 sm:px-3">
                  <button
                    type="button"
                    onClick={() => handleQtyChange(product.id, cartQty - 1)}
                    aria-label="Decrease quantity"
                    className="w-7 h-7 rounded-full hover:bg-[#8EC5FF] hover:text-[#3B2418] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs sm:text-sm font-black tabular-nums">
                    {cartQty}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQtyChange(product.id, cartQty + 1)}
                    aria-label="Increase quantity"
                    className="w-7 h-7 rounded-full hover:bg-[#8EC5FF] hover:text-[#3B2418] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => handleAddToCart(product.id)}
                  className="py-2.5 sm:py-3 bg-[#3B2418] hover:bg-[#8EC5FF] text-[#FFFFFF] hover:text-[#3B2418] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <span>Add to Cart</span>
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
