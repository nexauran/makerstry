"use client";

import React, { useEffect, useState } from "react";
import { Check, Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import { addToCart } from "@/lib/cart";
import {
  WISHLIST_EVENT,
  getSavedProducts,
  toggleSavedProduct,
} from "@/lib/wishlist";

export default function ProductDetailActions({
  productId,
  price,
}: {
  productId: number;
  price: number;
}) {
  const [qty, setQty] = useState(1);
  const [saved, setSaved] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const sync = () => setSaved(getSavedProducts().includes(productId));
    sync();
    window.addEventListener(WISHLIST_EVENT, sync);
    return () => window.removeEventListener(WISHLIST_EVENT, sync);
  }, [productId]);

  const handleToggleSave = () => {
    const next = toggleSavedProduct(productId);
    setSaved(next.includes(productId));
  };

  const handleAddToCart = () => {
    addToCart(productId, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="space-y-4">
      {/* Quantity Selector */}
      <div className="flex items-center gap-4">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#3B2418]/70">
          Quantity
        </span>
        <div className="inline-flex items-center rounded-full bg-[#F2E8DA] border border-[#3B2418]/12 p-1">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#3B2418] hover:bg-white transition-colors cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="w-9 text-center text-sm font-black text-[#3B2418]">
            {qty}
          </span>
          <button
            type="button"
            onClick={() => setQty((q) => q + 1)}
            aria-label="Increase quantity"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#3B2418] hover:bg-white transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleToggleSave}
          aria-label="Save product"
          className="h-12 px-5 rounded-full bg-[#F2E8DA] hover:bg-white border border-[#3B2418]/12 text-[#3B2418] inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer shrink-0"
        >
          <Heart
            className={`w-4 h-4 ${
              saved ? "fill-[#8EC5FF] text-[#3B2418]" : ""
            }`}
          />
          <span>{saved ? "Saved" : "Save"}</span>
        </button>

        <button
          type="button"
          onClick={handleAddToCart}
          className="flex-1 h-12 px-6 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] inline-flex items-center justify-center gap-2 text-xs font-extrabold uppercase tracking-wider transition-all duration-200 shadow-sm cursor-pointer"
        >
          {added ? (
            <>
              <Check className="w-4 h-4" />
              <span>Added to Cart &middot; ₹{price * qty}</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4" />
              <span>Add to Cart &middot; ₹{price * qty}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
