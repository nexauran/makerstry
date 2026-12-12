"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  FEATURED_PRODUCTS,
  MARKETPLACE_CATEGORIES,
  type ProductItem,
} from "@/lib/catalog";
import { getProducts } from "@/sanity/lib/queries";
import {
  WISHLIST_EVENT,
  getSavedProducts,
  toggleSavedProduct,
} from "@/lib/wishlist";
import {
  CART_EVENT,
  addToCart,
  getCartItems,
  updateCartQty,
  type CartItem,
} from "@/lib/cart";
import { Heart, Minus, Plus, Search, Sparkles, X } from "lucide-react";

type SortOption = "featured" | "price-asc" | "price-desc";

function ShopProductCard({
  product,
  isSaved,
  cartQty,
  onToggleSave,
  onAddToCart,
  onQtyChange,
}: {
  product: ProductItem;
  isSaved: boolean;
  cartQty: number;
  onToggleSave: (id: number) => void;
  onAddToCart: (id: number) => void;
  onQtyChange: (id: number, qty: number) => void;
}) {
  return (
    <div className="group relative w-full overflow-hidden flex flex-col rounded-[28px] sm:rounded-[42px] border-[3px] border-white bg-white shadow-[0_8px_20px_rgba(59,36,24,0.10)] hover:-translate-y-1.5 transition-all duration-300">
      <Link
        href={`/shop/${product.slug}`}
        className="relative w-full aspect-[4/5] overflow-hidden bg-white block"
      >
        <img
          src={product.image}
          alt={product.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(to top, rgba(59, 36, 24, 0.95) 0%, rgba(59, 36, 24, 0.33) 48%, transparent 100%)",
          }}
        />
        <div className="absolute top-0 inset-x-0 p-3 sm:p-[20px] flex items-center justify-between gap-2 z-10">
          <span className="px-2.5 py-1 rounded-full bg-[#3B2418]/80 backdrop-blur-md text-white text-[9px] font-extrabold uppercase tracking-wider truncate">
            {product.badge}
          </span>
          <span className="px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-[#3B2418]/10 text-[#3B2418] text-xs sm:text-sm font-bold tracking-tight shrink-0">
            ₹{product.price}
          </span>
        </div>
        <div className="absolute inset-x-0 bottom-0 p-3 sm:p-[20px] z-10 text-left">
          <div className="text-[9px] sm:text-[10px] font-bold tracking-[0.2em] uppercase text-[#8EC5FF] mb-1 truncate">
            {product.category}
          </div>
          <h3 className="text-[11px] sm:text-sm md:text-base font-black tracking-wide uppercase leading-tight text-[#FFFFFF] line-clamp-2">
            {product.title}
          </h3>
        </div>
      </Link>

      <div className="grid grid-cols-2 border-t border-[#3B2418]/12 text-[10px] sm:text-xs font-extrabold uppercase">
        <button
          type="button"
          onClick={() => onToggleSave(product.id)}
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
              onClick={() => onQtyChange(product.id, cartQty - 1)}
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
              onClick={() => onQtyChange(product.id, cartQty + 1)}
              aria-label="Increase quantity"
              className="w-7 h-7 rounded-full hover:bg-[#8EC5FF] hover:text-[#3B2418] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onAddToCart(product.id)}
            className="py-2.5 sm:py-3 bg-[#3B2418] hover:bg-[#8EC5FF] text-[#FFFFFF] hover:text-[#3B2418] flex items-center justify-center transition-colors cursor-pointer"
          >
            <span>Add to Cart</span>
          </button>
        )}
      </div>
    </div>
  );
}

function ShopContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category");

  const [activeCategory, setActiveCategory] = useState<string>(() => {
    if (
      initialCategory &&
      MARKETPLACE_CATEGORIES.includes(
        initialCategory as (typeof MARKETPLACE_CATEGORIES)[number]
      )
    ) {
      return initialCategory;
    }
    return "All";
  });
  const [products, setProducts] = useState<ProductItem[]>(FEATURED_PRODUCTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  useEffect(() => {
    void getProducts().then(setProducts);
  }, []);

  useEffect(() => {
    if (
      initialCategory &&
      MARKETPLACE_CATEGORIES.includes(
        initialCategory as (typeof MARKETPLACE_CATEGORIES)[number]
      )
    ) {
      void Promise.resolve().then(() =>
        setActiveCategory((prev) =>
          prev === initialCategory ? prev : initialCategory
        )
      );
    }
  }, [initialCategory]);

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

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = products.filter((product) => {
      const matchesCat =
        activeCategory === "All" || product.category === activeCategory;
      const matchesQuery =
        !query ||
        product.title.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query);
      return matchesCat && matchesQuery;
    });

    if (sortBy === "price-asc") return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc") return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, activeCategory, searchQuery, sortBy]);

  const toggleSave = (id: number) => setSavedIds(toggleSavedProduct(id));
  const handleAddToCart = (id: number) => setCartItems(addToCart(id, 1));
  const handleQtyChange = (id: number, qty: number) =>
    setCartItems(updateCartQty(id, qty));

  const renderCard = (product: ProductItem) => (
    <ShopProductCard
      key={product.id}
      product={product}
      isSaved={savedIds.includes(product.id)}
      cartQty={cartItems.find((i) => i.productId === product.id)?.qty ?? 0}
      onToggleSave={toggleSave}
      onAddToCart={handleAddToCart}
      onQtyChange={handleQtyChange}
    />
  );

  const makerKits = products.filter((p) =>
    ["DIY Kits", "Crochet & Yarn", "Gift & Packaging", "Art & Painting"].includes(
      p.category
    )
  ).slice(0, 4);

  return (
    <main className="flex-1 w-full">
      {/* EXPLORE THE ARK — #26 Faded Cream + 2x2 Taped Product Polaroids Hero */}
      <section className="relative w-full overflow-hidden bg-[#FBF8F4] text-[#3B2418] pt-24 sm:pt-30 pb-12 sm:pb-16 px-4 sm:px-6 md:px-10">
        <img
          src={FEATURED_PRODUCTS[2]?.image ?? "/hero/hero-bg-5.jpg"}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(to bottom, #FBF8F4 0%, rgba(251,248,244,0.75) 50%, #FBF8F4 100%)",
          }}
        />

        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center">
            {/* Left Column: Editorial Copy, Quick Pills & Delivery */}
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#3B2418]/70">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8EC5FF]" />
                <span>Makers Ark Studio Catalogue</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-black uppercase tracking-tight leading-[0.98]">
                Explore the Ark.
              </h1>

              <p className="text-xs sm:text-sm text-[#3B2418]/75 font-light max-w-md leading-relaxed">
                Studio-tested art pigments, 180 GSM archival paper, solid teak frames, and ready-to-make DIY kits.
              </p>
            </div>

            {/* Right Column: Stacked Paper Deck + 2x2 Taped Product Polaroids */}
            <div className="lg:col-span-6 relative py-3 px-2 sm:px-0">
              <div
                aria-hidden="true"
                className="pointer-events-none block absolute inset-2 sm:inset-3 rounded-[24px] bg-[#E8DCCA]/75 -rotate-3"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none block absolute inset-2 sm:inset-3 rounded-[24px] bg-[#8EC5FF]/35 rotate-2"
              />

              <div className="relative z-10 grid grid-cols-2 gap-3.5 sm:gap-4">
                {FEATURED_PRODUCTS.slice(0, 4).map((prod, idx) => (
                  <Link
                    key={prod.id}
                    href={`/shop/${prod.slug}`}
                    className={`group relative bg-white p-2 sm:p-2.5 pb-3 sm:pb-3.5 rounded-md shadow-lg border border-[#3B2418]/10 transition-all duration-300 hover:rotate-0 hover:-translate-y-1 hover:z-20 ${
                      idx % 2 === 0 ? "-rotate-2" : "rotate-2"
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className="w-12 sm:w-14 h-3 bg-[#8EC5FF]/75 absolute -top-1.5 left-1/2 -translate-x-1/2 rotate-1 shadow-sm"
                    />
                    <div className="aspect-square overflow-hidden bg-[#F2E8DA]">
                      <img
                        src={prod.image}
                        alt={prod.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <p className="mt-2 text-[11px] font-extrabold text-center text-[#3B2418] truncate">
                      {prod.title}
                    </p>
                    <p className="text-[10px] font-bold text-center text-[#2B7EA8]">
                      ₹{prod.price}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* THE MAKER'S SHELF — All Products */}
      <section
        id="makers-shelf"
        className="w-full bg-[#FBF8F4] py-14 sm:py-20 px-4 sm:px-6 md:px-10 border-t border-[#3B2418]/10 scroll-mt-24"
      >
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 mb-6 border-b border-[#3B2418]/10">
            <div className="space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#2B7EA8]">
                Curated Studio Supplies
              </p>
              <div className="flex items-baseline justify-between gap-4 lg:justify-start">
                <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-[#3B2418] leading-none">
                  The Maker&apos;s Shelf.
                </h2>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#3B2418]/50 shrink-0">
                  {String(filteredProducts.length).padStart(2, "0")} /{" "}
                  {String(FEATURED_PRODUCTS.length).padStart(2, "0")}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-1.5 p-1.5 rounded-2xl sm:rounded-full bg-white border border-[#3B2418]/12 shadow-[0_8px_24px_-8px_rgba(59,36,24,0.08)]">
              <div className="flex items-center gap-2.5 px-3.5 py-2 sm:py-1.5 rounded-xl sm:rounded-full bg-[#FBF8F4] sm:bg-transparent focus-within:ring-2 focus-within:ring-[#8EC5FF]/40 w-full sm:w-56 transition-all">
                <Search className="w-4 h-4 text-[#2B7EA8] shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search supplies..."
                  className="w-full bg-transparent text-xs font-semibold text-[#3B2418] placeholder:text-[#3B2418]/45 outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="cursor-pointer p-0.5 rounded-full hover:bg-[#3B2418]/10"
                  >
                    <X className="w-3.5 h-3.5 text-[#3B2418]/60" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-3 sm:inline-flex items-center gap-1 p-1 rounded-xl sm:rounded-full bg-[#F2E8DA]/80 border border-[#3B2418]/8">
                {(
                  [
                    ["featured", "Featured"],
                    ["price-asc", "Price ↑"],
                    ["price-desc", "Price ↓"],
                  ] as [SortOption, string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSortBy(key)}
                    className={`px-3 py-1.5 rounded-lg sm:rounded-full text-[11px] font-extrabold uppercase tracking-wide cursor-pointer transition-all text-center ${
                      sortBy === key
                        ? "bg-[#3B2418] text-white shadow-sm"
                        : "text-[#3B2418]/75 hover:text-[#3B2418]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Indexed Collection Chips */}
          <div className="-mx-4 px-4 overflow-x-auto no-scrollbar snap-x snap-proximity scroll-pl-4 scroll-smooth py-6 -my-3.5 mb-5 sm:mb-7 [mask-image:linear-gradient(to_right,black_0%,black_calc(100%-24px),transparent_100%)] sm:[mask-image:none]">
            <div className="inline-flex items-center gap-2 sm:gap-2.5 whitespace-nowrap pr-6 sm:pr-4">
              {MARKETPLACE_CATEGORIES.map((category, idx) => {
                const count =
                  category === "All"
                    ? FEATURED_PRODUCTS.length
                    : FEATURED_PRODUCTS.filter((p) => p.category === category)
                        .length;
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={`snap-start inline-flex items-center gap-2 px-3.5 py-2 sm:px-4 rounded-full text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.11em] transition-all cursor-pointer active:scale-95 ${
                      isActive
                        ? "bg-[#3B2418] text-white border border-[#3B2418] shadow-[0_4px_10px_rgba(59,36,24,0.16)]"
                        : "bg-white text-[#3B2418]/85 border border-[#3B2418]/12 shadow-[0_2px_6px_rgba(59,36,24,0.04)]"
                    }`}
                  >
                    <span
                      className={`text-[10px] font-bold ${
                        isActive ? "text-[#F2E8DA]/70" : "text-[#3B2418]/45"
                      }`}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{category}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-black leading-none ${
                        isActive
                          ? "bg-[#8EC5FF] text-[#3B2418]"
                          : "bg-[#F2E8DA] text-[#3B2418]"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-3xl bg-[#F2E8DA]/60 p-10 text-center">
              <p className="text-sm font-black uppercase mb-3">
                No matching supplies found
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("All");
                  setSearchQuery("");
                }}
                className="px-5 py-2.5 rounded-full bg-[#3B2418] text-white text-xs font-extrabold uppercase cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {filteredProducts.map(renderCard)}
            </div>
          )}
        </div>
      </section>

      {/* THE MAKER'S KITS — DIY & Starter Kits */}
      <section
        id="makers-kits"
        className="w-full bg-[#3B2418] text-white py-14 sm:py-20 px-4 sm:px-6 md:px-10 scroll-mt-24"
      >
        <div className="max-w-6xl mx-auto">
          <div className="flex items-end justify-between gap-3 mb-7">
            <h2 className="text-xl sm:text-3xl font-black uppercase tracking-tight">
              The Maker&apos;s{" "}
              <span className="text-[#8EC5FF]">Kits.</span>
            </h2>
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-[#8EC5FF]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>DIY &amp; Starter Kits</span>
            </span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {makerKits.map(renderCard)}
          </div>
        </div>
      </section>
    </main>
  );
}

export default function ShopPage() {
  return (
    <div className="min-h-screen w-full flex flex-col bg-[#FBF8F4] text-[#3B2418] selection:bg-[#8EC5FF] selection:text-[#3B2418]">
      <Navbar />
      <Suspense
        fallback={
          <div className="flex-1 max-w-6xl w-full mx-auto pt-32 pb-24 px-4 sm:px-6 md:px-10 text-sm font-bold text-[#3B2418]/60">
            Loading Explore the Ark...
          </div>
        }
      >
        <ShopContent />
      </Suspense>
      <Footer />
    </div>
  );
}
