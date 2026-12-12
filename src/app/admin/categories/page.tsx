"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Edit3, Plus, Trash2, X } from "lucide-react";
import { AdminSectionShell, slugify } from "@/components/AdminSectionShell";
import { supabase } from "@/lib/supabase";
import { getCategories, type CmsCategory } from "@/sanity/lib/queries";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CmsCategory[]>([]);
  const [editing, setEditing] = useState<Partial<CmsCategory> | null>(null);
  const [saving, setSaving] = useState(false);

  const loadCategories = useCallback(async () => {
    const data = await getCategories();
    setCategories(data);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadCategories());
  }, [loadCategories]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !editing?.name) return;
    setSaving(true);
    const payload = {
      name: editing.name.trim(),
      slug: editing.slug?.trim() || slugify(editing.name),
      type: editing.type || "product",
      description: editing.description || "",
      sort_order: Number(editing.sort_order) || 0,
    };
    if (editing.id) {
      await supabase
        .from("cms_categories")
        .update(payload)
        .eq("id", editing.id);
    } else {
      await supabase.from("cms_categories").insert(payload);
    }
    setSaving(false);
    setEditing(null);
    await loadCategories();
  };

  const handleDelete = async (id: number) => {
    if (!supabase) return;
    await supabase.from("cms_categories").delete().eq("id", id);
    await loadCategories();
  };

  return (
    <AdminSectionShell
      title="Categories & Tags."
      subtitle="Manage Shop product categories and Discover moodboard tags."
      onRefresh={() => void loadCategories()}
      actions={
        <button
          type="button"
          onClick={() =>
            setEditing({
              name: "",
              slug: "",
              type: "product",
              description: "",
              sort_order: categories.length + 1,
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#8EC5FF] text-[#3B2418] text-xs font-bold uppercase tracking-wider hover:bg-white transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Category</span>
        </button>
      }
    >
      {() => (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="rounded-[24px] bg-white border border-[#3B2418]/10 p-5 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FBF8F4] border border-[#3B2418]/10 text-[10px] font-bold uppercase tracking-wider text-[#2C5F8D]">
                      {cat.type === "idea" ? "Discover Tag" : "Shop Category"}
                    </span>
                    <span className="text-[10px] font-mono text-[#8E7364]">
                      #{cat.sort_order}
                    </span>
                  </div>
                  <h3 className="text-base font-black text-[#3B2418]">
                    {cat.name}
                  </h3>
                  <p className="text-[11px] font-mono text-[#8E7364] mt-0.5">
                    /{cat.slug}
                  </p>
                  {cat.description && (
                    <p className="text-xs text-[#6E5649] mt-2">
                      {cat.description}
                    </p>
                  )}
                </div>
                <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#3B2418]/10">
                  <button
                    type="button"
                    onClick={() => setEditing(cat)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FBF8F4] border border-[#3B2418]/15 text-[10px] font-bold uppercase tracking-wider text-[#3B2418]"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(cat.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-50 border border-red-200 text-[10px] font-bold uppercase tracking-wider text-red-700"
                  >
                    <Trash2 className="w-3 h-3" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {editing && (
            <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
              <form
                onSubmit={handleSave}
                className="w-full max-w-md rounded-[28px] bg-[#FBF8F4] border border-[#3B2418]/15 p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-black uppercase tracking-tight">
                    {editing.id ? "Edit Category" : "New Category"}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditing(null)}
                    className="p-1.5 rounded-full hover:bg-[#3B2418]/10"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Category Name (e.g. Frames & Mounts)"
                  value={editing.name || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, name: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#3B2418]/15 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={editing.type || "product"}
                    onChange={(e) =>
                      setEditing({ ...editing, type: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#3B2418]/15 text-sm"
                  >
                    <option value="product">Shop Category</option>
                    <option value="idea">Discover Tag</option>
                  </select>
                  <input
                    type="number"
                    placeholder="Sort Order"
                    value={editing.sort_order ?? 0}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        sort_order: Number(e.target.value),
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#3B2418]/15 text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Short description"
                  value={editing.description || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#3B2418]/15 text-sm"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-3 rounded-full bg-[#3B2418] text-white text-xs font-bold uppercase tracking-wider"
                >
                  {saving ? "Saving..." : "Save Category"}
                </button>
              </form>
            </div>
          )}
        </>
      )}
    </AdminSectionShell>
  );
}
