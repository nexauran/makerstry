"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bookmark,
  Check,
  Copy,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";

type AspectMode = "4/5" | "1/1" | "3/4" | "16/10";
type ShadowMode = "none" | "soft" | "medium" | "deep";

type DeckConfig = {
  // Section
  sectionBg: string;
  sectionRadius: number;
  desktopCols: 2 | 3 | 4;
  mobileCols: 1 | 2;
  gridGap: number;
  // Back Paper Layers
  layerCount: 1 | 2 | 3;
  layer1Color: string;
  layer1Opacity: number;
  layer1Rotate: number;
  layer2Color: string;
  layer2Opacity: number;
  layer2Rotate: number;
  layer3Color: string;
  layer3Opacity: number;
  layer3Rotate: number;
  hoverFanExtra: number;
  offsetX: number;
  offsetY: number;
  // Top Card
  cardBg: string;
  textColor: string;
  tagColor: string;
  cardRadius: number;
  imageRadius: number;
  cardPadding: number;
  aspect: AspectMode;
  borderWidth: number;
  borderColor: string;
  shadow: ShadowMode;
  // Content & Accessories
  showTag: boolean;
  showTitle: boolean;
  showMeta: boolean;
  uppercaseTitle: boolean;
  serifTitle: boolean;
  showSaveBtn: boolean;
  showArrow: boolean;
  showPushpin: boolean;
  showWashiTape: boolean;
  showFolderTab: boolean;
  showSwatchDots: boolean;
};

const DEFAULT_CONFIG: DeckConfig = {
  sectionBg: "#F2E8DA",
  sectionRadius: 28,
  desktopCols: 4,
  mobileCols: 2,
  gridGap: 28,
  layerCount: 2,
  layer1Color: "#8EC5FF",
  layer1Opacity: 50,
  layer1Rotate: 3,
  layer2Color: "#3B2418",
  layer2Opacity: 18,
  layer2Rotate: -2,
  layer3Color: "#FFFFFF",
  layer3Opacity: 70,
  layer3Rotate: 5,
  hoverFanExtra: 3,
  offsetX: 0,
  offsetY: 0,
  cardBg: "#FFFFFF",
  textColor: "#3B2418",
  tagColor: "#2B7EA8",
  cardRadius: 18,
  imageRadius: 12,
  cardPadding: 10,
  aspect: "4/5",
  borderWidth: 0,
  borderColor: "#3B2418",
  shadow: "medium",
  showTag: true,
  showTitle: true,
  showMeta: false,
  uppercaseTitle: false,
  serifTitle: false,
  showSaveBtn: false,
  showArrow: false,
  showPushpin: false,
  showWashiTape: false,
  showFolderTab: false,
  showSwatchDots: false,
};

const PRESETS: { name: string; patch: Partial<DeckConfig> }[] = [
  { name: "Classic Sky", patch: DEFAULT_CONFIG },
  {
    name: "Obsidian Dark",
    patch: {
      sectionBg: "#18100C",
      cardBg: "#261A14",
      textColor: "#FFFFFF",
      tagColor: "#8EC5FF",
      layer1Color: "#8EC5FF",
      layer1Opacity: 40,
      layer2Color: "#F2E8DA",
      layer2Opacity: 25,
      borderWidth: 1,
      borderColor: "#3D2B22",
    },
  },
  {
    name: "Editorial Pinboard",
    patch: {
      sectionBg: "#EFE6D8",
      cardBg: "#FFFFFF",
      textColor: "#3B2418",
      tagColor: "#2B7EA8",
      cardRadius: 4,
      imageRadius: 2,
      showPushpin: true,
      showSaveBtn: true,
      aspect: "1/1",
    },
  },
  {
    name: "3-Layer Bold",
    patch: {
      sectionBg: "#FAF5EE",
      layerCount: 3,
      layer1Color: "#8EC5FF",
      layer1Opacity: 85,
      layer1Rotate: 4,
      layer2Color: "#3B2418",
      layer2Opacity: 90,
      layer2Rotate: -4,
      layer3Color: "#F2E8DA",
      layer3Opacity: 95,
      layer3Rotate: 7,
      showSwatchDots: true,
      showArrow: true,
    },
  },
];

const CARDS_DATA = [
  {
    id: 1,
    tag: "Art & Painting",
    title: "Gouache Botanical Study",
    meta: "15 min · Beginner",
    image: "/hero/hero-bg-1.jpg",
    href: "/shop?category=Art+%26+Painting",
  },
  {
    id: 2,
    tag: "Frames & Decor",
    title: "Gallery Wall Framing",
    meta: "25 min · Home Decor",
    image: "/hero/hero-bg-5.jpg",
    href: "/shop?category=Frames+%26+Decor",
  },
  {
    id: 3,
    tag: "Gift Craft",
    title: "Botanical Wax Seals",
    meta: "10 min · Packaging",
    image: "/hero/hero-bg-3.jpg",
    href: "/shop?category=Gift+%26+Packaging",
  },
  {
    id: 4,
    tag: "Crochet & Yarn",
    title: "Chunky Studio Tote",
    meta: "45 min · Weekend DIY",
    image: "/hero/hero-bg-8.jpg",
    href: "/shop?category=Crochet+%26+Yarn",
  },
];

export default function ExpPage() {
  const [config, setConfig] = useState<DeckConfig>(DEFAULT_CONFIG);
  const [savedIds, setSavedIds] = useState<number[]>([1]);
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const toggleSave = (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(config, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  const shadowCss =
    config.shadow === "none"
      ? "none"
      : config.shadow === "soft"
        ? "0 6px 16px rgba(59,36,24,0.08)"
        : config.shadow === "medium"
          ? "0 12px 26px rgba(59,36,24,0.14)"
          : "0 22px 44px rgba(59,36,24,0.24)";

  const aspectClass =
    config.aspect === "4/5"
      ? "aspect-[4/5]"
      : config.aspect === "1/1"
        ? "aspect-square"
        : config.aspect === "3/4"
          ? "aspect-[3/4]"
          : "aspect-[16/10]";

  const gridColsClass = `grid ${
    config.mobileCols === 1 ? "grid-cols-1" : "grid-cols-2"
  } ${
    config.desktopCols === 2
      ? "lg:grid-cols-2"
      : config.desktopCols === 3
        ? "lg:grid-cols-3"
        : "lg:grid-cols-4"
  }`;

  return (
    <div className="min-h-screen w-full bg-[#FBF8F4] py-8 sm:py-10 px-3 sm:px-6 md:px-10 text-[#3B2418]">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
              Stacked Paper Deck{" "}
              <span className="underline decoration-[#8EC5FF] decoration-4 underline-offset-4">
                A–Z Studio.
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-[#3B2418]/65 mt-1">
              Customize every layer, angle, color, geometry, and accessory of
              the Stacked Paper Deck card.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() =>
                  setConfig((c) => ({ ...c, ...p.patch }))
                }
                className="px-3 py-1.5 rounded-full bg-white border border-[#3B2418]/12 hover:border-[#3B2418] text-[11px] font-extrabold uppercase tracking-wider cursor-pointer transition-colors"
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* LEFT: Full A-Z Customizer */}
          <aside className="xl:col-span-4 rounded-3xl bg-white border border-[#3B2418]/10 shadow-sm p-5 space-y-5 xl:sticky xl:top-6 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#3B2418]/10">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4" />
                <h2 className="text-xs font-black uppercase tracking-wider">
                  A–Z Deck Controls
                </h2>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={copyJson}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F2E8DA] hover:bg-[#3B2418] hover:text-white text-[10px] font-extrabold uppercase cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-3 h-3" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{copied ? "Copied" : "JSON"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfig(DEFAULT_CONFIG)}
                  title="Reset"
                  className="p-1.5 rounded-full bg-[#F2E8DA] hover:bg-[#3B2418] hover:text-white cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Section & Grid */}
            <div className="space-y-2.5">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#3B2418]/60">
                Section &amp; Grid
              </p>
              <div className="grid grid-cols-4 gap-2">
                <label className="flex flex-col gap-1 text-[10px] font-bold">
                  Section
                  <input
                    type="color"
                    value={config.sectionBg}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, sectionBg: e.target.value }))
                    }
                    className="w-full h-8 rounded-lg border border-[#3B2418]/15 cursor-pointer"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[10px] font-bold">
                  Card Bg
                  <input
                    type="color"
                    value={config.cardBg}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, cardBg: e.target.value }))
                    }
                    className="w-full h-8 rounded-lg border border-[#3B2418]/15 cursor-pointer"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[10px] font-bold">
                  Text
                  <input
                    type="color"
                    value={config.textColor}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, textColor: e.target.value }))
                    }
                    className="w-full h-8 rounded-lg border border-[#3B2418]/15 cursor-pointer"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[10px] font-bold">
                  Tag
                  <input
                    type="color"
                    value={config.tagColor}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, tagColor: e.target.value }))
                    }
                    className="w-full h-8 rounded-lg border border-[#3B2418]/15 cursor-pointer"
                  />
                </label>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {([2, 3, 4] as const).map((cols) => (
                  <button
                    key={cols}
                    type="button"
                    onClick={() =>
                      setConfig((c) => ({ ...c, desktopCols: cols }))
                    }
                    className={`py-1.5 rounded-lg text-[10px] font-extrabold uppercase cursor-pointer ${
                      config.desktopCols === cols
                        ? "bg-[#3B2418] text-white"
                        : "bg-[#F2E8DA]/70 text-[#3B2418]"
                    }`}
                  >
                    {cols} Cols
                  </button>
                ))}
              </div>
              <div>
                <div className="flex justify-between text-[10px] font-bold mb-1">
                  <span>Grid Gap</span>
                  <span>{config.gridGap}px</span>
                </div>
                <input
                  type="range"
                  min={12}
                  max={44}
                  value={config.gridGap}
                  onChange={(e) =>
                    setConfig((c) => ({
                      ...c,
                      gridGap: Number(e.target.value),
                    }))
                  }
                  className="w-full accent-[#3B2418]"
                />
              </div>
            </div>

            {/* Back Paper Layers */}
            <div className="space-y-2.5 pt-2 border-t border-[#3B2418]/10">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#3B2418]/60">
                  Back Paper Layers
                </p>
                <div className="flex gap-1">
                  {([1, 2, 3] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() =>
                        setConfig((c) => ({ ...c, layerCount: n }))
                      }
                      className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold cursor-pointer ${
                        config.layerCount === n
                          ? "bg-[#3B2418] text-white"
                          : "bg-[#F2E8DA]"
                      }`}
                    >
                      {n}L
                    </button>
                  ))}
                </div>
              </div>

              {/* Layer 1 */}
              <div className="p-2.5 rounded-xl bg-[#FBF8F4] space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-extrabold">Layer 1</span>
                  <input
                    type="color"
                    value={config.layer1Color}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, layer1Color: e.target.value }))
                    }
                    className="w-8 h-6 rounded border cursor-pointer"
                  />
                  <span className="text-[10px] font-bold">
                    {config.layer1Rotate}° · {config.layer1Opacity}%
                  </span>
                </div>
                <input
                  type="range"
                  min={-12}
                  max={12}
                  value={config.layer1Rotate}
                  onChange={(e) =>
                    setConfig((c) => ({
                      ...c,
                      layer1Rotate: Number(e.target.value),
                    }))
                  }
                  className="w-full accent-[#3B2418]"
                />
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={config.layer1Opacity}
                  onChange={(e) =>
                    setConfig((c) => ({
                      ...c,
                      layer1Opacity: Number(e.target.value),
                    }))
                  }
                  className="w-full accent-[#3B2418]"
                />
              </div>

              {/* Layer 2 */}
              {config.layerCount >= 2 && (
                <div className="p-2.5 rounded-xl bg-[#FBF8F4] space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold">Layer 2</span>
                    <input
                      type="color"
                      value={config.layer2Color}
                      onChange={(e) =>
                        setConfig((c) => ({
                          ...c,
                          layer2Color: e.target.value,
                        }))
                      }
                      className="w-8 h-6 rounded border cursor-pointer"
                    />
                    <span className="text-[10px] font-bold">
                      {config.layer2Rotate}° · {config.layer2Opacity}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-12}
                    max={12}
                    value={config.layer2Rotate}
                    onChange={(e) =>
                      setConfig((c) => ({
                        ...c,
                        layer2Rotate: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-[#3B2418]"
                  />
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={config.layer2Opacity}
                    onChange={(e) =>
                      setConfig((c) => ({
                        ...c,
                        layer2Opacity: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-[#3B2418]"
                  />
                </div>
              )}

              {/* Layer 3 */}
              {config.layerCount === 3 && (
                <div className="p-2.5 rounded-xl bg-[#FBF8F4] space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold">Layer 3</span>
                    <input
                      type="color"
                      value={config.layer3Color}
                      onChange={(e) =>
                        setConfig((c) => ({
                          ...c,
                          layer3Color: e.target.value,
                        }))
                      }
                      className="w-8 h-6 rounded border cursor-pointer"
                    />
                    <span className="text-[10px] font-bold">
                      {config.layer3Rotate}°
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-12}
                    max={12}
                    value={config.layer3Rotate}
                    onChange={(e) =>
                      setConfig((c) => ({
                        ...c,
                        layer3Rotate: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-[#3B2418]"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="flex justify-between text-[10px] font-bold">
                    <span>Hover Fan</span>
                    <span>+{config.hoverFanExtra}°</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={8}
                    value={config.hoverFanExtra}
                    onChange={(e) =>
                      setConfig((c) => ({
                        ...c,
                        hoverFanExtra: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-[#3B2418]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[10px] font-bold">
                    <span>Z-Offset</span>
                    <span>{config.offsetX}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={12}
                    value={config.offsetX}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setConfig((c) => ({ ...c, offsetX: val, offsetY: val }));
                    }}
                    className="w-full accent-[#3B2418]"
                  />
                </div>
              </div>
            </div>

            {/* Card Geometry & Media */}
            <div className="space-y-2.5 pt-2 border-t border-[#3B2418]/10">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#3B2418]/60">
                Top Card Geometry
              </p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="flex justify-between text-[10px] font-bold">
                    <span>Card Radius</span>
                    <span>{config.cardRadius}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={36}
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
                  <div className="flex justify-between text-[10px] font-bold">
                    <span>Padding</span>
                    <span>{config.cardPadding}px</span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={20}
                    value={config.cardPadding}
                    onChange={(e) =>
                      setConfig((c) => ({
                        ...c,
                        cardPadding: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-[#3B2418]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-4 gap-1">
                {(["4/5", "1/1", "3/4", "16/10"] as AspectMode[]).map((ar) => (
                  <button
                    key={ar}
                    type="button"
                    onClick={() => setConfig((c) => ({ ...c, aspect: ar }))}
                    className={`py-1.5 rounded-lg text-[10px] font-extrabold cursor-pointer ${
                      config.aspect === ar
                        ? "bg-[#3B2418] text-white"
                        : "bg-[#F2E8DA]/70"
                    }`}
                  >
                    {ar}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-4 gap-1">
                {(["none", "soft", "medium", "deep"] as ShadowMode[]).map(
                  (sh) => (
                    <button
                      key={sh}
                      type="button"
                      onClick={() => setConfig((c) => ({ ...c, shadow: sh }))}
                      className={`py-1.5 rounded-lg text-[10px] font-extrabold uppercase cursor-pointer ${
                        config.shadow === sh
                          ? "bg-[#3B2418] text-white"
                          : "bg-[#F2E8DA]/70"
                      }`}
                    >
                      {sh}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Accessories & Typography */}
            <div className="space-y-2 pt-2 border-t border-[#3B2418]/10">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#3B2418]/60">
                Accessories &amp; Typography
              </p>
              <div className="grid grid-cols-2 gap-1.5 text-[11px] font-bold">
                {(
                  [
                    ["showTag", "Category Tag"],
                    ["showTitle", "Card Title"],
                    ["showMeta", "Duration Meta"],
                    ["uppercaseTitle", "ALL CAPS"],
                    ["serifTitle", "Luxury Serif"],
                    ["showSaveBtn", "Save Button"],
                    ["showArrow", "Arrow Pill"],
                    ["showPushpin", "Pushpin"],
                    ["showWashiTape", "Washi Tape"],
                    ["showFolderTab", "Folder Tab"],
                    ["showSwatchDots", "Swatch Dots"],
                  ] as [keyof DeckConfig, string][]
                ).map(([key, label]) => (
                  <label
                    key={key}
                    className="flex items-center gap-1.5 cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(config[key])}
                      onChange={(e) =>
                        setConfig((c) => ({ ...c, [key]: e.target.checked }))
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
          <div className="xl:col-span-8">
            <section
              className="w-full p-6 sm:p-10 transition-all"
              style={{
                backgroundColor: config.sectionBg,
                borderRadius: `${config.sectionRadius}px`,
              }}
            >
              <div
                className={gridColsClass}
                style={{ gap: `${config.gridGap}px` }}
              >
                {CARDS_DATA.map((idea) => {
                  const isHovered = hoveredId === idea.id;
                  const isSaved = savedIds.includes(idea.id);
                  const fan1 =
                    config.layer1Rotate +
                    (isHovered
                      ? (config.layer1Rotate >= 0 ? 1 : -1) *
                        config.hoverFanExtra
                      : 0);
                  const fan2 =
                    config.layer2Rotate +
                    (isHovered
                      ? (config.layer2Rotate >= 0 ? 1 : -1) *
                        config.hoverFanExtra
                      : 0);
                  const fan3 =
                    config.layer3Rotate +
                    (isHovered
                      ? (config.layer3Rotate >= 0 ? 1 : -1) *
                        config.hoverFanExtra
                      : 0);

                  return (
                    <Link
                      key={idea.id}
                      href={idea.href}
                      onMouseEnter={() => setHoveredId(idea.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      className={`group relative block ${
                        config.showFolderTab ? "mt-4" : ""
                      }`}
                    >
                      {/* Optional Folder Tab */}
                      {config.showFolderTab && (
                        <div
                          className="absolute -top-5 left-3 px-3 py-1 rounded-t-xl text-[9px] font-extrabold uppercase tracking-wider z-0"
                          style={{
                            backgroundColor: config.layer1Color,
                            color: config.textColor,
                          }}
                        >
                          {idea.tag}
                        </div>
                      )}

                      {/* Back Layer 3 */}
                      {config.layerCount === 3 && (
                        <div
                          className="absolute inset-0 transition-transform duration-300"
                          style={{
                            backgroundColor: config.layer3Color,
                            opacity: config.layer3Opacity / 100,
                            borderRadius: `${config.cardRadius}px`,
                            transform: `translate(${config.offsetX * 1.5}px, ${
                              config.offsetY * 1.5
                            }px) rotate(${fan3}deg)`,
                          }}
                        />
                      )}

                      {/* Back Layer 1 */}
                      <div
                        className="absolute inset-0 transition-transform duration-300"
                        style={{
                          backgroundColor: config.layer1Color,
                          opacity: config.layer1Opacity / 100,
                          borderRadius: `${config.cardRadius}px`,
                          transform: `translate(${config.offsetX}px, ${config.offsetY}px) rotate(${fan1}deg)`,
                        }}
                      />

                      {/* Back Layer 2 */}
                      {config.layerCount >= 2 && (
                        <div
                          className="absolute inset-0 transition-transform duration-300"
                          style={{
                            backgroundColor: config.layer2Color,
                            opacity: config.layer2Opacity / 100,
                            borderRadius: `${config.cardRadius}px`,
                            transform: `translate(${-config.offsetX * 0.5}px, ${
                              config.offsetY * 0.5
                            }px) rotate(${fan2}deg)`,
                          }}
                        />
                      )}

                      {/* Top Card */}
                      <div
                        className="relative transition-all duration-300"
                        style={{
                          backgroundColor: config.cardBg,
                          color: config.textColor,
                          borderRadius: `${config.cardRadius}px`,
                          padding: `${config.cardPadding}px`,
                          border:
                            config.borderWidth > 0
                              ? `${config.borderWidth}px solid ${config.borderColor}`
                              : "none",
                          boxShadow: shadowCss,
                        }}
                      >
                        {/* Optional Pushpin */}
                        {config.showPushpin && (
                          <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#3B2418] border-2 border-[#8EC5FF] z-20 shadow" />
                        )}

                        {/* Optional Washi Tape */}
                        {config.showWashiTape && (
                          <span className="absolute -top-2 -left-2 w-12 h-4 bg-[#8EC5FF]/80 -rotate-12 z-20 shadow-2xs" />
                        )}

                        <div
                          className={`relative ${aspectClass} overflow-hidden mb-2.5`}
                          style={{ borderRadius: `${config.imageRadius}px` }}
                        >
                          <img
                            src={idea.image}
                            alt={idea.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          {config.showSaveBtn && (
                            <button
                              type="button"
                              onClick={(e) => toggleSave(e, idea.id)}
                              className={`absolute top-2 right-2 px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase flex items-center gap-1 cursor-pointer shadow ${
                                isSaved
                                  ? "bg-[#8EC5FF] text-[#3B2418]"
                                  : "bg-[#3B2418]/85 text-white"
                              }`}
                            >
                              <Bookmark
                                className={`w-2.5 h-2.5 ${
                                  isSaved ? "fill-[#3B2418]" : ""
                                }`}
                              />
                              <span>{isSaved ? "Saved" : "Save"}</span>
                            </button>
                          )}
                        </div>

                        <div className="flex items-end justify-between gap-2 px-0.5">
                          <div className="min-w-0">
                            {config.showTag && (
                              <p
                                className="text-[9px] font-extrabold uppercase tracking-wider truncate"
                                style={{ color: config.tagColor }}
                              >
                                {idea.tag}
                              </p>
                            )}
                            {config.showTitle && (
                              <h3
                                className={`text-xs sm:text-sm font-black truncate mt-0.5 ${
                                  config.uppercaseTitle ? "uppercase" : ""
                                } ${
                                  config.serifTitle ? "font-luxury-brand" : ""
                                }`}
                              >
                                {idea.title}
                              </h3>
                            )}
                            {config.showMeta && (
                              <p className="text-[10px] opacity-65 mt-0.5 truncate">
                                {idea.meta}
                              </p>
                            )}
                          </div>

                          {config.showSwatchDots && (
                            <div className="flex items-center gap-1 shrink-0 pb-1">
                              <span className="w-2 h-2 rounded-full bg-[#3B2418]" />
                              <span className="w-2 h-2 rounded-full bg-[#8EC5FF]" />
                              <span className="w-2 h-2 rounded-full bg-[#F2E8DA]" />
                            </div>
                          )}

                          {config.showArrow && (
                            <span className="w-7 h-7 rounded-full bg-[#3B2418] text-white flex items-center justify-center shrink-0">
                              <ArrowUpRight className="w-3.5 h-3.5 text-[#8EC5FF]" />
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
