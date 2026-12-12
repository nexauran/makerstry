"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Check,
  Edit3,
  Film,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  AdminSectionShell,
  generateStudioDescription,
  slugify,
  uploadCmsMedia,
} from "@/components/AdminSectionShell";
import type { IdeaItem, ProductItem } from "@/lib/catalog";
import { supabase } from "@/lib/supabase";
import {
  getCategories,
  getIdeas,
  getProducts,
  type CmsCategory,
} from "@/sanity/lib/queries";

export default function AdminMoodboardsPage() {
  const [ideas, setIdeas] = useState<IdeaItem[]>([]);
  const [ideaTags, setIdeaTags] = useState<CmsCategory[]>([]);
  const [allProducts, setAllProducts] = useState<ProductItem[]>([]);
  const [editingIdea, setEditingIdea] = useState<Partial<IdeaItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [autoDesc, setAutoDesc] = useState(true);

  const loadIdeas = useCallback(async () => {
    const [idas, cats, prods] = await Promise.all([
      getIdeas(),
      getCategories(),
      getProducts(),
    ]);
    setIdeas(idas);
    setIdeaTags(cats.filter((c) => c.type === "idea"));
    setAllProducts(prods);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadIdeas());
  }, [loadIdeas]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !editingIdea?.title) return;
    setSaving(true);
    const slug = editingIdea.slug?.trim() || slugify(editingIdea.title);
    const steps = (editingIdea.steps ?? []).map((s) => s.trim()).filter(Boolean);
    const requiredSlugs = editingIdea.requiredProductSlugs ?? [];
    const payload = {
      title: editingIdea.title.trim(),
      slug,
      tag: editingIdea.tag || "DIY Guide",
      meta: editingIdea.meta || "15 min · Beginner",
      image: editingIdea.image || "/hero/hero-bg-1.jpg",
      description: editingIdea.description || "",
      steps,
      required_product_slugs: requiredSlugs,
      featured_product_slug:
        requiredSlugs[0] || editingIdea.featuredProductSlug || "",
      video_url: editingIdea.videoUrl || null,
      instagram_url: editingIdea.instagramUrl || null,
    };
    if (editingIdea.id) {
      await supabase.from("cms_ideas").update(payload).eq("id", editingIdea.id);
    } else {
      await supabase.from("cms_ideas").insert(payload);
    }
    setSaving(false);
    setEditingIdea(null);
    await loadIdeas();
  };

  const handleDelete = async (id: number) => {
    if (!supabase) return;
    await supabase.from("cms_ideas").delete().eq("id", id);
    await loadIdeas();
  };

  const toggleRequiredProduct = (productSlug: string) => {
    setEditingIdea((prev) => {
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
    setEditingIdea((prev) => {
      if (!prev) return prev;
      const next = [...(prev.steps ?? [])];
      next[index] = value;
      return { ...prev, steps: next };
    });
  };

  const removeStep = (index: number) => {
    setEditingIdea((prev) => {
      if (!prev) return prev;
      const next = (prev.steps ?? []).filter((_, i) => i !== index);
      return { ...prev, steps: next };
    });
  };

  const addStep = () => {
    setEditingIdea((prev) => {
      if (!prev) return prev;
      return { ...prev, steps: [...(prev.steps ?? []), ""] };
    });
  };

  return (
    <AdminSectionShell
      title="Moodboards & Ideas."
      subtitle="Create and edit Discover moodboards, step-by-step guides, required products, and tutorial videos."
      onRefresh={() => void loadIdeas()}
      actions={
        <button
          type="button"
          onClick={() => {
            setAutoDesc(true);
            setEditingIdea({
              title: "",
              slug: "",
              tag: ideaTags[0]?.name || "DIY Guide",
              meta: "15 min · Beginner",
              image: "/hero/hero-bg-1.jpg",
              description: "",
              steps: [""],
              requiredProductSlugs: [],
              featuredProductSlug: "",
              videoUrl: "",
              instagramUrl: "",
            });
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#8EC5FF] text-[#3B2418] text-xs font-bold uppercase tracking-wider hover:bg-white transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Moodboard</span>
        </button>
      }
    >
      {() => (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ideas.map((idea) => (
              <div
                key={idea.id}
                className="rounded-[24px] bg-white border border-[#3B2418]/10 p-4 flex flex-col gap-3"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={idea.image}
                    alt={idea.title}
                    className="w-16 h-16 rounded-xl object-cover bg-[#FBF8F4] shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#2C5F8D]">
                      {idea.tag}
                    </span>
                    <h3 className="text-sm font-black text-[#3B2418] truncate">
                      {idea.title}
                    </h3>
                    <p className="text-xs text-[#6E5649]">{idea.meta}</p>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#3B2418]/10">
                  <button
                    type="button"
                    onClick={() => {
                      setAutoDesc(false);
                      const initialSlugs =
                        idea.requiredProductSlugs &&
                        idea.requiredProductSlugs.length > 0
                          ? idea.requiredProductSlugs
                          : idea.featuredProductSlug
                            ? [idea.featuredProductSlug]
                            : [];
                      setEditingIdea({
                        ...idea,
                        steps:
                          idea.steps && idea.steps.length > 0 ? idea.steps : [""],
                        requiredProductSlugs: initialSlugs,
                      });
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FBF8F4] border border-[#3B2418]/15 text-[10px] font-bold uppercase tracking-wider text-[#3B2418]"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(idea.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-50 border border-red-200 text-[10px] font-bold uppercase tracking-wider text-red-700"
                  >
                    <Trash2 className="w-3 h-3" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {editingIdea && (
            <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
              <form
                onSubmit={handleSave}
                className="w-full max-w-2xl rounded-[28px] bg-[#FBF8F4] border border-[#3B2418]/15 p-6 space-y-5 max-h-[90vh] overflow-y-auto"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-black uppercase tracking-tight">
                    {editingIdea.id ? "Edit Moodboard" : "New Moodboard"}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingIdea(null)}
                    className="p-1.5 rounded-full hover:bg-[#3B2418]/10"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <input
                  type="text"
                  required
                  placeholder="Moodboard Title"
                  value={editingIdea.title || ""}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setEditingIdea({
                      ...editingIdea,
                      title: nextTitle,
                      description: autoDesc
                        ? generateStudioDescription(
                            nextTitle,
                            "idea",
                            editingIdea.tag
                          )
                        : editingIdea.description,
                    });
                  }}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#3B2418]/15 text-sm"
                />

                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={editingIdea.tag || ""}
                    onChange={(e) => {
                      const nextTag = e.target.value;
                      setEditingIdea({
                        ...editingIdea,
                        tag: nextTag,
                        description:
                          autoDesc && editingIdea.title
                            ? generateStudioDescription(
                                editingIdea.title,
                                "idea",
                                nextTag
                              )
                            : editingIdea.description,
                      });
                    }}
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#3B2418]/15 text-sm"
                  >
                    <option value="">Select Tag</option>
                    {ideaTags.map((t) => (
                      <option key={t.id} value={t.name}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Meta (e.g. 15 min · Beginner)"
                    value={editingIdea.meta || ""}
                    onChange={(e) =>
                      setEditingIdea({ ...editingIdea, meta: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#3B2418]/15 text-sm"
                  />
                </div>

                <label className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-white border border-[#3B2418]/15 cursor-pointer hover:border-[#3B2418]/35 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={editingIdea.image || "/hero/hero-bg-1.jpg"}
                      alt="Preview"
                      className="w-9 h-9 rounded-lg object-cover shrink-0 bg-[#FBF8F4]"
                    />
                    <span className="text-xs font-bold uppercase tracking-wider text-[#3B2418] truncate">
                      {uploading ? "Uploading image..." : "Upload Moodboard Image"}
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
                      const url = await uploadCmsMedia(file, "ideas");
                      if (url) {
                        setEditingIdea((prev) =>
                          prev ? { ...prev, image: url } : prev
                        );
                      }
                      setUploading(false);
                    }}
                  />
                </label>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8E7364]">
                      Overview Description {autoDesc ? "(Auto from title)" : ""}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAutoDesc(true);
                        setEditingIdea({
                          ...editingIdea,
                          description: generateStudioDescription(
                            editingIdea.title || "",
                            "idea",
                            editingIdea.tag,
                            editingIdea.description
                          ),
                        });
                      }}
                      className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#2C5F8D] hover:underline"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Auto-Generate</span>
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Overview description"
                    value={editingIdea.description || ""}
                    onChange={(e) => {
                      setAutoDesc(false);
                      setEditingIdea({
                        ...editingIdea,
                        description: e.target.value,
                      });
                    }}
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#3B2418]/15 text-sm"
                  />
                </div>

                {/* Steps Section */}
                <div className="rounded-2xl bg-white border border-[#3B2418]/10 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#3B2418]">
                      Step-by-Step Guide ({(editingIdea.steps ?? []).length})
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
                    {(editingIdea.steps ?? []).map((step, idx) => (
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
                      Items Needed ({(editingIdea.requiredProductSlugs ?? []).length} selected)
                    </span>
                    <span className="text-[10px] text-[#8E7364]">
                      Fetched from Products DB
                    </span>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
                    {allProducts.map((prod) => {
                      const selected = (
                        editingIdea.requiredProductSlugs ?? []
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
                          : editingIdea.videoUrl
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
                            setEditingIdea((prev) =>
                              prev ? { ...prev, videoUrl: url } : prev
                            );
                          }
                          setUploadingVideo(false);
                        }}
                      />
                    </label>
                    {editingIdea.videoUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setEditingIdea({ ...editingIdea, videoUrl: "" })
                        }
                        className="px-3 py-2.5 rounded-xl bg-red-50 text-red-700 text-[10px] font-bold uppercase tracking-wider"
                      >
                        Remove MP4
                      </button>
                    )}
                  </div>

                  {editingIdea.videoUrl && (
                    <video
                      src={editingIdea.videoUrl}
                      controls
                      className="w-full max-h-40 rounded-xl bg-black"
                    />
                  )}

                  <input
                    type="text"
                    placeholder="Or paste Instagram Reel URL (recommended for large videos)"
                    value={editingIdea.instagramUrl || ""}
                    onChange={(e) =>
                      setEditingIdea({
                        ...editingIdea,
                        instagramUrl: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/10 text-xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-3 rounded-full bg-[#3B2418] text-white text-xs font-bold uppercase tracking-wider"
                >
                  {saving ? "Saving..." : "Save Moodboard"}
                </button>
              </form>
            </div>
          )}
        </>
      )}
    </AdminSectionShell>
  );
}
