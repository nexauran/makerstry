"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  WISHLIST_EVENT,
  getLikedReels,
  getSavedIdeas,
  getSavedProducts,
} from "@/lib/wishlist";
import {
  Home,
  ShoppingBag,
  Compass,
  Package,
  Heart,
  LayoutGrid,
  Palette,
  Bookmark,
  Play,
} from "lucide-react";
import { checkIsAdminUser } from "@/components/AdminSectionShell";

export default function BottomNav() {
  const pathname = usePathname();
  const [wishlistCount, setWishlistCount] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);

  const adminTabs = [
    { id: "admin-overview", label: "Overview", href: "/admin", icon: LayoutGrid },
    { id: "admin-orders", label: "Orders", href: "/admin/orders", icon: Package },
    { id: "admin-products", label: "Products", href: "/admin/products", icon: Palette },
    { id: "admin-ideas", label: "Ideas", href: "/admin/moodboards", icon: Bookmark },
    { id: "admin-reels", label: "Reels", href: "/admin/reels", icon: Play },
  ];

  const nav1Tabs = [
    { id: "home", label: "Home", href: "/", icon: Home },
    { id: "shop", label: "Shop", href: "/shop", icon: ShoppingBag },
    { id: "discover", label: "Discover", href: "/discover", icon: Compass },
    { id: "orders", label: "Orders", href: "/my-order", icon: Package },
    { id: "wishlist", label: "Wishlist", href: "/wishlist", icon: Heart },
  ];

  const useAdminTabs = isAdmin || Boolean(pathname?.startsWith("/admin"));
  const activeList = useAdminTabs ? adminTabs : nav1Tabs;

  const getActiveTabFromPath = (path: string | null, adminMode: boolean) => {
    if (adminMode) {
      if (!path || path === "/admin") return "admin-overview";
      if (path.startsWith("/admin/orders")) return "admin-orders";
      if (path.startsWith("/admin/products")) return "admin-products";
      if (path.startsWith("/admin/moodboards")) return "admin-ideas";
      if (path.startsWith("/admin/reels")) return "admin-reels";
      return "";
    }
    if (!path || path === "/") return "home";
    if (path.startsWith("/shop")) return "shop";
    if (path.startsWith("/discover")) return "discover";
    if (path.startsWith("/my-order")) return "orders";
    if (path.startsWith("/wishlist")) return "wishlist";
    return "";
  };

  const [activeTab, setActiveTab] = useState(() =>
    getActiveTabFromPath(pathname, Boolean(pathname?.startsWith("/admin")))
  );

  useEffect(() => {
    const verifyAdmin = async () => {
      const res = await checkIsAdminUser();
      setIsAdmin(res.isAdmin);
    };
    void verifyAdmin();
    window.addEventListener("gcollection_auth_change", verifyAdmin);
    return () => {
      window.removeEventListener("gcollection_auth_change", verifyAdmin);
    };
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() =>
      setActiveTab(getActiveTabFromPath(pathname, useAdminTabs))
    );
  }, [pathname, useAdminTabs]);

  useEffect(() => {
    const syncWishlistCount = () => {
      setWishlistCount(
        getLikedReels().length +
          getSavedProducts().length +
          getSavedIdeas().length
      );
    };
    syncWishlistCount();
    window.addEventListener(WISHLIST_EVENT, syncWishlistCount);
    window.addEventListener("storage", syncWishlistCount);
    return () => {
      window.removeEventListener(WISHLIST_EVENT, syncWishlistCount);
      window.removeEventListener("storage", syncWishlistCount);
    };
  }, []);

  if (pathname === "/exp") {
    return null;
  }

  const nav1ActiveIndex = activeList.findIndex((t) => t.id === activeTab);

  return (
    <aside
      aria-label="Mobile Bottom Navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 p-3 sm:p-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pointer-events-none flex justify-center"
    >
      <div className="pointer-events-auto w-full max-w-sm sm:max-w-md relative group">
        {/* Soft Ambient Luminous Glass Halo */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-[#8EC5FF]/30 via-white/40 to-[#C88A4B]/25 blur-xl -z-10" />

        <nav className="relative w-full rounded-full bg-white/70 backdrop-blur-3xl border border-white/80 shadow-[0_20px_50px_rgba(59,36,24,0.18)] ring-1 ring-[#3B2418]/8 p-1.5 flex items-center justify-between overflow-hidden">
          {/* Jiggly Liquid Sliding Active Capsule Pill */}
          {nav1ActiveIndex >= 0 && (
            <div
              className="absolute top-1.5 bottom-1.5 rounded-full shadow-[0_4px_16px_rgba(59,36,24,0.25)] transition-all duration-450 ease-[cubic-bezier(0.34,1.65,0.64,1)] z-0"
              style={{
                width: `calc((100% - 12px) / ${activeList.length})`,
                left: `calc(6px + ${nav1ActiveIndex} * ((100% - 12px) / ${activeList.length}))`,
              }}
            >
              {/* Inner Jelly Squash & Stretch Core triggered on active tab change */}
              <div
                key={activeTab}
                className="w-full h-full rounded-full bg-[#3B2418] border-t border-white/20 animate-jelly shadow-inner"
              />
            </div>
          )}

          {activeList.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <Link
                key={tab.id}
                href={tab.href}
                onClick={() => setActiveTab(tab.id)}
                className="relative z-10 flex-1 flex flex-col items-center justify-center py-2 rounded-full cursor-pointer select-none touch-manipulation group"
              >
                <div className={`relative ${isActive ? "animate-icon-jiggle" : "transition-transform duration-200 group-hover:-translate-y-0.5"}`}>
                  <Icon
                    className={`w-4 h-4 transition-colors duration-200 ${
                      isActive
                        ? "text-[#FAF5EE]"
                        : tab.id === "wishlist" && wishlistCount > 0
                        ? "fill-[#8EC5FF] text-[#3B2418]"
                        : "text-[#3B2418]/65 hover:text-[#3B2418]"
                    }`}
                  />
                  {tab.id === "wishlist" && wishlistCount > 0 && (
                    <span
                      className={`absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] px-1 rounded-full text-[8px] font-black leading-none flex items-center justify-center ring-1 ${
                        isActive
                          ? "bg-[#8EC5FF] text-[#3B2418] ring-[#3B2418]"
                          : "bg-[#3B2418] text-[#8EC5FF] ring-white"
                      }`}
                    >
                      {wishlistCount > 99 ? "99+" : wishlistCount}
                    </span>
                  )}
                </div>
                <span
                  className={`text-[9px] font-bold mt-0.5 tracking-tight transition-colors duration-200 select-none ${
                    isActive ? "text-[#FAF5EE]" : "text-[#3B2418]/65"
                  }`}
                >
                  {tab.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
