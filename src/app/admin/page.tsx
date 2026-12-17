"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  Bookmark,
  Mail,
  MessageSquare,
  Package,
  Palette,
  Play,
  Sparkles,
  Tag,
  Users,
} from "lucide-react";
import { AdminSectionShell, type OrderRow } from "@/components/AdminSectionShell";
import { supabase } from "@/lib/supabase";
import {
  getBadges,
  getCategories,
  getIdeas,
  getProducts,
  getReels,
  getTutorials,
} from "@/sanity/lib/queries";

export default function AdminOverviewPage() {
  const [counts, setCounts] = useState({
    revenue: 0,
    orders: 0,
    products: 0,
    ideas: 0,
    reels: 0,
    tutorials: 0,
    categories: 0,
    badges: 0,
    inquiries: 0,
    creators: 0,
    subscribers: 0,
  });
  const [recentOrders, setRecentOrders] = useState<OrderRow[]>([]);

  const loadOverview = useCallback(async () => {
    if (!supabase) return;
    const [
      ordersRes,
      inquiriesRes,
      creatorsRes,
      subsRes,
      prods,
      idas,
      rls,
      tuts,
      cats,
      bdgs,
    ] = await Promise.all([
      supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("contact_inquiries")
        .select("id", { count: "exact", head: true }),
      supabase
        .from("creator_applications")
        .select("id", { count: "exact", head: true }),
      supabase
        .from("newsletter_subscribers")
        .select("id", { count: "exact", head: true }),
      getProducts(),
      getIdeas(),
      getReels(),
      getTutorials(),
      getCategories(),
      getBadges(),
    ]);

    const allOrders = (ordersRes.data as OrderRow[]) ?? [];
    setRecentOrders(allOrders.slice(0, 5));
    setCounts({
      revenue: allOrders.reduce((s, o) => s + o.total_amount, 0),
      orders: allOrders.length,
      products: prods.length,
      ideas: idas.length,
      reels: rls.length,
      tutorials: tuts.length,
      categories: cats.length,
      badges: bdgs.length,
      inquiries: inquiriesRes.count ?? 0,
      creators: creatorsRes.count ?? 0,
      subscribers: subsRes.count ?? 0,
    });
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadOverview());
  }, [loadOverview]);

  const sections = [
    {
      title: "Orders",
      href: "/admin/orders",
      count: counts.orders,
      desc: "Track customer orders, shipping details, and update fulfillment status.",
      icon: Package,
      accent: "bg-amber-50 text-amber-800 border-amber-200",
    },
    {
      title: "Products CMS",
      href: "/admin/products",
      count: counts.products,
      desc: "Add, edit, upload images, and manage live Shop products.",
      icon: Palette,
      accent: "bg-sky-50 text-sky-800 border-sky-200",
    },
    {
      title: "Moodboards & Ideas",
      href: "/admin/moodboards",
      count: counts.ideas,
      desc: "Curate Discover DIY guides, step-by-step tutorials, and linked products.",
      icon: Bookmark,
      accent: "bg-emerald-50 text-emerald-800 border-emerald-200",
    },
    {
      title: "Spotlight Reels",
      href: "/admin/reels",
      count: counts.reels,
      desc: "Publish Instagram Reels and Maker Spotlight project videos.",
      icon: Play,
      accent: "bg-violet-50 text-violet-800 border-violet-200",
    },
    {
      title: "Tutorial Reels",
      href: "/admin/tutorials",
      count: counts.tutorials,
      desc: "Add dedicated tutorial videos and link them to specific products & ideas.",
      icon: Play,
      accent: "bg-sky-50 text-sky-800 border-sky-200",
    },
    {
      title: "Categories & Tags",
      href: "/admin/categories",
      count: counts.categories,
      desc: "Organize Shop product categories and Discover moodboard tags.",
      icon: Tag,
      accent: "bg-teal-50 text-teal-800 border-teal-200",
    },
    {
      title: "Product Badges",
      href: "/admin/badges",
      count: counts.badges,
      desc: "Customize highlight badges like Studio Pick, Best Seller, and New.",
      icon: Award,
      accent: "bg-orange-50 text-orange-800 border-orange-200",
    },
    {
      title: "Contact Inquiries",
      href: "/admin/inquiries",
      count: counts.inquiries,
      desc: "Read and follow up on customer studio messages and questions.",
      icon: MessageSquare,
      accent: "bg-rose-50 text-rose-800 border-rose-200",
    },
    {
      title: "Creator Applications",
      href: "/admin/creators",
      count: counts.creators,
      desc: "Review maker portfolios and approve or reject creator applications.",
      icon: Sparkles,
      accent: "bg-indigo-50 text-indigo-800 border-indigo-200",
    },
    {
      title: "Newsletter",
      href: "/admin/newsletter",
      count: counts.subscribers,
      desc: "Inspect mailing list signups and subscriber timestamps.",
      icon: Mail,
      accent: "bg-stone-100 text-stone-800 border-stone-200",
    },
  ];

  return (
    <AdminSectionShell
      title="Studio Operations Desk."
      subtitle="Manage your live catalog, orders, community inquiries, and creator applications from one workspace."
      onRefresh={() => void loadOverview()}
    >
      {() => (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="rounded-2xl bg-white border border-[#3B2418]/10 p-4 sm:p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8E7364]">
                Total Revenue
              </p>
              <p className="text-2xl font-black text-[#3B2418] mt-1">
                ₹{counts.revenue.toLocaleString("en-IN")}
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#3B2418]/10 p-4 sm:p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8E7364]">
                Total Orders
              </p>
              <p className="text-2xl font-black text-[#3B2418] mt-1">
                {counts.orders}
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#3B2418]/10 p-4 sm:p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8E7364]">
                Live Catalog
              </p>
              <p className="text-2xl font-black text-[#3B2418] mt-1">
                {counts.products} Products · {counts.ideas} Ideas
              </p>
            </div>
            <div className="rounded-2xl bg-white border border-[#3B2418]/10 p-4 sm:p-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8E7364]">
                Community
              </p>
              <p className="text-2xl font-black text-[#3B2418] mt-1">
                {counts.inquiries} Msg · {counts.subscribers} Subs
              </p>
            </div>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-[#8E7364] mb-3">
              Admin Sections
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {sections.map((sec) => {
                const Icon = sec.icon;
                return (
                  <Link
                    key={sec.href}
                    href={sec.href}
                    className="group rounded-[24px] bg-white border border-[#3B2418]/10 hover:border-[#3B2418]/30 p-5 sm:p-6 transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-16px_rgba(59,36,24,0.25)] flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center ${sec.accent}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FBF8F4] border border-[#3B2418]/10 text-[10px] font-black uppercase tracking-wider text-[#3B2418]">
                        {sec.count}
                        <ArrowUpRight className="w-3 h-3 text-[#8E7364] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </span>
                    </div>
                    <div>
                      <h3 className="text-base font-black uppercase tracking-tight text-[#3B2418]">
                        {sec.title}
                      </h3>
                      <p className="text-xs text-[#6E5649] mt-1 leading-relaxed">
                        {sec.desc}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="rounded-[24px] bg-white border border-[#3B2418]/10 p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#8E7364]" />
                <h2 className="text-sm font-black uppercase tracking-tight">
                  Recent Orders
                </h2>
              </div>
              <Link
                href="/admin/orders"
                className="text-xs font-bold uppercase tracking-wider text-[#3B2418] hover:underline"
              >
                View All →
              </Link>
            </div>
            {recentOrders.length === 0 ? (
              <p className="text-xs text-[#6E5649]">No orders placed yet.</p>
            ) : (
              <div className="divide-y divide-[#3B2418]/10">
                {recentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-black text-[#3B2418] mr-2">
                        {order.order_code}
                      </span>
                      <span className="text-[#6E5649]">
                        {order.customer_name || "Guest"} (
                        {order.customer_email || "No email"})
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold uppercase tracking-wider">
                        {order.status}
                      </span>
                      <span className="font-black text-[#3B2418]">
                        ₹{order.total_amount.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </AdminSectionShell>
  );
}
