"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Bookmark, Minus, Plus } from "lucide-react";
import type { ProductItem } from "@/lib/catalog";
import {
  WISHLIST_EVENT,
  getSavedIdeas,
  toggleSavedIdea,
} from "@/lib/wishlist";
import {
  CART_EVENT,
  addToCart,
  getCartItems,
  updateCartQty,
} from "@/lib/cart";

export function IdeaPinButton({ ideaId }: { ideaId: number }) {
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    const sync = () => setPinned(getSavedIdeas().includes(ideaId));
    sync();
    window.addEventListener(WISHLIST_EVENT, sync);
    return () => window.removeEventListener(WISHLIST_EVENT, sync);
  }, [ideaId]);

  return (
    <button
      type="button"
      onClick={() => setPinned(toggleSavedIdea(ideaId).includes(ideaId))}
      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer shadow-xs ${
        pinned
          ? "bg-[#8EC5FF] text-[#3B2418]"
          : "bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418]"
      }`}
    >
      <Bookmark className={`w-3.5 h-3.5 ${pinned ? "fill-[#3B2418]" : ""}`} />
      <span>{pinned ? "Pinned" : "Pin It"}</span>
    </button>
  );
}

export function FeaturedKitBox({ product }: { product: ProductItem }) {
  const [qty, setQty] = useState(0);

  useEffect(() => {
    const sync = () => {
      const found = getCartItems().find((i) => i.productId === product.id);
      setQty(found?.qty ?? 0);
    };
    sync();
    window.addEventListener(CART_EVENT, sync);
    return () => window.removeEventListener(CART_EVENT, sync);
  }, [product.id]);

  return (
    <div className="rounded-[28px] bg-[#3B2418] text-white p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-5 shadow-md">
      <Link
        href={`/shop/${product.slug}`}
        className="w-full sm:w-28 aspect-square rounded-2xl overflow-hidden bg-white shrink-0 block"
      >
        <img
          src={product.image}
          alt={product.title}
          className="w-full h-full object-cover"
        />
      </Link>

      <div className="flex-1 min-w-0 w-full">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#8EC5FF]">
          Featured Studio Kit &middot; ₹{product.price}
        </p>
        <h3 className="text-base sm:text-lg font-black uppercase tracking-tight mt-0.5 truncate">
          {product.title}
        </h3>
        <p className="text-xs text-[#F2E8DA]/75 mt-1 line-clamp-2">
          {product.description}
        </p>
      </div>

      <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0">
        {qty > 0 ? (
          <div className="flex-1 sm:flex-initial inline-flex items-center justify-between gap-3 px-3 py-2 rounded-full bg-[#8EC5FF] text-[#3B2418] font-black text-xs">
            <button
              type="button"
              onClick={() => updateCartQty(product.id, qty - 1)}
              aria-label="Decrease quantity"
              className="w-6 h-6 rounded-full hover:bg-[#3B2418]/15 flex items-center justify-center cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="tabular-nums">{qty}</span>
            <button
              type="button"
              onClick={() => updateCartQty(product.id, qty + 1)}
              aria-label="Increase quantity"
              className="w-6 h-6 rounded-full hover:bg-[#3B2418]/15 flex items-center justify-center cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => addToCart(product.id, 1)}
            className="flex-1 sm:flex-initial px-5 py-2.5 rounded-full bg-[#8EC5FF] hover:bg-[#F2E8DA] text-[#3B2418] text-xs font-extrabold uppercase tracking-wider cursor-pointer transition-colors"
          >
            Add to Cart
          </button>
        )}

        <Link
          href={`/shop/${product.slug}`}
          aria-label="View product"
          className="w-10 h-10 rounded-full bg-white/12 hover:bg-white/25 flex items-center justify-center transition-colors shrink-0"
        >
          <ArrowUpRight className="w-4 h-4 text-[#8EC5FF]" />
        </Link>
      </div>
    </div>
  );
}
