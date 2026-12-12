"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Edit3, Plus, Trash2, X } from "lucide-react";
import { AdminSectionShell, slugify } from "@/components/AdminSectionShell";
import { supabase } from "@/lib/supabase";
import { getBadges, type CmsBadge } from "@/sanity/lib/queries";

export default function AdminBadgesPage() {
  const [badges, setBadges] = useState<CmsBadge[]>([]);
  const [editing, setEditing] = useState<Partial<CmsBadge> | null>(null);
  const [saving, setSaving] = useState(false);

  const loadBadges = useCallback(async () => {
    const data = await getBadges();
    setBadges(data);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadBadges());
  }, [loadBadges]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !editing?.name) return;
    setSaving(true);
    const payload = {
      name: editing.name.trim(),
      slug: editing.slug?.trim() || slugify(editing.name),
      color: editing.color || "#3B2418",
    };
    if (editing.id) {
      await supabase.from("cms_badges").update(payload).eq("id", editing.id);
    } else {
      await supabase.from("cms_badges").insert(payload);
    }
    setSaving(false);
    setEditing(null);
    await loadBadges();
  };

  const handleDelete = async (id: number) => {
    if (!supabase) return;
    await supabase.from("cms_badges").delete().eq("id", id);
    await loadBadges();
  };

  return (
    <AdminSectionShell
      title="Product Badges."
      subtitle="Create and customize highlight badges (Studio Pick, Best Seller, New, Limited) for Shop products."
      onRefresh={() => void loadBadges()}
      actions={
        <button
          type="button"
          onClick={() =>
            setEditing({
              name: "",
              slug: "",
              color: "#3B2418",
            })
          }
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#8EC5FF] text-[#3B2418] text-xs font-bold uppercase tracking-wider hover:bg-white transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Badge</span>
        </button>
      }
    >
      {() => (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {badges.map((badge) => (
              <div
                key={badge.id}
                className="rounded-[24px] bg-white border border-[#3B2418]/10 p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span
                      className="inline-block px-3 py-1 rounded-full text-white text-[10px] font-black uppercase tracking-wider"
                      style={{ backgroundColor: badge.color || "#3B2418" }}
                    >
                      {badge.name}
                    </span>
                    <p className="text-[11px] font-mono text-[#8E7364] mt-2">
                      /{badge.slug} · {badge.color}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#3B2418]/10">
                  <button
                    type="button"
                    onClick={() => setEditing(badge)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FBF8F4] border border-[#3B2418]/15 text-[10px] font-bold uppercase tracking-wider text-[#3B2418]"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(badge.id)}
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
                    {editing.id ? "Edit Badge" : "New Badge"}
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
                  placeholder="Badge Label (e.g. Studio Pick)"
                  value={editing.name || ""}
                  onChange={(e) =>
                    setEditing({ ...editing, name: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#3B2418]/15 text-sm"
                />
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={editing.color || "#3B2418"}
                    onChange={(e) =>
                      setEditing({ ...editing, color: e.target.value })
                    }
                    className="w-12 h-10 rounded-xl border border-[#3B2418]/15 bg-white cursor-pointer"
                  />
                  <input
                    type="text"
                    placeholder="#3B2418"
                    value={editing.color || ""}
                    onChange={(e) =>
                      setEditing({ ...editing, color: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#3B2418]/15 text-sm font-mono"
                  />
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-3 rounded-full bg-[#3B2418] text-white text-xs font-bold uppercase tracking-wider"
                >
                  {saving ? "Saving..." : "Save Badge"}
                </button>
              </form>
            </div>
          )}
        </>
      )}
    </AdminSectionShell>
  );
}
