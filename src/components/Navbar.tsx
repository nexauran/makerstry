"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { checkIsAdminUser } from "@/components/AdminSectionShell";
import {
  WISHLIST_EVENT,
  getLikedReels,
  getSavedIdeas,
  getSavedProducts,
  syncWishlistFromSupabase,
} from "@/lib/wishlist";
import { CART_EVENT, getCartCount, syncCartFromSupabase } from "@/lib/cart";
import {
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  Sparkles,
  Phone,
  ChevronRight,
  HelpCircle,
  LayoutGrid,
  Palette,
  BookOpen,
  ShieldCheck,
  LogOut,
  Package,
  Bookmark,
  Play,
  MessageSquare,
  Mail,
  Tag,
  Award,
} from "lucide-react";

interface StoredUser {
  name: string;
  email: string;
}

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const [wishlistCount, setWishlistCount] = useState(0);
  const [cartCount, setCartCount] = useState(0);
  const [user, setUser] = useState<StoredUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const syncWishlistCount = () => {
      setWishlistCount(
        getLikedReels().length +
          getSavedProducts().length +
          getSavedIdeas().length
      );
    };
    const syncCartCount = () => {
      setCartCount(getCartCount());
    };
    syncWishlistCount();
    syncCartCount();
    void syncWishlistFromSupabase();
    void syncCartFromSupabase();
    const handleAuthSync = () => {
      void syncWishlistFromSupabase();
      void syncCartFromSupabase();
    };
    window.addEventListener(WISHLIST_EVENT, syncWishlistCount);
    window.addEventListener(CART_EVENT, syncCartCount);
    window.addEventListener("gcollection_auth_change", handleAuthSync);
    window.addEventListener("storage", syncWishlistCount);
    window.addEventListener("storage", syncCartCount);
    return () => {
      window.removeEventListener(WISHLIST_EVENT, syncWishlistCount);
      window.removeEventListener(CART_EVENT, syncCartCount);
      window.removeEventListener("gcollection_auth_change", handleAuthSync);
      window.removeEventListener("storage", syncWishlistCount);
      window.removeEventListener("storage", syncCartCount);
    };
  }, []);

  // Load user auth state and ensure dark mode classes/storage are permanently cleaned up
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("gcollection_theme");
      document.documentElement.classList.remove("dark");
      document.body.classList.remove("dark");

      const checkAuth = () => {
        try {
          const stored = localStorage.getItem("gcollection_user");
          if (stored) {
            const parsed = JSON.parse(stored);
            if (parsed && (parsed.name || parsed.email)) {
              setUser(parsed);
              return;
            }
          }
        } catch {
          // ignore parsing error
        }
        setUser(null);
      };

      checkAuth();
      const verifyAdmin = async () => {
        const res = await checkIsAdminUser();
        setIsAdmin(res.isAdmin);
        if (res.isAdmin && pathname && !pathname.startsWith("/admin")) {
          router.replace("/admin");
        }
      };
      void verifyAdmin();

      const authSubscription = supabase?.auth.onAuthStateChange(
        async (event, session) => {
          if (event === "PASSWORD_RECOVERY") {
            router.push("/account?mode=reset");
            return;
          }
          if (session?.user) {
            const fullName =
              (session.user.user_metadata?.full_name as string | undefined) ||
              (session.user.user_metadata?.name as string | undefined) ||
              session.user.email?.split("@")[0] ||
              "Maker";
            const userData: StoredUser = {
              name: fullName,
              email: session.user.email ?? "",
            };
            localStorage.setItem("gcollection_user", JSON.stringify(userData));
            setUser(userData);
            if (event === "SIGNED_IN") {
              void supabase?.from("profiles").upsert({
                id: session.user.id,
                full_name: fullName,
                email: session.user.email ?? "",
              });
            }
            window.dispatchEvent(new Event("gcollection_auth_change"));
          } else if (event === "SIGNED_OUT") {
            localStorage.removeItem("gcollection_user");
            setUser(null);
            setIsAdmin(false);
            window.dispatchEvent(new Event("gcollection_auth_change"));
          }
        }
      );

      window.addEventListener("storage", checkAuth);
      window.addEventListener("gcollection_auth_change", checkAuth);
      window.addEventListener("gcollection_auth_change", verifyAdmin);
      return () => {
        authSubscription?.data.subscription.unsubscribe();
        window.removeEventListener("storage", checkAuth);
        window.removeEventListener("gcollection_auth_change", checkAuth);
        window.removeEventListener("gcollection_auth_change", verifyAdmin);
      };
    }
  }, [pathname, router]);

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    if (typeof window !== "undefined") {
      localStorage.removeItem("gcollection_user");
      window.dispatchEvent(new Event("gcollection_auth_change"));
    }
    setUser(null);
    setIsAdmin(false);
    if (pathname?.startsWith("/admin")) {
      router.replace("/account");
    }
  };

  // Close menu on route change
  useEffect(() => {
    void Promise.resolve().then(() => setMobileMenuOpen(false));
  }, [pathname]);

  // Prevent background scroll when mobile drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const adminNavLinks = [
    { name: "overview", label: "Overview", href: "/admin", icon: LayoutGrid },
    { name: "orders", label: "Orders", href: "/admin/orders", icon: Package },
    { name: "products", label: "Products", href: "/admin/products", icon: Palette },
    { name: "moodboards", label: "Moodboards", href: "/admin/moodboards", icon: Bookmark },
    { name: "reels", label: "Reels", href: "/admin/reels", icon: Play },
    { name: "tutorials", label: "Tutorials", href: "/admin/tutorials", icon: Play },
    { name: "categories", label: "Categories", href: "/admin/categories", icon: Tag },
    { name: "badges", label: "Badges", href: "/admin/badges", icon: Award },
    { name: "inquiries", label: "Inquiries", href: "/admin/inquiries", icon: MessageSquare },
    { name: "creators", label: "Creators", href: "/admin/creators", icon: Sparkles },
    { name: "newsletter", label: "Newsletter", href: "/admin/newsletter", icon: Mail },
  ];

  const navLinks = [
    { name: "home", label: "HOME", href: "/", index: "01", sub: "Frontpage & Atelier" },
    { name: "shop", label: "SHOP", href: "/shop", index: "02", sub: "Complete Catalogue", tag: "6 Categories" },
    { name: "discover", label: "DISCOVER", href: "/discover", index: "03", sub: "Ideas & Inspiration" },
    { name: "my orders", label: "MY ORDERS", href: "/my-order", index: "04", sub: "Track Delivery Status" },
    { name: "contact us", label: "CONTACT US", href: "/contact", index: "05", sub: "Care & Inquiries" },
  ];

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 pt-3 sm:pt-6 px-3.5 sm:px-6 md:px-8">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          {/* 1. Left Pill: Official MAKERS ARK Logo */}
          <Link
            href={isAdmin ? "/admin" : "/"}
            className="group flex items-center justify-center gap-2 h-11 sm:h-12 px-4 sm:px-5 rounded-full bg-white/80 hover:bg-white backdrop-blur-xl border border-white/80 hover:border-[#3B2418]/20 ring-1 ring-[#3B2418]/5 shadow-[0_8px_30px_rgb(59,36,24,0.06)] transition-all duration-300 shrink-0"
          >
            <img
              src="/exp-assets/makers_ark_clean_no_background.png"
              alt="MAKERS ARK"
              className="h-8 sm:h-9 w-auto max-w-[125px] sm:max-w-[145px] object-contain transition-transform duration-300 group-hover:scale-105 filter drop-shadow-2xs"
            />
            {isAdmin && (
              <span className="px-2 py-0.5 rounded-full bg-[#3B2418] text-[#8EC5FF] text-[9px] font-black uppercase tracking-widest">
                ADMIN
              </span>
            )}
          </Link>

          {/* 2. Center Pill: Direct Navigation Links */}
          <nav className="hidden lg:flex items-center h-11 sm:h-12 gap-1 px-2 rounded-full bg-white/55 backdrop-blur-xl border border-white/80 shadow-[0_8px_30px_rgb(59,36,24,0.06)] ring-1 ring-[#3B2418]/5">
            {(isAdmin ? adminNavLinks : navLinks).map((link) => {
              const isActive =
                link.href === "/" || link.href === "/admin"
                  ? pathname === link.href
                  : pathname?.startsWith(link.href);

              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`relative ${
                    isAdmin ? "px-2.5 py-1.5 text-[10px]" : "px-4 py-2 text-xs"
                  } rounded-full font-bold uppercase tracking-wider transition-all duration-200 whitespace-nowrap ${
                    isActive
                      ? "bg-[#3B2418] text-[#F2E8DA] shadow-sm"
                      : "text-[#3B2418]/85 hover:text-[#3B2418] hover:bg-[#3B2418]/5"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* 3. Right Pill: Actions */}
          <div className="flex items-center">
            <div className="flex items-center h-11 sm:h-12 gap-1 sm:gap-2 px-2 sm:px-3 rounded-full bg-white/80 backdrop-blur-xl border border-white/80 shadow-[0_8px_30px_rgb(59,36,24,0.06)] ring-1 ring-[#3B2418]/5 shrink-0">
              {isAdmin ? (
                <>
                  <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#3B2418]/5 text-[#3B2418] text-[10px] font-bold uppercase tracking-wider">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#2C5F8D]" />
                    <span>Admin</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleSignOut()}
                    className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#3B2418] text-white hover:bg-[#3B2418]/90 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </>
              ) : (
                <>
              {/* Wishlist Icon (Desktop only) */}
              <Link
                href="/wishlist"
                aria-label={`Wishlist (${wishlistCount} saved)`}
                className={`hidden lg:flex relative p-2 rounded-full transition-all duration-200 group ${
                  pathname === "/wishlist"
                    ? "bg-[#3B2418] text-[#F2E8DA]"
                    : "text-[#3B2418] hover:bg-[#3B2418]/8"
                }`}
                title="Wishlist"
              >
                <Heart
                  className={`w-5 h-5 group-hover:scale-110 transition-transform duration-200 ${
                    wishlistCount > 0 && pathname !== "/wishlist"
                      ? "fill-[#8EC5FF] text-[#3B2418]"
                      : ""
                  }`}
                />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#3B2418] text-[#8EC5FF] text-[10px] font-black leading-none flex items-center justify-center ring-2 ring-white shadow-sm">
                    {wishlistCount > 99 ? "99+" : wishlistCount}
                  </span>
                )}
              </Link>

              {/* Divider (Desktop only) */}
              <span className="hidden lg:block w-px h-4 bg-[#3B2418]/15" />

              {/* Cart Icon (Visible on Both Desktop & Mobile) */}
              <Link
                href="/cart"
                aria-label={`Cart (${cartCount} items)`}
                className={`relative p-2 rounded-full transition-all duration-200 group ${
                  pathname === "/cart"
                    ? "bg-[#3B2418] text-[#F2E8DA]"
                    : "text-[#3B2418] hover:bg-[#3B2418]/8"
                }`}
                title="Shopping Cart"
              >
                <ShoppingBag className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#3B2418] text-[#8EC5FF] text-[10px] font-black leading-none flex items-center justify-center ring-2 ring-white shadow-sm">
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                )}
              </Link>

              {/* Divider (Desktop only) */}
              <span className="hidden lg:block w-px h-4 bg-[#3B2418]/15" />

              {/* Login / User Icon (Desktop only) */}
              <Link
                href="/account"
                aria-label={user ? `Account (${user.name})` : "Login / Account"}
                className={`hidden lg:flex items-center justify-center p-1.5 rounded-full transition-all duration-200 group ${
                  pathname === "/account"
                    ? "bg-[#3B2418] text-[#F2E8DA]"
                    : "text-[#3B2418] hover:bg-[#3B2418]/8"
                }`}
                title={user ? `Signed in as ${user.name}` : "Sign In / Account"}
              >
                {user ? (
                  <div className="w-7 h-7 rounded-full bg-[#8EC5FF] text-[#3B2418] font-black text-xs flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200">
                    {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                  </div>
                ) : (
                  <User className="w-5 h-5 m-0.5 group-hover:scale-110 transition-transform duration-200" />
                )}
              </Link>
                </>
              )}

              {/* Mobile Divider & Touch-Friendly Hamburger Menu Toggle */}
              <div className="lg:hidden flex items-center">
                <span className="w-px h-4 bg-[#3B2418]/15 mr-0.5" />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open navigation menu"
                  aria-expanded={mobileMenuOpen}
                  className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-full text-[#3B2418] hover:bg-[#3B2418]/10 active:bg-[#3B2418]/20 transition-all duration-150 cursor-pointer select-none touch-manipulation"
                >
                  <Menu className="w-5 h-5 pointer-events-none" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* =========================================================================
          LUXURY EDITORIAL ATELIER MOBILE SIDE DRAWER (Smooth Sliding Animation)
      ========================================================================= */}
      <div
        className={`lg:hidden fixed inset-0 z-50 ${
          mobileMenuOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        {/* Frosted Dark Backdrop Blur Overlay with Smooth Fade */}
        <div
          onClick={() => setMobileMenuOpen(false)}
          className={`fixed inset-0 bg-[#2A160C]/60 backdrop-blur-sm cursor-pointer transition-opacity duration-300 ease-out ${
            mobileMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        />

        {/* Luxury Atelier Drawer (Smoothly Slides from Right with Fluid Curve) */}
        <div
          className={`fixed top-0 right-0 bottom-0 w-[84vw] max-w-[340px] bg-[#FAF5EE] text-[#3B2418] rounded-l-[32px] border-l border-white/80 shadow-[-16px_0_50px_rgba(59,36,24,0.35)] flex flex-col justify-between p-6 z-10 overflow-y-auto transform transition-transform duration-400 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform ${
            mobileMenuOpen ? "translate-x-0 pointer-events-auto" : "translate-x-full pointer-events-none"
          }`}
        >
          
          {/* Top Section: Header & Nav Rows */}
          <div className="flex flex-col">
            
            {/* Header Bar: Brand Logo & Frosted Close Button */}
            <div className="flex items-center justify-between pb-5 border-b border-[#3B2418]/10">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center"
              >
                <img
                  src="/exp-assets/makers_ark_clean_no_background.png"
                  alt="MAKERS ARK"
                  className="h-8 w-auto object-contain filter drop-shadow-2xs"
                />
              </Link>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="w-10 h-10 rounded-full bg-white/80 hover:bg-white text-[#3B2418] border border-[#3B2418]/10 shadow-2xs flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-95 touch-manipulation"
              >
                <X className="w-5 h-5 pointer-events-none" />
              </button>
            </div>

            {/* Menu Directory Tagline */}
            <div className="flex items-center justify-between pt-3 pb-2 text-[9px] font-mono uppercase tracking-[0.22em] text-[#3B2418]/50 font-semibold">
              <span>MENU</span>
              <span>{isAdmin ? "ADMIN SECTIONS" : "ATELIER DIRECTORY"}</span>
            </div>

            {/* Elevated Editorial Navigation Links */}
            <nav className="flex flex-col gap-1.5 pt-1">
              {isAdmin ? (
                adminNavLinks.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === "/admin"
                      ? pathname === "/admin"
                      : pathname?.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`group relative flex items-center justify-between px-3.5 py-2.5 rounded-2xl transition-all duration-200 ${
                        active
                          ? "bg-[#3B2418] text-[#FAF5EE] shadow-[0_8px_20px_rgba(59,36,24,0.2)]"
                          : "text-[#3B2418] hover:bg-white/80 hover:translate-x-1"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#8EC5FF]/15 border border-[#8EC5FF]/25 flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4 text-[#8EC5FF]" />
                        </div>
                        <span className="text-xs font-black tracking-[0.12em] uppercase leading-none">
                          {item.label}
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#8EC5FF] group-hover:translate-x-1 transition-transform" />
                    </Link>
                  );
                })
              ) : (
                <>
              {/* 1. Contact Us */}
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className={`group relative flex items-center justify-between px-3.5 py-3 rounded-2xl transition-all duration-200 ${
                  pathname === "/contact"
                    ? "bg-[#3B2418] text-[#FAF5EE] shadow-[0_8px_20px_rgba(59,36,24,0.2)]"
                    : "text-[#3B2418] hover:bg-white/80 hover:translate-x-1"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#8EC5FF]/15 border border-[#8EC5FF]/25 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 text-[#8EC5FF]" />
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-xs font-black tracking-[0.12em] uppercase leading-none">
                      Contact Us
                    </span>
                    <span className="text-[9.5px] mt-1 leading-none font-medium opacity-60">
                      Concierge, WhatsApp & Care
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#8EC5FF] group-hover:translate-x-1 transition-transform" />
              </Link>

              {/* 2. Become a Creator */}
              <Link
                href="/become-a-creator"
                onClick={() => setMobileMenuOpen(false)}
                className={`group relative flex items-center justify-between px-3.5 py-3 rounded-2xl transition-all duration-200 ${
                  pathname === "/become-a-creator"
                    ? "bg-[#3B2418] text-[#FAF5EE] shadow-[0_8px_20px_rgba(59,36,24,0.2)]"
                    : "text-[#3B2418] hover:bg-white/80 hover:translate-x-1"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#8EC5FF]/15 border border-[#8EC5FF]/25 flex items-center justify-center shrink-0">
                    <Palette className="w-4 h-4 text-[#8EC5FF]" />
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-xs font-black tracking-[0.12em] uppercase leading-none">
                      Become a Creator
                    </span>
                    <span className="text-[9.5px] mt-1 leading-none font-medium opacity-60">
                      Share Reels &amp; Co-Curate Kits
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#8EC5FF]/25 text-[#3B2418] whitespace-nowrap">
                    Join Studio
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#8EC5FF] group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>

              {/* 3. About Us */}
              <Link
                href="/about"
                onClick={() => setMobileMenuOpen(false)}
                className={`group relative flex items-center justify-between px-3.5 py-3 rounded-2xl transition-all duration-200 ${
                  pathname === "/about"
                    ? "bg-[#3B2418] text-[#FAF5EE] shadow-[0_8px_20px_rgba(59,36,24,0.2)]"
                    : "text-[#3B2418] hover:bg-white/80 hover:translate-x-1"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#8EC5FF]/15 border border-[#8EC5FF]/25 flex items-center justify-center shrink-0">
                    <BookOpen className="w-4 h-4 text-[#8EC5FF]" />
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-xs font-black tracking-[0.12em] uppercase leading-none">
                      About Us
                    </span>
                    <span className="text-[9.5px] mt-1 leading-none font-medium opacity-60">
                      Kannur Craft Roots &amp; Story
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#8EC5FF] group-hover:translate-x-1 transition-transform" />
              </Link>

              {/* 4. Help and Support */}
              <Link
                href="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className={`group relative flex items-center justify-between px-3.5 py-3 rounded-2xl transition-all duration-200 ${
                  pathname === "/contact#help"
                    ? "bg-[#3B2418] text-[#FAF5EE] shadow-[0_8px_20px_rgba(59,36,24,0.2)]"
                    : "text-[#3B2418] hover:bg-white/80 hover:translate-x-1"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#8EC5FF]/15 border border-[#8EC5FF]/25 flex items-center justify-center shrink-0">
                    <HelpCircle className="w-4 h-4 text-[#8EC5FF]" />
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-xs font-black tracking-[0.12em] uppercase leading-none">
                      Help & Support
                    </span>
                    <span className="text-[9.5px] mt-1 leading-none font-medium opacity-60">
                      Track Orders, Shipping & FAQs
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#8EC5FF] group-hover:translate-x-1 transition-transform" />
              </Link>
                </>
              )}
            </nav>
          </div>

          {/* Bottom Actions: User Account Authentication Status + Hallmark */}
          <div className="pt-4 mt-5 border-t border-[#3B2418]/10 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-[#3B2418]/50 font-bold">
                ACCOUNT
              </span>
              <span className="text-[9px] font-mono text-[#3B2418]/60 uppercase font-semibold">
                {user ? "AUTHENTICATED" : "GUEST"}
              </span>
            </div>

            {user ? (
              /* Logged In State: User Name, Avatar, and Links */
              <div className="p-3 rounded-2xl bg-white/80 border border-[#3B2418]/10 shadow-2xs flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-[#8EC5FF] text-[#3B2418] font-black text-sm flex items-center justify-center shrink-0 shadow-2xs">
                      {user.name ? user.name.charAt(0).toUpperCase() : "U"}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-black tracking-wide uppercase text-[#3B2418] truncate">
                        {user.name}
                      </span>
                      <span className="text-[9.5px] text-[#3B2418]/60 font-medium truncate">
                        {user.email || "Active Collector"}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="text-[10px] font-bold uppercase tracking-wider text-[#3B2418]/60 hover:text-[#3B2418] px-2 py-1 rounded-lg hover:bg-[#3B2418]/5 transition-colors cursor-pointer shrink-0"
                  >
                    Sign Out
                  </button>
                </div>

                <div className="pt-2 border-t border-[#3B2418]/8 flex items-center justify-between">
                  <Link
                    href="/account"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-[11px] font-bold text-[#3B2418] hover:text-[#8EC5FF] transition-colors flex items-center gap-1"
                  >
                    <span>View Profile & Orders</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#8EC5FF]" />
                  </Link>
                </div>
              </div>
            ) : (
              /* Not Logged In State: Show Login Option */
              <Link
                href="/account"
                onClick={() => setMobileMenuOpen(false)}
                className="group flex items-center justify-between p-3 rounded-2xl bg-[#3B2418] hover:bg-[#8EC5FF] text-[#FAF5EE] hover:text-[#3B2418] transition-all duration-200 shadow-[0_4px_16px_rgba(59,36,24,0.18)] cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                    <User className="w-4 h-4 text-[#8EC5FF] group-hover:text-[#3B2418] transition-colors" />
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-xs font-black tracking-[0.12em] uppercase leading-none">
                      Log In / Sign Up
                    </span>
                    <span className="text-[9.5px] mt-1 leading-none font-medium opacity-75">
                      Access Orders & Saved Items
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#8EC5FF] group-hover:text-[#3B2418] group-hover:translate-x-1 transition-all" />
              </Link>
            )}

            {/* Free Pan-India Delivery Ribbon */}
            <div className="pt-1 text-center text-[10px] text-[#3B2418]/65 font-medium flex items-center justify-center gap-1.5">
              <span className="text-[#8EC5FF]">&bull;</span>
              <span>Free Pan-India Delivery over ₹999</span>
              <span className="text-[#8EC5FF]">&bull;</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
