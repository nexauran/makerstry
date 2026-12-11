"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { checkIsAdminUser } from "@/components/AdminSectionShell";

export default function AuthCallbackPage() {
  const router = useRouter();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const finalizeAuth = async () => {
      if (!supabase) {
        if (active) setErrorMsg("Supabase client is not configured.");
        return;
      }

      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");
      const errorDesc =
        params.get("error_description") || params.get("error");
      const nextParam = params.get("next") || "/account";
      const safeNext = nextParam.startsWith("/") ? nextParam : "/account";

      if (errorDesc) {
        if (active) setErrorMsg(errorDesc);
        return;
      }

      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error && !error.message.toLowerCase().includes("already")) {
          // Check if detectSessionInUrl already exchanged the code automatically
          const { data: sessionCheck } = await supabase.auth.getSession();
          if (!sessionCheck.session) {
            if (active) setErrorMsg(error.message);
            return;
          }
        }
      }

      const { data: sessionData } = await supabase.auth.getSession();
      const user = sessionData.session?.user;

      if (!user) {
        if (active) {
          setErrorMsg("Could not complete Google sign-in. Please try again.");
        }
        return;
      }

      const fullName =
        (user.user_metadata?.full_name as string | undefined) ||
        (user.user_metadata?.name as string | undefined) ||
        user.email?.split("@")[0] ||
        "Maker";

      localStorage.setItem(
        "gcollection_user",
        JSON.stringify({ name: fullName, email: user.email ?? "" })
      );

      const { data: existingProfile } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", user.id)
        .maybeSingle();

      await supabase.from("profiles").upsert({
        id: user.id,
        full_name: fullName,
        email: user.email ?? "",
      });

      if (!existingProfile && user.email) {
        const token = sessionData.session?.access_token;
        fetch("/api/email", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            type: "welcome",
            name: fullName,
            email: user.email,
          }),
        }).catch(() => {});
      }

      window.dispatchEvent(new Event("gcollection_auth_change"));

      const adminRes = await checkIsAdminUser();
      if (!active) return;

      if (adminRes.isAdmin) {
        router.replace("/admin");
      } else {
        router.replace(safeNext);
      }
    };

    void finalizeAuth();

    return () => {
      active = false;
    };
  }, [router]);

  return (
    <div className="min-h-screen w-full bg-[#FBF8F4] text-[#3B2418] flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-[28px] bg-white border border-[#3B2418]/10 p-8 text-center space-y-4 shadow-[0_22px_50px_-15px_rgba(59,36,24,0.12)]">
        {errorMsg ? (
          <>
            <h1 className="text-xl font-black uppercase tracking-tight">
              Sign-In Failed
            </h1>
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
              {errorMsg}
            </p>
            <Link
              href="/account"
              className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#3B2418] text-white text-xs font-extrabold uppercase tracking-wider"
            >
              Back to Sign In
            </Link>
          </>
        ) : (
          <>
            <div className="w-10 h-10 rounded-full border-2 border-[#3B2418]/20 border-t-[#3B2418] animate-spin mx-auto" />
            <h1 className="text-lg font-black uppercase tracking-tight">
              Completing Sign-In...
            </h1>
            <p className="text-xs text-[#6E5649]">
              Syncing your MakersArk studio account.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
