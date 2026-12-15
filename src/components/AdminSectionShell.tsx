"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Lock, RefreshCw, ShieldCheck } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabase } from "@/lib/supabase";

export interface OrderItemRow {
  id: string;
  product_id: number;
  qty: number;
  unit_price: number;
  title?: string;
}

export interface OrderRow {
  id: string;
  order_code: string;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  shipping_address: string | null;
  city: string | null;
  pincode: string | null;
  destination: string;
  payment_method?: string;
  payment_status?: string;
  order_items?: OrderItemRow[];
  total_amount: number;
  status: string;
  created_at: string;
}

export interface InquiryRow {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  status: string;
  created_at: string;
}

export interface CreatorRow {
  id: string;
  name: string;
  email: string;
  instagram_handle: string | null;
  craft_specialty: string | null;
  portfolio_url: string | null;
  bio: string | null;
  status: string;
  created_at: string;
}

export interface SubscriberRow {
  id: string;
  email: string;
  created_at: string;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function checkIsAdminUser(): Promise<{
  isAdmin: boolean;
  email: string | null;
}> {
  if (!supabase) return { isAdmin: false, email: null };
  const { data: authData } = await supabase.auth.getUser();
  const email = authData.user?.email ?? null;
  if (!email) return { isAdmin: false, email: null };

  const { data: adminCheck } = await supabase
    .from("admin_users")
    .select("email")
    .ilike("email", email)
    .maybeSingle();

  return { isAdmin: Boolean(adminCheck), email };
}

const IMAGE_MIME_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const VIDEO_MIME_EXT: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
};

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_VIDEO_BYTES = 25 * 1024 * 1024; // 25 MB

export async function uploadCmsMedia(
  file: File,
  folder: "products" | "ideas" | "reels" | "videos"
): Promise<string | null> {
  if (!supabase) return null;

  const isVideo = folder === "videos";
  const allowedMap = isVideo ? VIDEO_MIME_EXT : IMAGE_MIME_EXT;
  const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  const ext = allowedMap[file.type];

  if (!ext || file.size <= 0 || file.size > maxBytes) {
    return null;
  }

  const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage
    .from("cms-media")
    .upload(filePath, file, { upsert: false, contentType: file.type });
  if (error) return null;
  const { data } = supabase.storage.from("cms-media").getPublicUrl(filePath);
  return data?.publicUrl ?? null;
}

export function generateStudioDescription(
  title: string,
  kind: "product" | "idea",
  categoryOrTag?: string,
  previousDescription?: string
): string {
  const cleanTitle = title.trim();
  if (!cleanTitle) return "";
  const lower = cleanTitle.toLowerCase();
  const cat =
    categoryOrTag?.trim() || (kind === "product" ? "Studio Craft" : "DIY Project");

  const pick = <T,>(arr: T[]): T =>
    arr[Math.floor(Math.random() * arr.length)];

  const buildCandidate = (): string => {
    if (kind === "product") {
      const intros = [
        `Hand-finished ${cleanTitle} crafted in small batches at our Kannur studio.`,
        `Meet the ${cleanTitle}—a tactile ${cat} essential made for slow, intentional creating.`,
        `Curated for makers who care about honest materials, the ${cleanTitle} brings studio-grade warmth to your desk.`,
        `Designed for everyday making and thoughtful gifting, the ${cleanTitle} anchors our ${cat} shelf.`,
        `Built with clean proportions and lasting finish, the ${cleanTitle} elevates any creative ritual.`,
      ];

      let middles = [
        `Thoughtfully balanced for daily studio sessions, weekend projects, and effortless display.`,
        `Tested by our resident artists for durability, texture, and reliable performance.`,
        `Pairs naturally with archival papers, warm teak accents, and matte studio pigments.`,
        `Finished with meticulous attention to detail so every piece feels personal right out of the box.`,
      ];

      if (lower.includes("frame") || lower.includes("teak") || lower.includes("mount")) {
        middles = [
          `Precision-mitered edges and archival backing keep your prints, polaroids, and keepsakes crisp for years.`,
          `Warm natural grain and gallery-clean proportions make framing effortless on walls or desks.`,
          `Built to showcase cherished photographs and botanical studies with timeless studio poise.`,
        ];
      } else if (
        lower.includes("gouache") ||
        lower.includes("paint") ||
        lower.includes("pigment") ||
        lower.includes("brush")
      ) {
        middles = [
          `Richly pigmented for velvety matte coverage, smooth blending, and crisp opaque highlights.`,
          `Formulated for clean layering without muddy mixes—ideal for illustrators and hobbyists alike.`,
          `Responsive bristles and balanced flow give you effortless control from light washes to bold strokes.`,
        ];
      } else if (
        lower.includes("journal") ||
        lower.includes("paper") ||
        lower.includes("sketch") ||
        lower.includes("notebook")
      ) {
        middles = [
          `Acid-free, textured sheets handle ink, gouache, and fountain pens without bleed-through.`,
          `Lays flat on the studio table so every spread invites unhurried sketching and daily notes.`,
          `Tactile binding and heavyweight cotton-blend pages made to preserve your favorite studies.`,
        ];
      } else if (
        lower.includes("kit") ||
        lower.includes("hamper") ||
        lower.includes("gift")
      ) {
        middles = [
          `Everything you need arrives neatly packed with studio-tested tools and clear, beginner-friendly steps.`,
          `Ready to gift or unbox on a quiet afternoon—no extra supply runs required.`,
          `Combines our favorite tactile essentials into one cohesive, keepsake-worthy bundle.`,
        ];
      }

      const closings = [
        `A signature MakersArk ${cat} piece.`,
        `Ready to ship across India from MakersArk.`,
        `Made for collectors, illustrators, and weekend makers.`,
        `Crafted to turn everyday moments into keepsakes.`,
      ];

      return `${pick(intros)} ${pick(middles)} ${pick(closings)}`;
    }

    // kind === "idea"
    const ideaIntros = [
      `Bring ${cleanTitle} to life with this relaxed, studio-tested ${cat} walkthrough.`,
      `A hands-on ${cat} project guide to crafting ${cleanTitle} right at your own table.`,
      `Turn simple, honest materials into ${cleanTitle} with our step-by-step ${cat} blueprint.`,
      `Designed for a mindful afternoon session, ${cleanTitle} blends tactile craft with personal storytelling.`,
    ];

    let ideaMiddles = [
      `Follow clear, beginner-friendly stages from layout prep to the final finishing touch.`,
      `Includes practical studio tips for clean layering, balanced composition, and lasting results.`,
      `Customize colors, textures, and notes so the finished piece feels unmistakably yours.`,
    ];

    if (lower.includes("hamper") || lower.includes("gift")) {
      ideaMiddles = [
        `Learn how to layer keepsakes, ribbon accents, and handwritten cards for an unforgettable unboxing.`,
        `Balance textures, warm tones, and thoughtful studio goodies for a deeply personal gift.`,
      ];
    } else if (
      lower.includes("polaroid") ||
      lower.includes("frame") ||
      lower.includes("wall")
    ) {
      ideaMiddles = [
        `Discover clean spacing tricks, archival mounting tips, and warm accents for a gallery-worthy display.`,
        `Arrange memories effortlessly using balanced grids, kraft tags, and solid studio mounts.`,
      ];
    }

    const ideaClosings = [
      `Shop the exact supplies below and start making today.`,
      `Everything you need is linked right alongside the guide.`,
      `Perfect for gifting, decorating, or learning a new studio skill.`,
    ];

    return `${pick(ideaIntros)} ${pick(ideaMiddles)} ${pick(ideaClosings)}`;
  };

  let candidate = buildCandidate();
  for (let i = 0; i < 5 && candidate === previousDescription; i++) {
    candidate = buildCandidate();
  }
  return candidate;
}

export function AdminSectionShell({
  eyebrow = "MakersArk Admin Portal",
  title,
  subtitle,
  onRefresh,
  actions,
  children,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  onRefresh?: () => void;
  actions?: React.ReactNode;
  children: (ctx: { userEmail: string | null }) => React.ReactNode;
}) {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const verify = async () => {
      setLoading(true);
      const res = await checkIsAdminUser();
      if (!active) return;
      setIsAdmin(res.isAdmin);
      setUserEmail(res.email);
      setLoading(false);
    };
    void verify();
    window.addEventListener("gcollection_auth_change", verify);
    return () => {
      active = false;
      window.removeEventListener("gcollection_auth_change", verify);
    };
  }, []);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#FBF8F4] text-[#3B2418] flex flex-col selection:bg-[#8EC5FF] selection:text-[#3B2418]">
      <Navbar />

      <main id="main-content" className="flex-1 w-full pt-24 sm:pt-28 pb-24 px-4 sm:px-6 md:px-10">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="relative overflow-hidden rounded-[28px] sm:rounded-[34px] bg-[#3B2418] text-white p-6 sm:p-9 shadow-[0_24px_60px_-20px_rgba(59,36,24,0.45)]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div>
                <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-[#8EC5FF] mb-2">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{eyebrow}</span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-black uppercase tracking-tight">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-sm text-white/75 mt-1.5 max-w-xl">
                    {subtitle}
                  </p>
                )}
                {userEmail && (
                  <p className="text-xs text-white/55 mt-1.5">
                    Signed in as <span className="text-white">{userEmail}</span>
                  </p>
                )}
              </div>

              {isAdmin && (
                <div className="flex flex-wrap items-center gap-2.5">
                  {actions}
                  {onRefresh && (
                    <button
                      type="button"
                      onClick={onRefresh}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold uppercase tracking-wider transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Refresh</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {loading ? (
            <div className="rounded-[24px] bg-white border border-[#3B2418]/10 p-12 text-center text-sm text-[#6E5649]">
              Verifying admin access...
            </div>
          ) : !isAdmin ? (
            <div className="rounded-[28px] bg-white border border-[#3B2418]/10 p-10 sm:p-14 text-center max-w-lg mx-auto space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#3B2418]/5 text-[#3B2418] flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-black uppercase tracking-tight">
                Admin Access Required
              </h2>
              <p className="text-sm text-[#6E5649]">
                {userEmail
                  ? `Signed in as ${userEmail}, which is not in the MakersArk admin allowlist.`
                  : "Please sign in with an authorized MakersArk admin account."}
              </p>
              <Link
                href="/account"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#3B2418] text-white text-xs font-bold uppercase tracking-wider"
              >
                Go to Account Sign In
              </Link>
            </div>
          ) : (
            children({ userEmail })
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
