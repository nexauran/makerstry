"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { User, Package, Heart, LogIn, LogOut, CheckCircle2 } from "lucide-react";

interface StoredUser {
  name: string;
  email: string;
}

export default function AccountPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [currentUser, setCurrentUser] = useState<StoredUser | null>(null);

  // Sync with current user state from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const checkUser = () => {
        try {
          const stored = localStorage.getItem("gcollection_user");
          if (stored) {
            const parsed = JSON.parse(stored);
            if (parsed && (parsed.name || parsed.email)) {
              setCurrentUser(parsed);
              return;
            }
          }
        } catch {
          // ignore
        }
        setCurrentUser(null);
      };

      checkUser();
      window.addEventListener("storage", checkUser);
      window.addEventListener("gcollection_auth_change", checkUser);
      return () => {
        window.removeEventListener("storage", checkUser);
        window.removeEventListener("gcollection_auth_change", checkUser);
      };
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    const resolvedName =
      name.trim() ||
      email
        .split("@")[0]
        .replace(/[._-]/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());
    const userData: StoredUser = {
      name: resolvedName,
      email: email.trim(),
    };

    if (typeof window !== "undefined") {
      localStorage.setItem("gcollection_user", JSON.stringify(userData));
      window.dispatchEvent(new Event("gcollection_auth_change"));
    }
    setCurrentUser(userData);
  };

  const handleSignOut = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("gcollection_user");
      window.dispatchEvent(new Event("gcollection_auth_change"));
    }
    setCurrentUser(null);
    setName("");
    setEmail("");
    setPassword("");
  };

  return (
    <div className="min-h-screen bg-[#F2E8DA] text-[#3B2418] flex flex-col selection:bg-[#8EC5FF] selection:text-[#3B2418]">
      <Navbar />

      <main className="flex-1 max-w-md mx-auto w-full px-4 sm:px-6 pt-28 sm:pt-36 pb-28 flex flex-col justify-center">
        {currentUser ? (
          /* Logged In Dashboard Card */
          <div className="bg-[#FAF5EE] rounded-3xl p-6 sm:p-8 border border-[#3B2418]/10 shadow-sm animate-in fade-in duration-300">
            <div className="text-center mb-6">
              <div className="w-16 h-16 rounded-full bg-[#8EC5FF] text-[#3B2418] flex items-center justify-center font-black text-2xl mx-auto shadow-2xs mb-3 border-2 border-white">
                {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : "U"}
              </div>

              <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#3B2418]/60 bg-[#3B2418]/5 px-2.5 py-0.5 rounded-full mb-1.5">
                <CheckCircle2 className="w-3 h-3 text-[#8EC5FF]" />
                <span>Verified Maker</span>
              </div>

              <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-[#3B2418]">
                {currentUser.name}
              </h1>
              <p className="text-xs text-[#3B2418]/70 mt-0.5">
                {currentUser.email}
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-col gap-2 pt-2 border-t border-[#3B2418]/10">
              <Link
                href="/my-order"
                className="flex items-center justify-between p-3.5 rounded-2xl bg-white hover:bg-white/80 border border-[#3B2418]/10 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#8EC5FF]/15 flex items-center justify-center">
                    <Package className="w-4 h-4 text-[#8EC5FF]" />
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#3B2418]">
                      My Orders
                    </div>
                    <div className="text-[10px] text-[#3B2418]/60">
                      Track deliveries and shipments
                    </div>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#8EC5FF] group-hover:translate-x-1 transition-transform">
                  &rarr;
                </span>
              </Link>

              <Link
                href="/wishlist"
                className="flex items-center justify-between p-3.5 rounded-2xl bg-white hover:bg-white/80 border border-[#3B2418]/10 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#8EC5FF]/15 flex items-center justify-center">
                    <Heart className="w-4 h-4 text-[#8EC5FF]" />
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#3B2418]">
                      Saved Wishlist
                    </div>
                    <div className="text-[10px] text-[#3B2418]/60">
                      Curated creative inspirations
                    </div>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#8EC5FF] group-hover:translate-x-1 transition-transform">
                  &rarr;
                </span>
              </Link>
            </div>

            {/* Sign Out Button */}
            <div className="mt-6 pt-4 border-t border-[#3B2418]/10">
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full py-3 px-6 rounded-full bg-white hover:bg-[#3B2418] text-[#3B2418] hover:text-[#FAF5EE] border border-[#3B2418]/15 font-bold text-xs uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        ) : (
          /* Login / Register Card */
          <div className="bg-[#FAF5EE] rounded-3xl p-6 sm:p-8 border border-[#3B2418]/10 shadow-sm animate-in fade-in duration-300">
            {/* Header */}
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#3B2418] mx-auto shadow-2xs mb-3 border border-[#3B2418]/10">
                <User className="w-6 h-6 text-[#8EC5FF]" />
              </div>

              <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-[#3B2418]">
                {isLogin ? "Welcome Back" : "Create Account"}
              </h1>
              <p className="text-xs text-[#3B2418]/70 mt-1">
                {isLogin
                  ? "Sign in to access orders, saved items, and your maker profile."
                  : "Join MAKERS ARK — where makers shop, discover, learn, and create."}
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
              {!isLogin && (
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3B2418] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    required
                    className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#3B2418]/15 focus:border-[#3B2418] focus:outline-none text-xs font-medium"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3B2418] mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#3B2418]/15 focus:border-[#3B2418] focus:outline-none text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3B2418] mb-1">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#3B2418]/15 focus:border-[#3B2418] focus:outline-none text-xs font-medium"
                />
              </div>

              <button
                type="submit"
                className="mt-2 w-full py-3 px-6 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-[#F2E8DA] hover:text-[#3B2418] font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-sm flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <LogIn className="w-4 h-4" />
                <span>{isLogin ? "Sign In" : "Create Account"}</span>
              </button>
            </form>

            {/* Switch tab */}
            <div className="mt-5 pt-4 border-t border-[#3B2418]/10 text-center text-xs text-[#3B2418]/70">
              {isLogin ? (
                <span>
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    onClick={() => setIsLogin(false)}
                    className="font-bold underline text-[#3B2418] cursor-pointer"
                  >
                    Create one
                  </button>
                </span>
              ) : (
                <span>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => setIsLogin(true)}
                    className="font-bold underline text-[#3B2418] cursor-pointer"
                  >
                    Sign in
                  </button>
                </span>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
