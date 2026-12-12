"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Edit3, Plus, Sparkles, Trash2, Upload, X } from "lucide-react";
import {
  AdminSectionShell,
  generateStudioDescription,
  slugify,
  uploadCmsMedia,
} from "@/components/AdminSectionShell";
import type { ProductItem } from "@/lib/catalog";
import { supabase } from "@/lib/supabase";
import {
  getBadges,
  getCategories,
  getProducts,
  type CmsBadge,
  type CmsCategory,
} from "@/sanity/lib/queries";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [categories, setCategories] = useState<CmsCategory[]>([]);
  const [badges, setBadges] = useState<CmsBadge[]>([]);
  const [editingProduct, setEditingProduct] =
    useState<(Partial<ProductItem> & { highlightsText?: string }) | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [autoDesc, setAutoDesc] = useState(true);

  const loadProducts = useCallback(async () => {
    const [prods, cats, bdgs] = await Promise.all([
      getProducts(),
      getCategories(),
      getBadges(),
    ]);
    setProducts(prods);
    setCategories(cats.filter((c) => c.type === "product"));
    setBadges(bdgs);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadProducts());
  }, [loadProducts]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !editingProduct?.title) return;
    setSaving(true);
    const highlights = (editingProduct.highlightsText ?? "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const payload = {
      title: editingProduct.title.trim(),
      slug: editingProduct.slug?.trim() || slugify(editingProduct.title),
      category: editingProduct.category || "Stationery",
      price: Number(editingProduct.price) || 0,
      badge: editingProduct.badge || "Studio Pick",
      image: editingProduct.image || "/hero/hero-bg-1.jpg",
      description: editingProduct.description || "",
      highlights,
    };
    if (editingProduct.id) {
      await supabase
        .from("cms_products")
        .update(payload)
        .eq("id", editingProduct.id);
    } else {
      await supabase.from("cms_products").insert(payload);
    }
    setSaving(false);
    setEditingProduct(null);
    await loadProducts();
  };

  const handleDelete = async (id: number) => {
    if (!supabase) return;
    await supabase.from("cms_products").delete().eq("id", id);
    await loadProducts();
  };

  return (
    <AdminSectionShell
      title="Products CMS."
      subtitle="Add, edit, upload images, or remove products in the live MakersArk Shop."
      onRefresh={() => void loadProducts()}
      actions={
        <button
          type="button"
          onClick={() => {
            setAutoDesc(true);
            setEditingProduct({
              title: "",
              slug: "",
              category: categories[0]?.name || "Stationery",
              price: 499,
              badge: badges[0]?.name || "Studio Pick",
              image: "/hero/hero-bg-1.jpg",
              description: "",
              highlights: [],
              highlightsText: "",
            });
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#8EC5FF] text-[#3B2418] text-xs font-bold uppercase tracking-wider hover:bg-white transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Product</span>
        </button>
      }
    >
      {() => (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((product) => (
              <div
                key={product.id}
                className="rounded-[24px] bg-white border border-[#3B2418]/10 p-4 flex flex-col gap-3"
              >
                <div className="flex items-start gap-3">
                  <img
                    src={product.image}
                    alt={product.title}
                    className="w-16 h-16 rounded-xl object-cover bg-[#FBF8F4] shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#2C5F8D]">
                      {product.category}
                    </span>
                    <h3 className="text-sm font-black text-[#3B2418] truncate">
                      {product.title}
                    </h3>
                    <p className="text-xs font-bold text-[#6E5649]">
                      ₹{product.price} · {product.badge}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#3B2418]/10">
                  <button
                    type="button"
                    onClick={() => {
                      setAutoDesc(false);
                      setEditingProduct({
                        ...product,
                        highlightsText: (product.highlights ?? []).join("\n"),
                      });
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FBF8F4] border border-[#3B2418]/15 text-[10px] font-bold uppercase tracking-wider text-[#3B2418]"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(product.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-50 border border-red-200 text-[10px] font-bold uppercase tracking-wider text-red-700"
                  >
                    <Trash2 className="w-3 h-3" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {editingProduct && (
            <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
              <form
                onSubmit={handleSave}
                className="w-full max-w-lg rounded-[28px] bg-[#FBF8F4] border border-[#3B2418]/15 p-6 space-y-4 max-h-[90vh] overflow-y-auto"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-black uppercase tracking-tight">
                    {editingProduct.id ? "Edit Product" : "New Product"}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    className="p-1.5 rounded-full hover:bg-[#3B2418]/10"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Product Title"
                  value={editingProduct.title || ""}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setEditingProduct({
                      ...editingProduct,
                      title: nextTitle,
                      description: autoDesc
                        ? generateStudioDescription(
                            nextTitle,
                            "product",
                            editingProduct.category
                          )
                        : editingProduct.description,
                    });
                  }}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#3B2418]/15 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={editingProduct.category || ""}
                    onChange={(e) => {
                      const nextCat = e.target.value;
                      setEditingProduct({
                        ...editingProduct,
                        category: nextCat,
                        description:
                          autoDesc && editingProduct.title
                            ? generateStudioDescription(
                                editingProduct.title,
                                "product",
                                nextCat
                              )
                            : editingProduct.description,
                      });
                    }}
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#3B2418]/15 text-sm"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    required
                    placeholder="Price (INR)"
                    value={editingProduct.price ?? ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        price: Number(e.target.value),
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#3B2418]/15 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 items-center">
                  <select
                    value={editingProduct.badge || ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        badge: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#3B2418]/15 text-sm"
                  >
                    {badges.map((b) => (
                      <option key={b.id} value={b.name}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                  <label className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border border-[#3B2418]/15 cursor-pointer hover:border-[#3B2418]/35 transition-colors">
                    <div className="flex items-center gap-2 min-w-0">
                      <img
                        src={editingProduct.image || "/hero/hero-bg-1.jpg"}
                        alt="Preview"
                        className="w-7 h-7 rounded-lg object-cover shrink-0 bg-[#FBF8F4]"
                      />
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#3B2418] truncate">
                        {uploading ? "Uploading..." : "Upload Image"}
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
                        const url = await uploadCmsMedia(file, "products");
                        if (url) {
                          setEditingProduct((prev) =>
                            prev ? { ...prev, image: url } : prev
                          );
                        }
                        setUploading(false);
                      }}
                    />
                  </label>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#8E7364]">
                      Description {autoDesc ? "(Auto from title)" : ""}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAutoDesc(true);
                        setEditingProduct({
                          ...editingProduct,
                          description: generateStudioDescription(
                            editingProduct.title || "",
                            "product",
                            editingProduct.category,
                            editingProduct.description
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
                    rows={3}
                    placeholder="Description"
                    value={editingProduct.description || ""}
                    onChange={(e) => {
                      setAutoDesc(false);
                      setEditingProduct({
                        ...editingProduct,
                        description: e.target.value,
                      });
                    }}
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#3B2418]/15 text-sm"
                  />
                </div>
                <textarea
                  rows={3}
                  placeholder="Highlights (one per line)"
                  value={editingProduct.highlightsText || ""}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      highlightsText: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#3B2418]/15 text-sm"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-3 rounded-full bg-[#3B2418] text-white text-xs font-bold uppercase tracking-wider"
                >
                  {saving ? "Saving..." : "Save Product"}
                </button>
              </form>
            </div>
          )}
        </>
      )}
    </AdminSectionShell>
  );
}
