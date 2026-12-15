"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  CheckCircle2,
  Eye,
  EyeOff,
  Heart,
  KeyRound,
  LogIn,
  LogOut,
  Mail,
  MessageSquare,
  Package,
  Palette,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabase } from "@/lib/supabase";
import { trackEvent } from "@/lib/analytics";
import { notifyToast } from "@/lib/toast";
import { CART_EVENT, getCartItems } from "@/lib/cart";
import {
  WISHLIST_EVENT,
  getSavedIdeas,
  getSavedProducts,
} from "@/lib/wishlist";

interface StoredUser {
  name: string;
  email: string;
}

type AuthMode = "signin" | "signup" | "forgot" | "reset";

export default function AccountPage() {
  const router = useRouter();
  const [authMode, setAuthMode] = useState<AuthMode>("signin");
  const [nextPath, setNextPath] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [needsVerificationEmail, setNeedsVerificationEmail] = useState<
    string | null
  >(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<StoredUser | null>(null);
  const [savedProductCount, setSavedProductCount] = useState(0);
  const [savedIdeaCount, setSavedIdeaCount] = useState(0);
  const [cartCount, setCartCount] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [feedbackCategory, setFeedbackCategory] = useState<
    "experience" | "bug" | "idea"
  >("experience");
  const [feedbackText, setFeedbackText] = useState("");
  const [sendingFeedback, setSendingFeedback] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "reset") {
      void Promise.resolve().then(() => setAuthMode("reset"));
    }
    const nextParam = params.get("next");
    if (nextParam && nextParam.startsWith("/")) {
      void Promise.resolve().then(() => setNextPath(nextParam));
    }
  }, []);

  // Sync with current user state from localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;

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

    const syncCounts = () => {
      setSavedProductCount(getSavedProducts().length);
      setSavedIdeaCount(getSavedIdeas().length);
      setCartCount(
        getCartItems().reduce((sum, item) => sum + item.qty, 0)
      );
    };

    checkUser();
    if (supabase) {
      supabase.auth.getUser().then(({ data }) => {
        if (data.user) {
          const metaName =
            (data.user.user_metadata?.full_name as string | undefined) ||
            data.user.email?.split("@")[0] ||
            "Maker";
          const userData: StoredUser = {
            name: metaName,
            email: data.user.email ?? "",
          };
          localStorage.setItem("gcollection_user", JSON.stringify(userData));
          window.dispatchEvent(new Event("gcollection_auth_change"));
          setCurrentUser(userData);
        }
      });
    }
    syncCounts();
    window.addEventListener("storage", checkUser);
    window.addEventListener("gcollection_auth_change", checkUser);
    window.addEventListener(WISHLIST_EVENT, syncCounts);
    window.addEventListener(CART_EVENT, syncCounts);
    return () => {
      window.removeEventListener("storage", checkUser);
      window.removeEventListener("gcollection_auth_change", checkUser);
      window.removeEventListener(WISHLIST_EVENT, syncCounts);
      window.removeEventListener(CART_EVENT, syncCounts);
    };
  }, []);

  const switchMode = (mode: AuthMode) => {
    setAuthMode(mode);
    setAuthError(null);
    setAuthNotice(null);
    setNeedsVerificationEmail(null);
    setOtpSent(false);
    setOtpCode("");
    setPassword("");
    setConfirmPassword("");
  };

  const handleGoogleSignIn = async () => {
    if (!supabase) return;
    setAuthLoading(true);
    setAuthError(null);
    const redirectNext = nextPath || "/account";
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(redirectNext)}`,
      },
    });
    if (error) {
      setAuthError(error.message);
      setAuthLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!supabase || !needsVerificationEmail) return;
    setAuthLoading(true);
    setAuthError(null);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: needsVerificationEmail,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/account`,
      },
    });
    if (error) {
      setAuthError(error.message);
    } else {
      setAuthNotice(
        `Verification email resent to ${needsVerificationEmail}. Check your inbox.`
      );
      setNeedsVerificationEmail(null);
    }
    setAuthLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setAuthError("Authentication service is not configured.");
      return;
    }

    setAuthLoading(true);
    setAuthError(null);
    setAuthNotice(null);
    setNeedsVerificationEmail(null);

    if (authMode === "forgot") {
      if (!email.trim()) {
        setAuthError("Please enter your account email address.");
        setAuthLoading(false);
        return;
      }

      if (!otpSent) {
        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "send", email: email.trim() }),
        });
        const data = (await res.json()) as { ok: boolean; error?: string };
        if (!res.ok || !data.ok) {
          setAuthError(data.error || "Failed to send OTP.");
        } else {
          setOtpSent(true);
          setAuthNotice(
            `6-digit OTP sent to ${email.trim()} via Resend. Check your inbox.`
          );
        }
        setAuthLoading(false);
        return;
      }

      if (!/^\d{6}$/.test(otpCode.trim())) {
        setAuthError("Please enter the 6-digit OTP sent to your email.");
        setAuthLoading(false);
        return;
      }
      if (password.length < 8) {
        setAuthError("New password must be at least 8 characters long.");
        setAuthLoading(false);
        return;
      }
      if (password !== confirmPassword) {
        setAuthError("Passwords do not match.");
        setAuthLoading(false);
        return;
      }

      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify",
          email: email.trim(),
          otp: otpCode.trim(),
          newPassword: password,
        }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setAuthError(data.error || "Failed to verify OTP.");
      } else {
        setOtpSent(false);
        setOtpCode("");
        setPassword("");
        setConfirmPassword("");
        setAuthMode("signin");
        setAuthNotice(
          "Password reset successful! You can now sign in with your new password."
        );
      }
      setAuthLoading(false);
      return;
    }

    if (authMode === "reset") {
      if (password.length < 8) {
        setAuthError("New password must be at least 8 characters long.");
        setAuthLoading(false);
        return;
      }
      if (password !== confirmPassword) {
        setAuthError("Passwords do not match.");
        setAuthLoading(false);
        return;
      }
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setAuthError(error.message);
      } else {
        setAuthNotice("Password updated successfully.");
        setPassword("");
        setConfirmPassword("");
        setAuthMode("signin");
      }
      setAuthLoading(false);
      return;
    }

    const resolvedName =
      name.trim() ||
      email
        .split("@")[0]
        .replace(/[._-]/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());

    if (authMode === "signin") {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setAuthError(error.message);
        if (error.message.toLowerCase().includes("confirm")) {
          setNeedsVerificationEmail(email.trim());
        }
        setAuthLoading(false);
        return;
      }
      const metaName =
        (data.user?.user_metadata?.full_name as string | undefined) ||
        resolvedName;
      const userData: StoredUser = {
        name: metaName,
        email: data.user?.email ?? email.trim(),
      };
      localStorage.setItem("gcollection_user", JSON.stringify(userData));
      window.dispatchEvent(new Event("gcollection_auth_change"));
      setCurrentUser(userData);
      setAuthLoading(false);
      if (nextPath) router.replace(nextPath);
      return;
    }

    // authMode === "signup"
    if (password.length < 8) {
      setAuthError("Password must be at least 8 characters long.");
      setAuthLoading(false);
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: resolvedName },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/account`,
      },
    });
    if (error) {
      setAuthError(error.message);
      setAuthLoading(false);
      return;
    }

    if (data.user && data.session) {
      trackEvent("signup", { method: "email" });
      fetch("/api/email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.session.access_token}`,
        },
        body: JSON.stringify({
          type: "welcome",
          name: resolvedName,
          email: email.trim(),
        }),
      }).catch(() => {});

      await supabase.from("profiles").upsert({
        id: data.user.id,
        full_name: resolvedName,
        email: email.trim(),
      });
      const userData: StoredUser = {
        name: resolvedName,
        email: email.trim(),
      };
      localStorage.setItem("gcollection_user", JSON.stringify(userData));
      window.dispatchEvent(new Event("gcollection_auth_change"));
      setCurrentUser(userData);
    } else {
      setAuthNotice(
        "Account created! Check your email to verify your address, then sign in."
      );
      setNeedsVerificationEmail(email.trim());
    }
    setAuthLoading(false);
  };

  const handleExportData = async () => {
    if (!supabase) return;
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;
    if (!token) return;

    const res = await fetch("/api/account/export", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      notifyToast("Could not export data right now.", "error");
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "makersark-my-data.json";
    a.click();
    URL.revokeObjectURL(url);
    notifyToast("Your MakersArk data export has started.", "success");
  };

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    if (typeof window !== "undefined") {
      localStorage.removeItem("gcollection_user");
      window.dispatchEvent(new Event("gcollection_auth_change"));
    }
    setCurrentUser(null);
    setName("");
    setEmail("");
    setPassword("");
  };

  const handleDeleteAccount = async () => {
    if (!supabase) return;
    setDeletingAccount(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) {
        notifyToast("Please sign in again to delete your account.", "error");
        return;
      }
      const res = await fetch("/api/account/delete", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        notifyToast("Could not delete account right now.", "error");
        return;
      }
      notifyToast("Your MakersArk account has been deleted.", "success");
      setConfirmDelete(false);
      await handleSignOut();
    } catch {
      notifyToast("Network error deleting account.", "error");
    } finally {
      setDeletingAccount(false);
    }
  };

  const handleSendFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (feedbackText.trim().length < 5) {
      notifyToast("Please write at least 5 characters of feedback.", "error");
      return;
    }
    setSendingFeedback(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: feedbackCategory,
          message: feedbackText.trim(),
          email: currentUser?.email,
          page: "/account",
        }),
      });
      if (!res.ok) {
        notifyToast("Unable to send feedback right now.", "error");
        return;
      }
      setFeedbackText("");
      notifyToast("Thank you! Your beta feedback reached our Kannur studio.", "success");
    } catch {
      notifyToast("Network error sending feedback.", "error");
    } finally {
      setSendingFeedback(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#FBF8F4] text-[#3B2418] flex flex-col selection:bg-[#8EC5FF] selection:text-[#3B2418]">
      <Navbar />

      <main id="main-content" className="flex-1 w-full">
        {currentUser && authMode !== "reset" ? (
          /* Logged-In Maker Studio Dashboard */
          <section className="w-full pt-28 sm:pt-32 pb-16 px-4 sm:px-6 md:px-10">
            <div className="max-w-5xl mx-auto space-y-8">
              {/* Espresso Member Banner */}
              <div className="relative overflow-hidden rounded-[28px] sm:rounded-[34px] bg-[#3B2418] text-white p-6 sm:p-10 border border-white/10 shadow-[0_24px_60px_-20px_rgba(59,36,24,0.5)]">
                {/* Ambient Studio Glow & Tactile Grain */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -right-20 w-72 h-72 rounded-full blur-[90px]"
                  style={{ background: "rgba(142, 197, 255, 0.18)" }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-60"
                  style={{
                    backgroundImage:
                      "radial-gradient(rgba(255,255,255,0.08) 1px, transparent 0)",
                    backgroundSize: "18px 18px",
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 rounded-[20px] sm:rounded-[26px] border border-white/[0.08]"
                />

                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="flex items-center gap-4 sm:gap-5">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#8EC5FF] text-[#3B2418] flex items-center justify-center font-black text-2xl sm:text-3xl border-2 border-white/90 ring-4 ring-[#8EC5FF]/25 shrink-0 shadow-lg">
                      {currentUser.name
                        ? currentUser.name.charAt(0).toUpperCase()
                        : "M"}
                    </div>
                    <div className="min-w-0">
                      <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#8EC5FF] mb-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Verified Maker</span>
                      </div>
                      <h1 className="text-2xl sm:text-4xl font-black uppercase tracking-tight leading-none truncate">
                        {currentUser.name}
                      </h1>
                      <p className="text-xs sm:text-sm text-white/70 mt-1.5 truncate">
                        {currentUser.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
                    <Link
                      href="/shop"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#8EC5FF] hover:bg-white text-[#3B2418] text-xs font-extrabold uppercase tracking-wider transition-colors"
                    >
                      <span>Shop</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => void handleExportData()}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white text-white hover:text-[#3B2418] border border-white/15 text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      <span>Export Data</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white text-white hover:text-[#3B2418] border border-white/15 text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Live Account Activity Strip */}
              <div className="rounded-[24px] bg-white border border-[#3B2418]/10 shadow-sm grid grid-cols-3 divide-x divide-[#3B2418]/10">
                <Link
                  href="/wishlist"
                  className="p-5 sm:p-6 hover:bg-[#FBF8F4] transition-colors"
                >
                  <p className="text-2xl sm:text-3xl font-black text-[#3B2418]">
                    {savedProductCount}
                  </p>
                  <p className="mt-1 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#2B7EA8]">
                    Saved Supplies
                  </p>
                </Link>
                <Link
                  href="/wishlist"
                  className="p-5 sm:p-6 hover:bg-[#FBF8F4] transition-colors"
                >
                  <p className="text-2xl sm:text-3xl font-black text-[#3B2418]">
                    {savedIdeaCount}
                  </p>
                  <p className="mt-1 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#2B7EA8]">
                    Pinned Boards
                  </p>
                </Link>
                <Link
                  href="/cart"
                  className="p-5 sm:p-6 hover:bg-[#FBF8F4] transition-colors"
                >
                  <p className="text-2xl sm:text-3xl font-black text-[#3B2418]">
                    {cartCount}
                  </p>
                  <p className="mt-1 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#2B7EA8]">
                    In Your Bag
                  </p>
                </Link>
              </div>

              {/* Quick Studio Actions Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    href: "/my-order",
                    title: "My Orders",
                    desc: "Track Kannur studio dispatches & past kits",
                    Icon: Package,
                    visibility: "",
                  },
                  {
                    href: "/wishlist",
                    title: "Saved & Wishlist",
                    desc: "Review pinned moodboards and saved supplies",
                    Icon: Heart,
                    visibility: "",
                  },
                  {
                    href: "/become-a-creator",
                    title: "Become a Creator",
                    desc: "Share your craft reels, co-curate kits & join the studio",
                    Icon: Palette,
                    visibility: "",
                  },
                  {
                    href: "/contact",
                    title: "Studio Concierge",
                    desc: "Need help with an order or custom kit?",
                    Icon: MessageSquare,
                    visibility: "lg:hidden",
                  },
                  {
                    href: "/about",
                    title: "About Us",
                    desc: "Kannur craft roots, materials & studio story",
                    Icon: BookOpen,
                    visibility: "hidden lg:flex",
                  },
                ].map(({ href, title, desc, Icon, visibility }) => (
                  <Link
                    key={`${href}-${title}`}
                    href={href}
                    className={`group p-5 sm:p-6 rounded-[24px] bg-white border border-[#3B2418]/10 hover:border-[#8EC5FF] shadow-sm hover:shadow-md transition-all items-center justify-between gap-4 ${
                      visibility || "flex"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-11 h-11 rounded-2xl bg-[#F2E8DA]/80 group-hover:bg-[#8EC5FF]/35 flex items-center justify-center transition-colors shrink-0">
                        <Icon className="w-5 h-5 text-[#3B2418]" />
                      </div>
                      <div>
                        <h2 className="text-sm sm:text-base font-black uppercase tracking-tight text-[#3B2418]">
                          {title}
                        </h2>
                        <p className="text-xs text-[#3B2418]/65 mt-0.5">{desc}</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#2B7EA8] group-hover:translate-x-1 transition-transform shrink-0" />
                  </Link>
                ))}
              </div>

              {/* Beta Tester Feedback & Account Privacy Controls */}
              <div className="grid md:grid-cols-2 gap-4">
                <form
                  onSubmit={handleSendFeedback}
                  className="rounded-[24px] bg-white border border-[#3B2418]/10 p-6 shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-black uppercase tracking-tight text-[#3B2418]">
                      Beta Studio Feedback
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#8EC5FF]/25 text-[#3B2418] text-[10px] font-extrabold uppercase tracking-wider">
                      Beta
                    </span>
                  </div>
                  <p className="text-xs text-[#6E5649]">
                    Spot a bug or have a feature idea? Send it straight to our Kannur team.
                  </p>
                  <div className="flex items-center gap-2">
                    {(["experience", "bug", "idea"] as const).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setFeedbackCategory(cat)}
                        className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border transition-colors cursor-pointer ${
                          feedbackCategory === cat
                            ? "bg-[#3B2418] text-white border-[#3B2418]"
                            : "bg-[#FBF8F4] text-[#3B2418] border-[#3B2418]/15"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={2}
                    minLength={5}
                    maxLength={1500}
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="Share your feedback..."
                    className="w-full rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 px-3.5 py-2 text-xs text-[#3B2418] focus:outline-none focus:border-[#2B7EA8]"
                  />
                  <button
                    type="submit"
                    disabled={sendingFeedback}
                    className="px-5 py-2 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] disabled:opacity-50 text-[11px] font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    {sendingFeedback ? "Sending..." : "Send Feedback"}
                  </button>
                </form>

                <div className="rounded-[24px] bg-white border border-red-200/80 p-6 shadow-sm flex flex-col justify-between gap-4">
                  <div>
                    <h2 className="text-sm font-black uppercase tracking-tight text-red-900">
                      Privacy &amp; Account Deletion
                    </h2>
                    <p className="text-xs text-[#6E5649] mt-1 leading-relaxed">
                      Permanently remove your profile, saved items, cart, and reviews. Past order totals are anonymized for studio accounting.
                    </p>
                  </div>
                  {!confirmDelete ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="self-start px-5 py-2 rounded-full bg-red-50 hover:bg-red-100 border border-red-200 text-red-800 text-[11px] font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Delete My Account
                    </button>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={deletingAccount}
                        onClick={() => void handleDeleteAccount()}
                        className="px-5 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white disabled:opacity-50 text-[11px] font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        {deletingAccount ? "Deleting..." : "Confirm Permanent Delete"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="px-4 py-2 rounded-full bg-[#FBF8F4] border border-[#3B2418]/15 text-[#3B2418] text-[11px] font-bold uppercase tracking-wider cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        ) : (
          /* Logged-Out Editorial Auth Studio */
          <section className="relative w-full overflow-hidden pt-28 sm:pt-32 pb-16 px-4 sm:px-6 md:px-10">
            <img
              src="/hero/hero-bg-5.jpg"
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover opacity-12 pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "linear-gradient(to bottom, #FBF8F4 0%, rgba(251,248,244,0.82) 50%, #FBF8F4 100%)",
              }}
            />

            <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              {/* Left Column: Editorial Welcome & Perks */}
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#3B2418]/70">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8EC5FF]" />
                  <span>MakersArk Studio Account</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-black uppercase tracking-tight leading-[0.98]">
                  Your Creative Table.
                </h1>

                <p className="text-sm text-[#3B2418]/75 font-light max-w-md leading-relaxed">
                  Sign in to keep your pinned moodboards, saved craft supplies, and studio orders together in one calm place.
                </p>

                <div className="space-y-3 pt-2">
                  {[
                    {
                      Icon: Bookmark,
                      text: "Pin & revisit moodboards from Discover",
                    },
                    {
                      Icon: Package,
                      text: "Track Kannur studio orders & dispatches",
                    },
                    {
                      Icon: Sparkles,
                      text: "Save favorite pigments, paper & DIY kits",
                    },
                  ].map(({ Icon, text }) => (
                    <div
                      key={text}
                      className="flex items-center gap-3 text-xs sm:text-sm font-semibold text-[#3B2418]/85"
                    >
                      <span className="w-8 h-8 rounded-full bg-white border border-[#3B2418]/10 flex items-center justify-center shrink-0 shadow-xs">
                        <Icon className="w-3.5 h-3.5 text-[#2B7EA8]" />
                      </span>
                      <span>{text}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Clean Auth Card */}
              <div className="lg:col-span-6">
                <div className="max-w-md mx-auto lg:ml-auto lg:mr-0 rounded-[28px] bg-white border border-[#3B2418]/10 shadow-[0_22px_50px_-15px_rgba(59,36,24,0.12)] p-6 sm:p-8 space-y-5">
                  {authMode === "signin" || authMode === "signup" ? (
                    <div className="grid grid-cols-2 p-1 rounded-full bg-[#F2E8DA]/80 border border-[#3B2418]/10">
                      <button
                        type="button"
                        onClick={() => switchMode("signin")}
                        className={`py-2 rounded-full text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                          authMode === "signin"
                            ? "bg-[#3B2418] text-white shadow-sm"
                            : "text-[#3B2418]/70 hover:text-[#3B2418]"
                        }`}
                      >
                        Sign In
                      </button>
                      <button
                        type="button"
                        onClick={() => switchMode("signup")}
                        className={`py-2 rounded-full text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                          authMode === "signup"
                            ? "bg-[#3B2418] text-white shadow-sm"
                            : "text-[#3B2418]/70 hover:text-[#3B2418]"
                        }`}
                      >
                        Create Account
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between border-b border-[#3B2418]/10 pb-3">
                      <div className="flex items-center gap-2">
                        <KeyRound className="w-4 h-4 text-[#2B7EA8]" />
                        <span className="text-xs font-black uppercase tracking-wider text-[#3B2418]">
                          {authMode === "forgot"
                            ? "Reset Password"
                            : "Set New Password"}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => switchMode("signin")}
                        className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#2B7EA8] hover:underline cursor-pointer"
                      >
                        <ArrowLeft className="w-3 h-3" />
                        <span>Back</span>
                      </button>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4">
                    {authMode === "signup" && (
                      <div>
                        <label
                          htmlFor="account-name"
                          className="block text-[11px] font-extrabold uppercase tracking-wider text-[#3B2418]/70 mb-1.5"
                        >
                          Full Name
                        </label>
                        <input
                          id="account-name"
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Ananya Nair"
                          className="w-full px-4 py-3 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-sm text-[#3B2418] placeholder:text-[#3B2418]/40 focus:outline-none focus:border-[#8EC5FF] focus:ring-2 focus:ring-[#8EC5FF]/30 transition-all"
                        />
                      </div>
                    )}

                    {authMode !== "reset" && (
                      <div>
                        <label
                          htmlFor="account-email"
                          className="block text-[11px] font-extrabold uppercase tracking-wider text-[#3B2418]/70 mb-1.5"
                        >
                          Email Address
                        </label>
                        <input
                          id="account-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@studio.com"
                          className="w-full px-4 py-3 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-sm text-[#3B2418] placeholder:text-[#3B2418]/40 focus:outline-none focus:border-[#8EC5FF] focus:ring-2 focus:ring-[#8EC5FF]/30 transition-all"
                        />
                      </div>
                    )}

                    {authMode === "forgot" && otpSent && (
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label
                            htmlFor="account-otp"
                            className="block text-[11px] font-extrabold uppercase tracking-wider text-[#3B2418]/70"
                          >
                            6-Digit OTP Code
                          </label>
                          <button
                            type="button"
                            onClick={() => setOtpSent(false)}
                            className="text-[11px] font-bold text-[#2B7EA8] hover:underline cursor-pointer"
                          >
                            Resend OTP
                          </button>
                        </div>
                        <input
                          id="account-otp"
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          required
                          autoComplete="one-time-code"
                          value={otpCode}
                          onChange={(e) =>
                            setOtpCode(e.target.value.replace(/\D/g, ""))
                          }
                          placeholder="123456"
                          className="w-full px-4 py-3 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-base font-mono tracking-[0.25em] text-center text-[#3B2418] placeholder:text-[#3B2418]/30 focus:outline-none focus:border-[#8EC5FF] focus:ring-2 focus:ring-[#8EC5FF]/30 transition-all"
                        />
                      </div>
                    )}

                    {(authMode === "signin" ||
                      authMode === "signup" ||
                      authMode === "reset" ||
                      (authMode === "forgot" && otpSent)) && (
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label
                            htmlFor="account-password"
                            className="block text-[11px] font-extrabold uppercase tracking-wider text-[#3B2418]/70"
                          >
                            {authMode === "reset" || authMode === "forgot"
                              ? "New Password"
                              : "Password"}
                          </label>
                          {authMode === "signin" && (
                            <button
                              type="button"
                              onClick={() => switchMode("forgot")}
                              className="text-[11px] font-bold text-[#2B7EA8] hover:underline cursor-pointer"
                            >
                              Forgot password?
                            </button>
                          )}
                        </div>
                        <div className="relative">
                          <input
                            id="account-password"
                            type={showPassword ? "text" : "password"}
                            required
                            autoComplete={
                              authMode === "signin"
                                ? "current-password"
                                : "new-password"
                            }
                            minLength={authMode === "signin" ? 1 : 8}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full pl-4 pr-11 py-3 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-sm text-[#3B2418] placeholder:text-[#3B2418]/40 focus:outline-none focus:border-[#8EC5FF] focus:ring-2 focus:ring-[#8EC5FF]/30 transition-all"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((s) => !s)}
                            aria-label={
                              showPassword ? "Hide password" : "Show password"
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#3B2418]/50 hover:text-[#3B2418] p-1 cursor-pointer"
                          >
                            {showPassword ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                        {(authMode === "signup" ||
                          authMode === "reset" ||
                          (authMode === "forgot" && otpSent)) && (
                          <p className="text-[10px] text-[#3B2418]/55 mt-1">
                            Minimum 8 characters required.
                          </p>
                        )}
                      </div>
                    )}

                    {(authMode === "reset" ||
                      (authMode === "forgot" && otpSent)) && (
                      <div>
                        <label
                          htmlFor="account-confirm-password"
                          className="block text-[11px] font-extrabold uppercase tracking-wider text-[#3B2418]/70 mb-1.5"
                        >
                          Confirm New Password
                        </label>
                        <input
                          id="account-confirm-password"
                          type={showPassword ? "text" : "password"}
                          required
                          minLength={8}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full px-4 py-3 rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 text-sm text-[#3B2418] placeholder:text-[#3B2418]/40 focus:outline-none focus:border-[#8EC5FF] focus:ring-2 focus:ring-[#8EC5FF]/30 transition-all"
                        />
                      </div>
                    )}

                    {authError && (
                      <div className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 space-y-2">
                        <p>{authError}</p>
                        {needsVerificationEmail && (
                          <button
                            type="button"
                            onClick={() => void handleResendVerification()}
                            className="text-[11px] underline font-extrabold uppercase tracking-wider text-[#3B2418] cursor-pointer"
                          >
                            Resend verification email
                          </button>
                        )}
                      </div>
                    )}

                    {authNotice && (
                      <div className="text-xs font-bold text-[#2B7EA8] bg-[#8EC5FF]/15 border border-[#8EC5FF]/40 rounded-xl px-4 py-2.5 space-y-2">
                        <p>{authNotice}</p>
                        {needsVerificationEmail && (
                          <button
                            type="button"
                            onClick={() => void handleResendVerification()}
                            className="text-[11px] underline font-extrabold uppercase tracking-wider text-[#3B2418] cursor-pointer"
                          >
                            Resend verification email
                          </button>
                        )}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] disabled:opacity-60 text-white hover:text-[#3B2418] text-xs font-black uppercase tracking-wider transition-colors shadow-sm cursor-pointer"
                    >
                      {authMode === "signin" && (
                        <>
                          <LogIn className="w-4 h-4" />
                          <span>{authLoading ? "Signing In..." : "Sign In"}</span>
                        </>
                      )}
                      {authMode === "signup" && (
                        <>
                          <UserPlus className="w-4 h-4" />
                          <span>
                            {authLoading ? "Creating..." : "Create Account"}
                          </span>
                        </>
                      )}
                      {authMode === "forgot" && (
                        <>
                          <Mail className="w-4 h-4" />
                          <span>
                            {authLoading
                              ? otpSent
                                ? "Verifying..."
                                : "Sending OTP..."
                              : otpSent
                                ? "Verify OTP & Reset Password"
                                : "Send 6-Digit OTP"}
                          </span>
                        </>
                      )}
                      {authMode === "reset" && (
                        <>
                          <ShieldCheck className="w-4 h-4" />
                          <span>
                            {authLoading ? "Updating..." : "Update Password"}
                          </span>
                        </>
                      )}
                    </button>
                  </form>

                  {(authMode === "signin" || authMode === "signup") && (
                    <div className="space-y-3 pt-1">
                      <div className="relative flex items-center justify-center">
                        <span className="w-full border-t border-[#3B2418]/10" />
                        <span className="px-3 bg-white text-[10px] font-bold uppercase tracking-widest text-[#3B2418]/45">
                          Or
                        </span>
                        <span className="w-full border-t border-[#3B2418]/10" />
                      </div>
                      <button
                        type="button"
                        disabled={authLoading}
                        onClick={() => void handleGoogleSignIn()}
                        className="w-full inline-flex items-center justify-center gap-2.5 py-3 px-4 rounded-full bg-[#FBF8F4] hover:bg-[#F2E8DA] border border-[#3B2418]/15 text-xs font-extrabold uppercase tracking-wider text-[#3B2418] transition-colors cursor-pointer"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="#4285F4"
                            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                          />
                          <path
                            fill="#34A853"
                            d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.08.73-2.46 1.16-4.23 1.16-3.25 0-6.01-2.19-7-5.15H.99v3.14C3.03 21.2 7.21 24 12 24Z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M5 14c-.25-.73-.39-1.51-.39-2.32s.14-1.59.39-2.32V6.22H.99A11.96 11.96 0 0 0 0 11.68c0 1.93.46 3.76 1.29 5.38L5 14Z"
                          />
                          <path
                            fill="#EA4335"
                            d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.03 2.8.99 6.22l4.01 3.14c.99-2.96 3.75-5.15 7-5.15Z"
                          />
                        </svg>
                        <span>Continue with Google</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
