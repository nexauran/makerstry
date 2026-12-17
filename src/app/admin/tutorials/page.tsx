"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Film,
  Pencil,
  Plus,
  Trash2,
  Upload,
  Video,
  X,
} from "lucide-react";
import {
  AdminSectionShell,
  uploadCmsMedia,
} from "@/components/AdminSectionShell";

async function revalidatePaths(paths: string[]) {
  if (!supabase) return;
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) return;
  await fetch("/api/revalidate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ paths }),
  }).catch(() => {});
}
import type { IdeaItem, ProductItem } from "@/lib/catalog";
import { supabase } from "@/lib/supabase";
import {
  getIdeas,
  getProducts,
  getTutorials,
  type TutorialReelItem,
} from "@/sanity/lib/queries";

export default function AdminTutorialsPage() {
  const [tutorials, setTutorials] = useState<TutorialReelItem[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [ideas, setIdeas] = useState<IdeaItem[]>([]);
  const [editing, setEditing] = useState<Partial<TutorialReelItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    const [tuts, prods, idas] = await Promise.all([
      getTutorials(),
      getProducts(),
      getIdeas(),
    ]);
    setTutorials(tuts);
    setProducts(prods);
    setIdeas(idas);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadData());
  }, [loadData]);

  const toggleProductSlug = (slug: string) => {
    setEditing((prev) => {
      if (!prev) return prev;
      const cur = prev.requiredProductSlugs ?? [];
      const next = cur.includes(slug)
        ? cur.filter((s) => s !== slug)
        : [...cur, slug];
      return {
        ...prev,
        requiredProductSlugs: next,
        featuredProductSlug: next[0] || "",
      };
    });
  };

  const toggleIdeaSlug = (slug: string) => {
    setEditing((prev) => {
      if (!prev) return prev;
      const cur = prev.linkedIdeaSlugs ?? [];
      const next = cur.includes(slug)
        ? cur.filter((s) => s !== slug)
        : [...cur, slug];
      return { ...prev, linkedIdeaSlugs: next };
    });
  };

  const updateStep = (index: number, value: string) => {
    setEditing((prev) => {
      if (!prev) return prev;
      const next = [...(prev.steps ?? [])];
      next[index] = value;
      return { ...prev, steps: next };
    });
  };

  const removeStep = (index: number) => {
    setEditing((prev) => {
      if (!prev) return prev;
      return { ...prev, steps: (prev.steps ?? []).filter((_, i) => i !== index) };
    });
  };

  const addStep = () => {
    setEditing((prev) => {
      if (!prev) return prev;
      return { ...prev, steps: [...(prev.steps ?? []), ""] };
    });
  };

  const saveTutorial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !editing?.title) return;
    setSaving(true);
    setStatusMsg(null);

    const cleanSlug =
      editing.slug?.trim() ||
      editing.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const cleanSteps = (editing.steps ?? []).map((s) => s.trim()).filter(Boolean);

    const payload = {
      title: editing.title.trim(),
      slug: cleanSlug,
      handle: editing.handle?.trim() || "@makersark.in",
      tag: editing.tag?.trim() || "Tutorial",
      duration: editing.duration?.trim() || "0:45",
      image: editing.image?.trim() || "/hero/hero-bg-1.jpg",
      video_url: editing.videoUrl?.trim() || null,
      instagram_url: editing.instagramUrl?.trim() || null,
      description: editing.description?.trim() || "",
      steps: cleanSteps,
      required_product_slugs: editing.requiredProductSlugs ?? [],
      linked_idea_slugs: editing.linkedIdeaSlugs ?? [],
    };

    const { error } = editing.id
      ? await supabase.from("cms_tutorials").update(payload).eq("id", editing.id)
      : await supabase.from("cms_tutorials").insert(payload);

    setSaving(false);
    if (error) {
      setStatusMsg(`Save failed: ${error.message}`);
      return;
    }

    setEditing(null);
    await loadData();
    await revalidatePaths(["/", "/discover", "/shop"]);
    setStatusMsg("Tutorial reel saved and linked.");
  };

  const deleteTutorial = async (id: number) => {
    if (!supabase) return;
    const { error } = await supabase.from("cms_tutorials").delete().eq("id", id);
    if (!error) {
      await loadData();
      await revalidatePaths(["/", "/discover", "/shop"]);
    }
  };

  return (
    <AdminSectionShell
      title="Tutorial Reels."
      subtitle="Upload dedicated step-by-step tutorial videos and connect them directly to specific Products and Discover Ideas."
      onRefresh={() => void loadData()}
      actions={
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: "",
              slug: "",
              handle: "@makersark.in",
              tag: "Tutorial",
              duration: "0:45",
              image: "/hero/hero-bg-1.jpg",
              videoUrl: "",
              instagramUrl: "",
              description: "",
              steps: [""],
              requiredProductSlugs: [],
              linkedIdeaSlugs: [],
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#8EC5FF] text-[#3B2418] text-xs font-bold uppercase tracking-wider hover:bg-white transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Tutorial Reel</span>
        </button>
      }
    >
      {() => (
        <>
          {statusMsg && (
            <div className="rounded-2xl bg-white border border-[#3B2418]/15 px-4 py-3 text-xs font-bold text-[#3B2418]">
              {statusMsg}
            </div>
          )}

          {tutorials.length === 0 ? (
            <div className="rounded-[24px] bg-white border border-[#3B2418]/10 p-10 text-center space-y-2">
              <Film className="w-8 h-8 text-[#2C5F8D] mx-auto" />
              <p className="text-sm font-black text-[#3B2418]">
                No Tutorial Reels yet
              </p>
              <p className="text-xs text-[#6E5649] max-w-md mx-auto">
                Add dedicated tutorial videos here and connect them to specific products and moodboard ideas so nothing falls back to random Spotlight Reels.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {tutorials.map((tut) => (
                <div
                  key={tut.id}
                  className="min-w-0 rounded-[24px] bg-white border border-[#3B2418]/10 p-4 flex flex-col gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={tut.image}
                      alt={tut.title}
                      className="w-16 h-16 rounded-xl object-cover bg-[#FBF8F4] shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#2C5F8D] block truncate">
                        {tut.tag} · {tut.duration}
                      </span>
                      <h3 className="text-sm font-black text-[#3B2418] line-clamp-2 break-words">
                        {tut.title}
                      </h3>
                      <p className="text-[11px] text-[#6E5649] mt-0.5">
                        {tut.requiredProductSlugs.length} products ·{" "}
                        {tut.linkedIdeaSlugs.length} ideas
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#3B2418]/10">
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...tut,
                          steps:
                            tut.steps && tut.steps.length > 0 ? tut.steps : [""],
                        })
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FBF8F4] border border-[#3B2418]/15 text-[10px] font-bold uppercase tracking-wider text-[#3B2418] cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteTutorial(tut.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-50 border border-red-200 text-[10px] font-bold uppercase tracking-wider text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {editing && (
            <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
              <form
                onSubmit={saveTutorial}
                className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[28px] bg-[#FBF8F4] border border-[#3B2418]/15 p-6 sm:p-8 space-y-4 shadow-2xl"
              >
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-lg font-black uppercase tracking-tight text-[#3B2418]">
                    {editing.id ? "Edit Tutorial Reel" : "New Tutorial Reel"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setEditing(null)}
                    className="w-8 h-8 rounded-full bg-white border border-[#3B2418]/15 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6E5649] mb-1">
                      Tutorial Title *
                    </label>
                    <input
                      required
                      value={editing.title ?? ""}
                      onChange={(e) =>
                        setEditing((p) => ({ ...p, title: e.target.value }))
                      }
                      placeholder="e.g. Framing Pressed Botanicals in Teak"
                      className="w-full rounded-xl bg-white border border-[#3B2418]/15 px-3.5 py-2.5 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6E5649] mb-1">
                        Tag
                      </label>
                      <input
                        value={editing.tag ?? ""}
                        onChange={(e) =>
                          setEditing((p) => ({ ...p, tag: e.target.value }))
                        }
                        placeholder="Tutorial"
                        className="w-full rounded-xl bg-white border border-[#3B2418]/15 px-3.5 py-2.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6E5649] mb-1">
                        Duration
                      </label>
                      <input
                        value={editing.duration ?? ""}
                        onChange={(e) =>
                          setEditing((p) => ({ ...p, duration: e.target.value }))
                        }
                        placeholder="0:45"
                        className="w-full rounded-xl bg-white border border-[#3B2418]/15 px-3.5 py-2.5 text-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* Cover Image & Video Upload */}
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-white border border-[#3B2418]/10 p-3.5 space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#6E5649]">
                      Cover Image
                    </p>
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FBF8F4] border border-[#3B2418]/15 text-[11px] font-bold cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-[#2C5F8D]" />
                      <span>
                        {uploadingImage ? "Uploading..." : "Upload Cover"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setUploadingImage(true);
                          const url = await uploadCmsMedia(file, "reels");
                          setUploadingImage(false);
                          if (url) setEditing((p) => ({ ...p, image: url }));
                        }}
                      />
                    </label>
                  </div>

                  <div className="rounded-2xl bg-white border border-[#3B2418]/10 p-3.5 space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#6E5649]">
                      Tutorial Video (MP4 / WebM or URL)
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FBF8F4] border border-[#3B2418]/15 text-[11px] font-bold cursor-pointer">
                        <Video className="w-3.5 h-3.5 text-[#2C5F8D]" />
                        <span>
                          {uploadingVideo ? "Uploading..." : "Upload Video"}
                        </span>
                        <input
                          type="file"
                          accept="video/mp4,video/webm"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            setUploadingVideo(true);
                            const url = await uploadCmsMedia(file, "videos");
                            setUploadingVideo(false);
                            if (url) setEditing((p) => ({ ...p, videoUrl: url }));
                          }}
                        />
                      </label>
                    </div>
                    <input
                      value={editing.videoUrl ?? ""}
                      onChange={(e) =>
                        setEditing((p) => ({ ...p, videoUrl: e.target.value }))
                      }
                      placeholder="https://... (optional video URL)"
                      className="w-full rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6E5649] mb-1">
                    Instagram Reel URL (Optional)
                  </label>
                  <input
                    value={editing.instagramUrl ?? ""}
                    onChange={(e) =>
                      setEditing((p) => ({ ...p, instagramUrl: e.target.value }))
                    }
                    placeholder="https://www.instagram.com/reel/..."
                    className="w-full rounded-xl bg-white border border-[#3B2418]/15 px-3.5 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6E5649] mb-1">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={editing.description ?? ""}
                    onChange={(e) =>
                      setEditing((p) => ({ ...p, description: e.target.value }))
                    }
                    placeholder="Brief overview of what this tutorial teaches..."
                    className="w-full rounded-xl bg-white border border-[#3B2418]/15 px-3.5 py-2 text-xs"
                  />
                </div>

                {/* Connect to Specific Products */}
                <div className="rounded-2xl bg-white border border-[#3B2418]/10 p-4 space-y-2.5">
                  <p className="text-[11px] font-black uppercase tracking-wider text-[#3B2418]">
                    Connect to Specific Products ({editing.requiredProductSlugs?.length ?? 0} selected)
                  </p>
                  <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
                    {products.map((prod) => {
                      const selected =
                        editing.requiredProductSlugs?.includes(prod.slug) ??
                        false;
                      return (
                        <button
                          key={prod.slug}
                          type="button"
                          onClick={() => toggleProductSlug(prod.slug)}
                          className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                            selected
                              ? "bg-[#3B2418] text-white border-[#3B2418]"
                              : "bg-[#FBF8F4] text-[#3B2418] border-[#3B2418]/15 hover:border-[#8EC5FF]"
                          }`}
                        >
                          {prod.title}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Connect to Specific Discover Ideas */}
                <div className="rounded-2xl bg-white border border-[#3B2418]/10 p-4 space-y-2.5">
                  <p className="text-[11px] font-black uppercase tracking-wider text-[#3B2418]">
                    Connect to Specific Discover Ideas ({editing.linkedIdeaSlugs?.length ?? 0} selected)
                  </p>
                  <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
                    {ideas.map((idea) => {
                      const selected =
                        editing.linkedIdeaSlugs?.includes(idea.slug) ?? false;
                      return (
                        <button
                          key={idea.slug}
                          type="button"
                          onClick={() => toggleIdeaSlug(idea.slug)}
                          className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                            selected
                              ? "bg-[#2C5F8D] text-white border-[#2C5F8D]"
                              : "bg-[#FBF8F4] text-[#3B2418] border-[#3B2418]/15 hover:border-[#8EC5FF]"
                          }`}
                        >
                          {idea.title}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Steps */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-black uppercase tracking-wider text-[#3B2418]">
                      Tutorial Steps
                    </p>
                    <button
                      type="button"
                      onClick={addStep}
                      className="text-[11px] font-bold text-[#2C5F8D] hover:underline cursor-pointer"
                    >
                      + Add Step
                    </button>
                  </div>
                  {(editing.steps ?? []).map((step, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-xs font-black text-[#6E5649] w-5">
                        {idx + 1}.
                      </span>
                      <input
                        value={step}
                        onChange={(e) => updateStep(idx, e.target.value)}
                        placeholder={`Step ${idx + 1}...`}
                        className="flex-1 rounded-xl bg-white border border-[#3B2418]/15 px-3 py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => removeStep(idx)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-[#3B2418]/10">
                  <button
                    type="button"
                    onClick={() => setEditing(null)}
                    className="px-4 py-2 rounded-full bg-white border border-[#3B2418]/15 text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] disabled:opacity-50 text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    {saving ? "Saving..." : "Save Tutorial"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </>
      )}
    </AdminSectionShell>
  );
}
