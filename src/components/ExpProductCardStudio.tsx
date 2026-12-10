"use client";

import React, { useState } from "react";
import {
  Check,
  Copy,
  Heart,
  RotateCcw,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Star,
  X,
} from "lucide-react";

type VariantMode =
  | "all"
  | "vertical"
  | "horizontal"
  | "compact"
  | "strip"
  | "cart";

type ShadowLevel = "none" | "soft" | "elevated";
type ButtonShape = "pill" | "rounded" | "sharp";
type DensityLevel = "compact" | "balanced" | "spacious";

type StudioConfig = {
  variant: VariantMode;
  accentColor: string;
  cardBg: string;
  textColor: string;
  mutedColor: string;
  imageBg: string;
  useProductImage: boolean;
  productImage: string;
  code: string;
  title: string;
  currency: string;
  price: string;
  description: string;
  badge: string;
  showCode: boolean;
  showDescription: boolean;
  showColors: boolean;
  showSizes: boolean;
  showWishlist: boolean;
  showBadge: boolean;
  cardRadius: number;
  imageRadius: number;
  shadow: ShadowLevel;
  buttonShape: ButtonShape;
  density: DensityLevel;
  buttonText: string;
};

const DEFAULT_CONFIG: StudioConfig = {
  variant: "all",
  accentColor: "#0088C2",
  cardBg: "#FFFFFF",
  textColor: "#111827",
  mutedColor: "#6B7280",
  imageBg: "linear-gradient(135deg, #4FB3DF 0%, #0E6E9E 52%, #194A6D 100%)",
  useProductImage: false,
  productImage: "/products/product-1.png",
  code: "Code #23232323",
  title: "Name Products Card Design",
  currency: "$",
  price: "59.99",
  description:
    "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat.",
  badge: "NEW DROP",
  showCode: true,
  showDescription: true,
  showColors: true,
  showSizes: true,
  showWishlist: true,
  showBadge: false,
  cardRadius: 28,
  imageRadius: 22,
  shadow: "soft",
  buttonShape: "pill",
  density: "balanced",
  buttonText: "ADD TO CART",
};

const PRESET_THEMES = [
  {
    name: "Ocean Kit",
    accentColor: "#0088C2",
    cardBg: "#FFFFFF",
    textColor: "#111827",
    mutedColor: "#6B7280",
    imageBg: "linear-gradient(135deg, #4FB3DF 0%, #0E6E9E 52%, #194A6D 100%)",
  },
  {
    name: "MakersArk",
    accentColor: "#3B2418",
    cardBg: "#FFFFFF",
    textColor: "#3B2418",
    mutedColor: "#7A5E4D",
    imageBg: "linear-gradient(135deg, #F2E8DA 0%, #D9C3A8 55%, #8EC5FF 100%)",
  },
  {
    name: "Sky Studio",
    accentColor: "#8EC5FF",
    cardBg: "#FAF5EE",
    textColor: "#3B2418",
    mutedColor: "#7A5E4D",
    imageBg: "linear-gradient(135deg, #8EC5FF 0%, #3B2418 100%)",
  },
  {
    name: "Obsidian",
    accentColor: "#38BDF8",
    cardBg: "#141417",
    textColor: "#F9FAFB",
    mutedColor: "#9CA3AF",
    imageBg: "linear-gradient(135deg, #1E293B 0%, #0F172A 60%, #38BDF8 100%)",
  },
];

const SWATCH_COLORS = [
  "#9CA3AF",
  "#374151",
  "#D92D20",
  "#1570EF",
  "#65A30D",
  "#E5C787",
  "#38BDF8",
  "#7C3AED",
  "#EA580C",
];

const SIZES = [
  { label: "S", available: true },
  { label: "M", available: true },
  { label: "L", available: true },
  { label: "XL", available: false },
  { label: "XXL", available: true },
  { label: "XXXL", available: false },
];

const FILTER_SIZES = ["XS", "S", "M", "L", "X", "XL"];

const PRODUCT_IMAGES = [
  { label: "Gradient", value: "gradient" },
  { label: "Brush Set", value: "/products/product-1.png" },
  { label: "Notebook", value: "/products/product-2.webp" },
  { label: "Clay Kit", value: "/products/product-3.png" },
  { label: "Frame", value: "/products/product-4.png" },
];

export default function ExpProductCardStudio() {
  const [config, setConfig] = useState<StudioConfig>(DEFAULT_CONFIG);
  const [selectedColor, setSelectedColor] = useState(0);
  const [selectedSize, setSelectedSize] = useState("L");
  const [wishlisted, setWishlisted] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);

  // Interactive demo state for Filter, Search, and Cart row
  const [searchQuery, setSearchQuery] = useState("");
  const [priceMin, setPriceMin] = useState(12);
  const [priceMax, setPriceMax] = useState(59);
  const [activeFilters, setActiveFilters] = useState<string[]>([
    "ACTIVE-1",
    "ACTIVE-2",
    "ACTIVE-3",
  ]);
  const [filterSize, setFilterSize] = useState("L");
  const [filterColor, setFilterColor] = useState(2);
  const [cartRemoved, setCartRemoved] = useState(false);

  const shadowCss =
    config.shadow === "none"
      ? "none"
      : config.shadow === "soft"
        ? "0 14px 34px rgba(17, 24, 39, 0.08)"
        : "0 24px 50px rgba(17, 24, 39, 0.16)";

  const btnRadiusClass =
    config.buttonShape === "pill"
      ? "rounded-full"
      : config.buttonShape === "rounded"
        ? "rounded-xl"
        : "rounded-none";

  const padClass =
    config.density === "compact"
      ? "p-3.5"
      : config.density === "balanced"
        ? "p-5"
        : "p-6 sm:p-7";

  const triggerAdd = () => {
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1400);
  };

  const toggleFilterPill = (key: string) => {
    setActiveFilters((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const copyConfig = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(config, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const MediaBox = ({ className = "" }: { className?: string }) => (
    <div
      className={`relative overflow-hidden shrink-0 ${className}`}
      style={{
        borderRadius: `${config.imageRadius}px`,
        background: config.imageBg,
      }}
    >
      {config.useProductImage ? (
        <img
          src={config.productImage}
          alt={config.title}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full relative">
          <div
            className="absolute -top-6 -left-6 w-32 h-32 rounded-full opacity-35 blur-2xl"
            style={{ background: "#FFFFFF" }}
          />
          <div
            className="absolute -bottom-8 -right-6 w-36 h-36 rounded-full opacity-30 blur-2xl"
            style={{ background: "#000000" }}
          />
        </div>
      )}
      {config.showBadge && (
        <span
          className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-white shadow-sm"
          style={{ backgroundColor: config.accentColor }}
        >
          {config.badge}
        </span>
      )}
    </div>
  );

  const ColorRow = ({ compact = false }: { compact?: boolean }) =>
    config.showColors ? (
      <div>
        <p
          className="text-[9px] font-bold uppercase tracking-wider mb-1.5"
          style={{ color: config.mutedColor }}
        >
          PRODUCT OPTIONS
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          {SWATCH_COLORS.map((hex, idx) => {
            const active = selectedColor === idx;
            return (
              <button
                key={hex}
                type="button"
                onClick={() => setSelectedColor(idx)}
                aria-label={`Select color ${hex}`}
                className={`${compact ? "w-4 h-4" : "w-5 h-5"} rounded-full transition-transform cursor-pointer flex items-center justify-center ${
                  active ? "scale-110 ring-2 ring-offset-1" : "hover:scale-105"
                }`}
                style={{
                  backgroundColor: hex,
                  outlineColor: config.accentColor,
                }}
              />
            );
          })}
        </div>
      </div>
    ) : null;

  const SizeRow = () =>
    config.showSizes ? (
      <div>
        <p
          className="text-[9px] font-bold uppercase tracking-wider mb-1.5"
          style={{ color: config.mutedColor }}
        >
          PRODUCT OPTIONS
        </p>
        <div className="flex flex-wrap items-center gap-2.5">
          {SIZES.map((sz) => {
            const active = selectedSize === sz.label;
            return (
              <button
                key={sz.label}
                type="button"
                disabled={!sz.available}
                onClick={() => setSelectedSize(sz.label)}
                className={`text-xs font-extrabold transition-colors ${
                  !sz.available
                    ? "opacity-30 cursor-not-allowed"
                    : "cursor-pointer"
                }`}
                style={{
                  color: active ? config.accentColor : config.textColor,
                  textDecoration: active ? "underline" : "none",
                  textUnderlineOffset: "4px",
                }}
              >
                {sz.label}
              </button>
            );
          })}
        </div>
      </div>
    ) : null;

  const VerticalCard = () => (
    <div
      className={`w-full max-w-[330px] flex flex-col gap-3.5 transition-all ${padClass}`}
      style={{
        backgroundColor: config.cardBg,
        color: config.textColor,
        borderRadius: `${config.cardRadius}px`,
        boxShadow: shadowCss,
      }}
    >
      <MediaBox className="w-full aspect-[4/3]" />
      <div className="flex flex-col gap-2.5">
        {config.showCode && (
          <p
            className="text-[11px] font-semibold"
            style={{ color: config.mutedColor }}
          >
            {config.code}
          </p>
        )}
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-extrabold leading-snug">
            {config.title}
          </h3>
          <span className="text-xl font-black shrink-0">
            {config.currency}
            {config.price}
          </span>
        </div>
        {config.showDescription && (
          <div>
            <p
              className="text-[9px] font-bold uppercase tracking-wider mb-1"
              style={{ color: config.mutedColor }}
            >
              DESCRIPTION
            </p>
            <p
              className="text-[11px] leading-relaxed line-clamp-3"
              style={{ color: config.mutedColor }}
            >
              {config.description}
            </p>
          </div>
        )}
        <ColorRow />
        <SizeRow />
      </div>
      <div className="flex items-center gap-2.5 pt-1">
        {config.showWishlist && (
          <button
            type="button"
            onClick={() => setWishlisted((w) => !w)}
            aria-label="Toggle wishlist"
            className={`w-11 h-11 shrink-0 flex items-center justify-center transition-all cursor-pointer ${btnRadiusClass}`}
            style={{
              backgroundColor: config.accentColor,
              color: "#FFFFFF",
            }}
          >
            <Heart className={`w-5 h-5 ${wishlisted ? "fill-current" : ""}`} />
          </button>
        )}
        <button
          type="button"
          onClick={triggerAdd}
          className={`flex-1 h-11 px-5 text-xs font-extrabold uppercase tracking-wider text-white transition-all cursor-pointer active:scale-[0.98] ${btnRadiusClass}`}
          style={{ backgroundColor: config.accentColor }}
        >
          {addedFeedback ? "ADDED ✓" : config.buttonText}
        </button>
      </div>
    </div>
  );

  const HorizontalCard = () => (
    <div
      className={`w-full flex flex-col sm:flex-row gap-5 transition-all ${padClass}`}
      style={{
        backgroundColor: config.cardBg,
        color: config.textColor,
        borderRadius: `${config.cardRadius}px`,
        boxShadow: shadowCss,
      }}
    >
      <MediaBox className="w-full sm:w-[42%] aspect-square sm:aspect-auto sm:min-h-[240px]" />
      <div className="flex-1 flex flex-col justify-between gap-3">
        <div className="flex flex-col gap-2">
          {config.showCode && (
            <p
              className="text-[11px] font-semibold"
              style={{ color: config.mutedColor }}
            >
              {config.code}
            </p>
          )}
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-lg font-extrabold leading-snug">
              {config.title}
            </h3>
            <span className="text-xl font-black shrink-0">
              {config.currency}
              {config.price}
            </span>
          </div>
          {config.showDescription && (
            <div>
              <p
                className="text-[9px] font-bold uppercase tracking-wider mb-1"
                style={{ color: config.mutedColor }}
              >
                DESCRIPTION
              </p>
              <p
                className="text-[11px] leading-relaxed line-clamp-2"
                style={{ color: config.mutedColor }}
              >
                {config.description}
              </p>
            </div>
          )}
          <ColorRow compact />
          <SizeRow />
        </div>
        <div className="flex items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={triggerAdd}
            className={`flex-1 h-10 px-5 text-xs font-extrabold uppercase tracking-wider text-white transition-all cursor-pointer active:scale-[0.98] ${btnRadiusClass}`}
            style={{ backgroundColor: config.accentColor }}
          >
            {addedFeedback ? "ADDED ✓" : config.buttonText}
          </button>
          {config.showWishlist && (
            <button
              type="button"
              onClick={() => setWishlisted((w) => !w)}
              aria-label="Toggle wishlist"
              className={`w-12 h-10 shrink-0 flex items-center justify-center transition-all cursor-pointer ${btnRadiusClass}`}
              style={{
                backgroundColor: config.accentColor,
                color: "#FFFFFF",
              }}
            >
              <Heart
                className={`w-4 h-4 ${wishlisted ? "fill-current" : ""}`}
              />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  const CompactCard = () => (
    <div
      className={`w-full max-w-[260px] flex flex-col gap-3 transition-all ${padClass}`}
      style={{
        backgroundColor: config.cardBg,
        color: config.textColor,
        borderRadius: `${config.cardRadius}px`,
        boxShadow: shadowCss,
      }}
    >
      <MediaBox className="w-full aspect-[16/10]" />
      {config.showCode && (
        <p
          className="text-[10px] font-semibold -mb-1.5"
          style={{ color: config.mutedColor }}
        >
          {config.code}
        </p>
      )}
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-extrabold leading-snug">{config.title}</h3>
        <span className="text-base font-black shrink-0">
          {config.currency}
          {config.price}
        </span>
      </div>
      <div className="flex items-center gap-2 pt-0.5">
        {config.showWishlist && (
          <button
            type="button"
            onClick={() => setWishlisted((w) => !w)}
            aria-label="Toggle wishlist"
            className={`w-9 h-9 shrink-0 flex items-center justify-center border transition-all cursor-pointer ${btnRadiusClass}`}
            style={{
              borderColor: config.accentColor,
              color: config.accentColor,
              backgroundColor: wishlisted ? `${config.accentColor}15` : "transparent",
            }}
          >
            <Heart className={`w-4 h-4 ${wishlisted ? "fill-current" : ""}`} />
          </button>
        )}
        <button
          type="button"
          onClick={triggerAdd}
          className={`flex-1 h-9 px-3 text-[11px] font-extrabold uppercase tracking-wider text-white transition-all cursor-pointer active:scale-[0.98] ${btnRadiusClass}`}
          style={{ backgroundColor: config.accentColor }}
        >
          {addedFeedback ? "ADDED ✓" : config.buttonText}
        </button>
      </div>
    </div>
  );

  const StripCard = () => (
    <div
      className="w-full flex items-center justify-between gap-3 sm:gap-4 p-2.5 sm:p-3 transition-all"
      style={{
        backgroundColor: config.cardBg,
        color: config.textColor,
        borderRadius: `${Math.max(config.cardRadius, 24)}px`,
        boxShadow: shadowCss,
      }}
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <MediaBox className="w-20 sm:w-28 h-12 sm:h-14" />
        <div className="min-w-0">
          {config.showCode && (
            <p
              className="text-[10px] font-semibold truncate"
              style={{ color: config.mutedColor }}
            >
              {config.code}
            </p>
          )}
          <h3 className="text-sm sm:text-base font-extrabold truncate">
            {config.title}
          </h3>
        </div>
      </div>
      <div className="flex items-center gap-2.5 sm:gap-4 shrink-0 pr-1">
        <span className="text-base sm:text-lg font-black">
          {config.currency}
          {config.price}
        </span>
        <button
          type="button"
          onClick={triggerAdd}
          aria-label="Add to cart"
          className="w-9 h-9 rounded-full flex items-center justify-center text-white cursor-pointer transition-transform active:scale-95"
          style={{ backgroundColor: config.accentColor }}
        >
          <ShoppingBag className="w-4 h-4" />
        </button>
        {config.showWishlist && (
          <button
            type="button"
            onClick={() => setWishlisted((w) => !w)}
            aria-label="Wishlist"
            className="w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer transition-transform active:scale-95"
            style={{
              borderColor: `${config.accentColor}40`,
              color: config.accentColor,
            }}
          >
            <Heart className={`w-4 h-4 ${wishlisted ? "fill-current" : ""}`} />
          </button>
        )}
      </div>
    </div>
  );

  const CartRowCard = () =>
    cartRemoved ? (
      <div
        className="w-full flex items-center justify-between px-5 py-3 text-xs font-bold"
        style={{
          backgroundColor: config.cardBg,
          color: config.mutedColor,
          borderRadius: "9999px",
          boxShadow: shadowCss,
        }}
      >
        <span>Item removed from cart preview.</span>
        <button
          type="button"
          onClick={() => setCartRemoved(false)}
          className="underline font-extrabold cursor-pointer"
          style={{ color: config.accentColor }}
        >
          Restore
        </button>
      </div>
    ) : (
      <div
        className="w-full flex items-center justify-between gap-3 p-2.5 pr-4 transition-all"
        style={{
          backgroundColor: config.cardBg,
          color: config.textColor,
          borderRadius: "9999px",
          boxShadow: shadowCss,
        }}
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <MediaBox className="w-20 sm:w-28 h-11 sm:h-12" />
          <div className="min-w-0">
            {config.showCode && (
              <p
                className="text-[10px] font-semibold truncate"
                style={{ color: config.mutedColor }}
              >
                {config.code}
              </p>
            )}
            <h3 className="text-sm sm:text-base font-extrabold truncate">
              Products Card in Cart
            </h3>
          </div>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <span className="text-base sm:text-lg font-black">
            {config.currency}
            {config.price}
          </span>
          <button
            type="button"
            onClick={() => setCartRemoved(true)}
            aria-label="Remove item"
            className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* LEFT: A-Z Customizer Panel */}
      <aside className="xl:col-span-4 rounded-3xl bg-white border border-[#3B2418]/12 shadow-sm p-5 space-y-5 xl:sticky xl:top-6">
        <div className="flex items-center justify-between pb-3 border-b border-[#3B2418]/10">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#3B2418]" />
            <h2 className="text-sm font-black uppercase tracking-wider text-[#3B2418]">
              A–Z Card Customizer
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={copyConfig}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F2E8DA] hover:bg-[#3B2418] hover:text-white text-[10px] font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
            >
              {copiedJson ? (
                <Check className="w-3 h-3" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
              <span>{copiedJson ? "Copied" : "JSON"}</span>
            </button>
            <button
              type="button"
              onClick={() => setConfig(DEFAULT_CONFIG)}
              title="Reset to default"
              className="p-1.5 rounded-full bg-[#F2E8DA] hover:bg-[#3B2418] hover:text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Variant Switcher */}
        <div>
          <label className="block text-[10px] font-extrabold uppercase tracking-wider text-[#3B2418]/70 mb-2">
            Layout Variant
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                ["all", "Full UI Kit"],
                ["vertical", "Vertical"],
                ["horizontal", "Wide"],
                ["compact", "Compact"],
                ["strip", "List Strip"],
                ["cart", "Cart Row"],
              ] as [VariantMode, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setConfig((c) => ({ ...c, variant: key }))}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                  config.variant === key
                    ? "bg-[#3B2418] text-white"
                    : "bg-[#F2E8DA]/70 text-[#3B2418] hover:bg-[#F2E8DA]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Theme Presets & Color Pickers */}
        <div>
          <label className="block text-[10px] font-extrabold uppercase tracking-wider text-[#3B2418]/70 mb-2">
            Theme Presets
          </label>
          <div className="grid grid-cols-2 gap-1.5 mb-3">
            {PRESET_THEMES.map((t) => (
              <button
                key={t.name}
                type="button"
                onClick={() =>
                  setConfig((c) => ({
                    ...c,
                    accentColor: t.accentColor,
                    cardBg: t.cardBg,
                    textColor: t.textColor,
                    mutedColor: t.mutedColor,
                    imageBg: t.imageBg,
                  }))
                }
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-[#3B2418]/12 hover:border-[#3B2418]/40 text-xs font-bold text-[#3B2418] cursor-pointer"
              >
                <span
                  className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/10"
                  style={{ backgroundColor: t.accentColor }}
                />
                <span className="truncate">{t.name}</span>
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            <label className="flex flex-col gap-1 text-[10px] font-bold text-[#3B2418]/75">
              Accent
              <input
                type="color"
                value={config.accentColor}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, accentColor: e.target.value }))
                }
                className="w-full h-8 rounded-lg cursor-pointer border border-[#3B2418]/15"
              />
            </label>
            <label className="flex flex-col gap-1 text-[10px] font-bold text-[#3B2418]/75">
              Card Bg
              <input
                type="color"
                value={config.cardBg}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, cardBg: e.target.value }))
                }
                className="w-full h-8 rounded-lg cursor-pointer border border-[#3B2418]/15"
              />
            </label>
            <label className="flex flex-col gap-1 text-[10px] font-bold text-[#3B2418]/75">
              Text
              <input
                type="color"
                value={config.textColor}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, textColor: e.target.value }))
                }
                className="w-full h-8 rounded-lg cursor-pointer border border-[#3B2418]/15"
              />
            </label>
          </div>
        </div>

        {/* Content Fields */}
        <div className="space-y-2.5">
          <label className="block text-[10px] font-extrabold uppercase tracking-wider text-[#3B2418]/70">
            Content (A–Z)
          </label>
          <input
            type="text"
            value={config.title}
            onChange={(e) =>
              setConfig((c) => ({ ...c, title: e.target.value }))
            }
            placeholder="Product Title"
            className="w-full px-3 py-2 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-xs font-semibold outline-none focus:border-[#3B2418]"
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              value={config.code}
              onChange={(e) =>
                setConfig((c) => ({ ...c, code: e.target.value }))
              }
              placeholder="Code #"
              className="col-span-2 px-3 py-2 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-xs font-semibold outline-none focus:border-[#3B2418]"
            />
            <div className="flex gap-1">
              <input
                type="text"
                value={config.currency}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, currency: e.target.value }))
                }
                className="w-9 px-2 py-2 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-xs font-bold text-center outline-none"
              />
              <input
                type="text"
                value={config.price}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, price: e.target.value }))
                }
                className="w-full px-2 py-2 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-xs font-bold outline-none"
              />
            </div>
          </div>
          <textarea
            rows={2}
            value={config.description}
            onChange={(e) =>
              setConfig((c) => ({ ...c, description: e.target.value }))
            }
            className="w-full px-3 py-2 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-xs outline-none focus:border-[#3B2418]"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={config.buttonText}
              onChange={(e) =>
                setConfig((c) => ({ ...c, buttonText: e.target.value }))
              }
              placeholder="Button Label"
              className="px-3 py-2 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-xs font-bold outline-none"
            />
            <select
              value={config.useProductImage ? config.productImage : "gradient"}
              onChange={(e) => {
                const val = e.target.value;
                setConfig((c) => ({
                  ...c,
                  useProductImage: val !== "gradient",
                  productImage:
                    val !== "gradient" ? val : "/products/product-1.png",
                }));
              }}
              className="px-3 py-2 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-xs font-bold outline-none"
            >
              {PRODUCT_IMAGES.map((img) => (
                <option key={img.value} value={img.value}>
                  Media: {img.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Geometry & Style */}
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-[10px] font-bold text-[#3B2418]/75 mb-1">
              <span>Card Radius</span>
              <span>{config.cardRadius}px</span>
            </div>
            <input
              type="range"
              min={8}
              max={42}
              value={config.cardRadius}
              onChange={(e) =>
                setConfig((c) => ({
                  ...c,
                  cardRadius: Number(e.target.value),
                }))
              }
              className="w-full accent-[#3B2418]"
            />
          </div>
          <div>
            <div className="flex justify-between text-[10px] font-bold text-[#3B2418]/75 mb-1">
              <span>Image Radius</span>
              <span>{config.imageRadius}px</span>
            </div>
            <input
              type="range"
              min={4}
              max={34}
              value={config.imageRadius}
              onChange={(e) =>
                setConfig((c) => ({
                  ...c,
                  imageRadius: Number(e.target.value),
                }))
              }
              className="w-full accent-[#3B2418]"
            />
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {(["pill", "rounded", "sharp"] as ButtonShape[]).map((shape) => (
              <button
                key={shape}
                type="button"
                onClick={() => setConfig((c) => ({ ...c, buttonShape: shape }))}
                className={`py-1.5 rounded-lg text-[10px] font-extrabold uppercase cursor-pointer ${
                  config.buttonShape === shape
                    ? "bg-[#3B2418] text-white"
                    : "bg-[#F2E8DA]/70 text-[#3B2418]"
                }`}
              >
                Btn: {shape}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {(["none", "soft", "elevated"] as ShadowLevel[]).map((sh) => (
              <button
                key={sh}
                type="button"
                onClick={() => setConfig((c) => ({ ...c, shadow: sh }))}
                className={`py-1.5 rounded-lg text-[10px] font-extrabold uppercase cursor-pointer ${
                  config.shadow === sh
                    ? "bg-[#3B2418] text-white"
                    : "bg-[#F2E8DA]/70 text-[#3B2418]"
                }`}
              >
                Shadow: {sh}
              </button>
            ))}
          </div>
        </div>

        {/* Element Toggles */}
        <div>
          <label className="block text-[10px] font-extrabold uppercase tracking-wider text-[#3B2418]/70 mb-2">
            Visible Elements
          </label>
          <div className="grid grid-cols-2 gap-2 text-xs font-bold">
            {(
              [
                ["showCode", "Code #"],
                ["showDescription", "Description"],
                ["showColors", "Color Swatches"],
                ["showSizes", "Size Selector"],
                ["showWishlist", "Wishlist Heart"],
                ["showBadge", "Corner Badge"],
              ] as [keyof StudioConfig, string][]
            ).map(([field, label]) => (
              <label
                key={field}
                className="flex items-center gap-2 cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  checked={Boolean(config[field])}
                  onChange={(e) =>
                    setConfig((c) => ({ ...c, [field]: e.target.checked }))
                  }
                  className="accent-[#3B2418] w-3.5 h-3.5"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>
      </aside>

      {/* RIGHT: Live Preview Canvas */}
      <div className="xl:col-span-8 rounded-3xl bg-[#E5E7EB]/70 border border-[#3B2418]/10 p-5 sm:p-8">
        {config.variant === "all" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Top-Left Vertical Card */}
            <div className="lg:col-span-5 flex justify-center">
              <VerticalCard />
            </div>

            {/* Top-Right Wide Card + Compact Card */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <HorizontalCard />
              <div className="flex flex-col sm:flex-row gap-6 items-start">
                <CompactCard />
                {/* Search Line + Review Mini Stack */}
                <div className="flex-1 w-full flex flex-col gap-4">
                  {/* Search Line */}
                  <div
                    className="w-full p-1.5 rounded-full flex items-center gap-2"
                    style={{
                      backgroundColor: config.cardBg,
                      boxShadow: shadowCss,
                    }}
                  >
                    <div
                      className="flex-1 flex items-center gap-2.5 px-4 py-2 rounded-full text-white"
                      style={{ backgroundColor: config.accentColor }}
                    >
                      <Search className="w-4 h-4 shrink-0" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="SEARCH LINE"
                        className="w-full bg-transparent text-xs font-extrabold uppercase tracking-wider placeholder:text-white/85 outline-none"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery("")}
                          className="cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Customer Review Card */}
                  <div
                    className="w-full p-4 flex flex-col sm:flex-row gap-3 justify-between"
                    style={{
                      backgroundColor: config.cardBg,
                      color: config.textColor,
                      borderRadius: `${Math.min(config.cardRadius, 24)}px`,
                      boxShadow: shadowCss,
                    }}
                  >
                    <div className="shrink-0">
                      <p className="text-xs font-extrabold">Name Surname</p>
                      <div className="flex items-center gap-0.5 my-1 text-amber-400">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star key={n} className="w-3 h-3 fill-current" />
                        ))}
                      </div>
                      <div
                        className="flex items-center gap-2 text-[9px] font-bold uppercase"
                        style={{ color: config.mutedColor }}
                      >
                        <span>COLOR</span>
                        <span
                          className="w-2.5 h-2.5 rounded-sm inline-block"
                          style={{ backgroundColor: config.accentColor }}
                        />
                        <span>SIZE</span>
                        <span style={{ color: config.textColor }}>
                          {selectedSize}
                        </span>
                      </div>
                    </div>
                    <div className="text-[10px] leading-relaxed">
                      <p style={{ color: config.mutedColor }}>
                        Ut enim ad minim veniam, quis nostrud exercitation
                        ullamco laboris nisi ut aliquip ex ea commodo consequat.
                      </p>
                      <p
                        className="mt-1.5 font-semibold"
                        style={{ color: config.mutedColor }}
                      >
                        23 December 2022
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom-Left: Slim List Strip + Cart Row */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              <StripCard />
              <CartRowCard />
            </div>

            {/* Bottom-Right: Interactive Filter Panel */}
            <div className="lg:col-span-5">
              <div
                className="w-full p-5 space-y-4"
                style={{
                  backgroundColor: config.cardBg,
                  color: config.textColor,
                  borderRadius: `${config.cardRadius}px`,
                  boxShadow: shadowCss,
                }}
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black">Filter</h4>
                  <X className="w-4 h-4 opacity-60" />
                </div>

                {/* Price Range */}
                <div>
                  <p
                    className="text-[10px] font-bold mb-2"
                    style={{ color: config.mutedColor }}
                  >
                    Price range
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={5}
                      max={40}
                      value={priceMin}
                      onChange={(e) => setPriceMin(Number(e.target.value))}
                      className="w-full"
                      style={{ accentColor: config.accentColor }}
                    />
                    <input
                      type="range"
                      min={41}
                      max={150}
                      value={priceMax}
                      onChange={(e) => setPriceMax(Number(e.target.value))}
                      className="w-full"
                      style={{ accentColor: config.accentColor }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] font-bold mt-1">
                    <span>
                      {config.currency}
                      {priceMin}
                    </span>
                    <span>
                      {config.currency}
                      {priceMax}
                    </span>
                  </div>
                </div>

                {/* Name Filter Pills */}
                <div>
                  <p
                    className="text-[10px] font-bold mb-2"
                    style={{ color: config.mutedColor }}
                  >
                    Name filter
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      "ACTIVE-1",
                      "NOT-1",
                      "ACTIVE-2",
                      "NOT-2",
                      "MORE",
                      "BUTTON",
                      "ACTIVE-3",
                    ].map((pill) => {
                      const active = activeFilters.includes(pill);
                      const label = pill.startsWith("ACTIVE")
                        ? "ACTIVE"
                        : pill.startsWith("NOT")
                          ? "NOT ACTIVE"
                          : pill;
                      return (
                        <button
                          key={pill}
                          type="button"
                          onClick={() => toggleFilterPill(pill)}
                          className="px-3 py-1 rounded-full text-[9px] font-extrabold uppercase tracking-wider text-white cursor-pointer transition-opacity"
                          style={{
                            backgroundColor: config.accentColor,
                            opacity: active ? 1 : 0.4,
                          }}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Filter Sizes */}
                <div>
                  <p
                    className="text-[10px] font-bold mb-2"
                    style={{ color: config.mutedColor }}
                  >
                    Size
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {FILTER_SIZES.map((s) => {
                      const active = filterSize === s;
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setFilterSize(s)}
                          className="px-2.5 py-1 rounded-full text-[9px] font-extrabold text-white cursor-pointer"
                          style={{
                            backgroundColor: config.accentColor,
                            opacity: active ? 1 : 0.4,
                          }}
                        >
                          {s}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Filter Colors */}
                <div>
                  <p
                    className="text-[10px] font-bold mb-2"
                    style={{ color: config.mutedColor }}
                  >
                    Color
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {SWATCH_COLORS.map((hex, idx) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setFilterColor(idx)}
                        className={`w-6 h-6 rounded-md cursor-pointer border-2 ${
                          filterColor === idx
                            ? "border-black/60 scale-105"
                            : "border-transparent"
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveFilters([]);
                      setPriceMin(12);
                      setPriceMax(59);
                    }}
                    className={`flex-1 py-2 text-[10px] font-extrabold uppercase tracking-wider text-white cursor-pointer ${btnRadiusClass}`}
                    style={{
                      backgroundColor: config.accentColor,
                      opacity: 0.45,
                    }}
                  >
                    CLEAR
                  </button>
                  <button
                    type="button"
                    className={`flex-1 py-2 text-[10px] font-extrabold uppercase tracking-wider text-white cursor-pointer ${btnRadiusClass}`}
                    style={{ backgroundColor: config.accentColor }}
                  >
                    APPLY FILTER
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center min-h-[420px]">
            {config.variant === "vertical" && <VerticalCard />}
            {config.variant === "horizontal" && (
              <div className="w-full max-w-2xl">
                <HorizontalCard />
              </div>
            )}
            {config.variant === "compact" && <CompactCard />}
            {config.variant === "strip" && (
              <div className="w-full max-w-2xl">
                <StripCard />
              </div>
            )}
            {config.variant === "cart" && (
              <div className="w-full max-w-2xl">
                <CartRowCard />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
