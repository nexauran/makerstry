"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, Edit3, Film, Plus, Trash2, Upload, X } from "lucide-react";
import {
  AdminSectionShell,
  slugify,
  uploadCmsMedia,
} from "@/components/AdminSectionShell";
import type { ProductItem, ReelItem } from "@/lib/catalog";
import { supabase } from "@/lib/supabase";
import { getProducts, getReels } from "@/sanity/lib/queries";

export default function AdminReelsPage() {
  const [reels, setReels] = useState<ReelItem[]>([]);
  const [allProducts, setAllProducts] = useState<ProductItem[]>([]);
  const [editingReel, setEditingReel] = useState<Partial<ReelItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  const loadReels = useCallback(async () => {
    const [rls, prods] = await Promise.all([getReels(), getProducts()]);
    setReels(rls);
    setAllProducts(prods);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadReels());
  }, [loadReels]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !editingReel?.title) return;
    setSaving(true);
    const steps = (editingReel.steps ?? []).map((s) => s.trim()).filter(Boolean);
    const requiredSlugs = editingReel.requiredProductSlugs ?? [];
    const payload = {
      title: editingReel.title.trim(),
      slug: editingReel.slug?.trim() || slugify(editingReel.title),
      handle: editingReel.handle || "@makersark.in",
      tag: editingReel.tag || "Studio Reel",
      duration: editingReel.duration || "0:30",
      image: editingReel.image || "/hero/hero-bg-1.jpg",
      instagram_url: editingReel.instagramUrl || null,
      video_url: editingReel.videoUrl || null,
      description: editingReel.description || "",
      steps,
      required_product_slugs: requiredSlugs,
      featured_product_slug:
        requiredSlugs[0] || editingReel.featuredProductSlug || "",
    };
    if (editingReel.id) {
      await supabase.from("cms_reels").update(payload).eq("id", editingReel.id);
    } else {
      await supabase.from("cms_reels").insert(payload);
    }
    setSaving(false);
    setEditingReel(null);
    await loadReels();
  };

  const handleDelete = async (id: number) => {
    if (!supabase) return;
    await supabase.from("cms_reels").delete().eq("id", id);
    await loadReels();
  };

  const toggleRequiredProduct = (productSlug: string) => {
    setEditingReel((prev) => {
      if (!prev) return prev;
      const current = prev.requiredProductSlugs ?? [];
      const next = current.includes(productSlug)
        ? current.filter((s) => s !== productSlug)
        : [...current, productSlug];
      return {
        ...prev,
        requiredProductSlugs: next,
        featuredProductSlug: next[0] || "",
      };
    });
  };

  const updateStep = (index: number, value: string) => {
    setEditingReel((prev) => {
      if (!prev) return prev;
      const next = [...(prev.steps ?? [])];
      next[index] = value;
      return { ...prev, steps: next };
    });
  };

  const removeStep = (index: number) => {
    setEditingReel((prev) => {
      if (!prev) return prev;
      return { ...prev, steps: (prev.steps ?? []).filter((_, i) => i !== index) };
    });
  };

  const addStep = () => {
    setEditingReel((prev) => {
      if (!prev) return prev;
      return { ...prev, steps: [...(prev.steps ?? []), ""] };
    });
  };

  return (
    <AdminSectionShell
      title="Maker Spotlight Reels."
      subtitle="Publish Instagram Reels and tutorial videos showcased in the Discover Spotlight."
      onRefresh={() => void loadReels()}
      actions={
        <button
          type="button"
          onClick={() =>
            setEditingReel({
              title: "",
              slug: "",
              handle: "@makersark.in",
              tag: "Studio Reel",
              duration: "0:30",
              image: "/hero/hero-bg-1.jpg",
              instagramUrl: "",
              videoUrl: "",
              description: "",
              steps: [""],
              requiredProductSlugs: [],
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#8EC5FF] text-[#3B2418] text-xs font-bold uppercase tracking-wider hover:bg-white transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Reel</span>
        </button>
      }
    >
      {() => (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {reels.map((reel) => (
              <div
                key={reel.id}
                className="min-w-0 rounded-[24px] bg-white border border-[#3B2418]/10 p-4 flex flex-col gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <img
                    src={reel.image}
                    alt={reel.title}
                    className="w-16 h-16 rounded-xl object-cover bg-[#FBF8F4] shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#2C5F8D] block truncate">
                      {reel.tag} · {reel.duration}
                    </span>
                    <h3 className="text-sm font-black text-[#3B2418] line-clamp-2 break-words">
                      {reel.title}
                    </h3>
                    <p className="text-xs text-[#6E5649] truncate">{reel.handle}</p>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#3B2418]/10">
                  <button
                    type="button"
                    onClick={() => {
                      const initialSlugs =
                        reel.requiredProductSlugs &&
                        reel.requiredProductSlugs.length > 0
                          ? reel.requiredProductSlugs
                          : reel.featuredProductSlug
                            ? [reel.featuredProductSlug]
                            : [];
                      setEditingReel({
                        ...reel,
                        steps:
                          reel.steps && reel.steps.length > 0 ? reel.steps : [""],
                        requiredProductSlugs: initialSlugs,
                      });
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FBF8F4] border border-[#3B2418]/15 text-[10px] font-bold uppercase tracking-wider text-[#3B2418]"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(reel.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-50 border border-red-200 text-[10px] font-bold uppercase tracking-wider text-red-700"
                  >
                    <Trash2 className="w-3 h-3" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {editingReel && (
            <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
              <form
                onSubmit={handleSave}
                className="w-full max-w-2xl rounded-[28px] bg-[#FBF8F4] border border-[#3B2418]/15 p-6 space-y-5 max-h-[90vh] overflow-y-auto"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-black uppercase tracking-tight">
                    {editingReel.id ? "Edit Reel" : "New Spotlight Reel"}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingReel(null)}
                    className="p-1.5 rounded-full hover:bg-[#3B2418]/10"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Reel Title"
                  value={editingReel.title || ""}
                  onChange={(e) =>
                    setEditingReel({ ...editingReel, title: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#3B2418]/15 text-sm"
                />
                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Tag"
                    value={editingReel.tag || ""}
                    onChange={(e) =>
                      setEditingReel({ ...editingReel, tag: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#3B2418]/15 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Duration (0:32)"
                    value={editingReel.duration || ""}
                    onChange={(e) =>
                      setEditingReel({
                        ...editingReel,
                        duration: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#3B2418]/15 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="@handle"
                    value={editingReel.handle || ""}
                    onChange={(e) =>
                      setEditingReel({ ...editingReel, handle: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#3B2418]/15 text-sm"
                  />
                </div>

                <label className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-white border border-[#3B2418]/15 cursor-pointer hover:border-[#3B2418]/35 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={editingReel.image || "/hero/hero-bg-1.jpg"}
                      alt="Preview"
                      className="w-9 h-9 rounded-lg object-cover shrink-0 bg-[#FBF8F4]"
                    />
                    <span className="text-xs font-bold uppercase tracking-wider text-[#3B2418] truncate">
                      {uploading ? "Uploading cover..." : "Upload Cover Image"}
                    </span>
                  </div>
                  <Upload className="w-4 h-4 text-[#6E5649] shrink-0" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploading}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploading(true);
                      const url = await uploadCmsMedia(file, "reels");
                      if (url) {
                        setEditingReel((prev) =>
                          prev ? { ...prev, image: url } : prev
                        );
                      }
                      setUploading(false);
                    }}
                  />
                </label>

                {/* Tutorial Video Section */}
                <div className="rounded-2xl bg-white border border-[#3B2418]/10 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#3B2418] inline-flex items-center gap-1.5">
                      <Film className="w-3.5 h-3.5 text-[#2C5F8D]" />
                      Tutorial Video
                    </span>
                    <span className="text-[10px] text-[#8E7364]">
                      Short MP4 (&lt;20MB) or Instagram Reel
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="flex-1 min-w-[200px] flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 cursor-pointer hover:border-[#3B2418]/35 transition-colors">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#3B2418]">
                        {uploadingVideo
                          ? "Uploading MP4..."
                          : editingReel.videoUrl
                            ? "Replace MP4 Video"
                            : "Upload Tutorial MP4"}
                      </span>
                      <Upload className="w-4 h-4 text-[#6E5649]" />
                      <input
                        type="file"
                        accept="video/mp4,video/webm"
                        className="hidden"
                        disabled={uploadingVideo}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setUploadingVideo(true);
                          const url = await uploadCmsMedia(file, "videos");
                          if (url) {
                            setEditingReel((prev) =>
                              prev ? { ...prev, videoUrl: url } : prev
                            );
                          }
                          setUploadingVideo(false);
                        }}
                      />
                    </label>
                    {editingReel.videoUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setEditingReel({ ...editingReel, videoUrl: "" })
                        }
                        className="px-3 py-2.5 rounded-xl bg-red-50 text-red-700 text-[10px] font-bold uppercase tracking-wider"
                      >
                        Remove MP4
                      </button>
                    )}
                  </div>
                  {editingReel.videoUrl && (
                    <video
                      src={editingReel.videoUrl}
                      controls
                      className="w-full max-h-40 rounded-xl bg-black"
                    />
                  )}
                  <input
                    type="text"
                    placeholder="Or paste Instagram Reel URL"
                    value={editingReel.instagramUrl || ""}
                    onChange={(e) =>
                      setEditingReel({
                        ...editingReel,
                        instagramUrl: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/10 text-xs"
                  />
                </div>

                {/* Steps Section */}
                <div className="rounded-2xl bg-white border border-[#3B2418]/10 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#3B2418]">
                      Step-by-Step Guide ({(editingReel.steps ?? []).length})
                    </span>
                    <button
                      type="button"
                      onClick={addStep}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#3B2418]/8 hover:bg-[#3B2418]/15 text-[10px] font-bold uppercase tracking-wider text-[#3B2418]"
                    >
                      <Plus className="w-3 h-3" /> Add Step
                    </button>
                  </div>
                  <div className="space-y-2">
                    {(editingReel.steps ?? []).map((step, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-[#FBF8F4] border border-[#3B2418]/15 text-[10px] font-black flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <input
                          type="text"
                          placeholder={`Step ${idx + 1} instruction...`}
                          value={step}
                          onChange={(e) => updateStep(idx, e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/10 text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => removeStep(idx)}
                          className="p-2 rounded-xl text-[#8E7364] hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Items Needed (Fetched from Database) */}
                <div className="rounded-2xl bg-white border border-[#3B2418]/10 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#3B2418]">
                      Items Needed ({(editingReel.requiredProductSlugs ?? []).length} selected)
                    </span>
                    <span className="text-[10px] text-[#8E7364]">
                      Fetched from Products DB
                    </span>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
                    {allProducts.map((prod) => {
                      const selected = (
                        editingReel.requiredProductSlugs ?? []
                      ).includes(prod.slug);
                      return (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => toggleRequiredProduct(prod.slug)}
                          className={`flex items-center gap-2.5 p-2 rounded-xl border text-left transition-all ${
                            selected
                              ? "bg-[#3B2418] text-white border-[#3B2418]"
                              : "bg-[#FBF8F4] text-[#3B2418] border-[#3B2418]/10 hover:border-[#3B2418]/30"
                          }`}
                        >
                          <img
                            src={prod.image}
                            alt={prod.title}
                            className="w-8 h-8 rounded-lg object-cover shrink-0 bg-white"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold truncate">
                              {prod.title}
                            </p>
                            <p
                              className={`text-[10px] ${
                                selected ? "text-white/75" : "text-[#6E5649]"
                              }`}
                            >
                              ₹{prod.price}
                            </p>
                          </div>
                          {selected && (
                            <Check className="w-4 h-4 text-[#8EC5FF] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-3 rounded-full bg-[#3B2418] text-white text-xs font-bold uppercase tracking-wider"
                >
                  {saving ? "Saving..." : "Save Reel"}
                </button>
              </form>
            </div>
          )}
        </>
      )}
    </AdminSectionShell>
  );
}
