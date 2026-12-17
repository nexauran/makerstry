import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { hasUserPurchasedProduct } from "@/lib/reviews-auth";

const ReviewInputSchema = z.object({
  productId: z.number().int().positive(),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional(),
  comment: z.string().trim().min(5).max(1200),
  photoUrls: z.array(z.string().url().max(500)).max(3).optional(),
});

function getAnonSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

function getServiceSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawId = Number(searchParams.get("productId"));
  if (!Number.isInteger(rawId) || rawId <= 0) {
    return NextResponse.json(
      { ok: false, error: "Valid productId is required." },
      { status: 400 }
    );
  }

  const db = getServiceSupabase() ?? getAnonSupabase();
  if (!db) {
    return NextResponse.json({
      ok: true,
      reviews: [],
      averageRating: 0,
      totalCount: 0,
      canReview: false,
    });
  }

  // Optional auth check so the UI knows if the signed-in user purchased this item
  let canReview = false;
  const authHeader = req.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : "";
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (token && url && key) {
    const userClient = createClient(url, key, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: userData } = await userClient.auth.getUser(token);
    if (userData.user) {
      canReview = await hasUserPurchasedProduct(db, userData.user.id, rawId);
    }
  }

  const { data, error } = await db
    .from("product_reviews")
    .select(
      "id, product_id, reviewer_name, rating, title, comment, photo_urls, verified_purchase, created_at"
    )
    .eq("product_id", rawId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    // Gracefully handle missing table before migration is run
    return NextResponse.json({
      ok: true,
      reviews: [],
      averageRating: 0,
      totalCount: 0,
      canReview,
    });
  }

  const reviews = data ?? [];
  const totalCount = reviews.length;
  const averageRating =
    totalCount > 0
      ? Number(
          (
            reviews.reduce((sum, r) => sum + Number(r.rating), 0) / totalCount
          ).toFixed(1)
        )
      : 0;

  return NextResponse.json({
    ok: true,
    reviews,
    averageRating,
    totalCount,
    canReview,
  });
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`reviews:ip:${ip}`, 10, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many review submissions. Please wait." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  const authHeader = req.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : "";

  if (!token || !url || !key) {
    return NextResponse.json(
      { ok: false, error: "Please sign in to submit a review." },
      { status: 401 }
    );
  }

  const userClient = createClient(url, key, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: userData } = await userClient.auth.getUser(token);
  const user = userData.user;
  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Please sign in to submit a review." },
      { status: 401 }
    );
  }

  const parsed = ReviewInputSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Please enter a rating (1-5) and review comment (min 5 chars)." },
      { status: 400 }
    );
  }

  const { productId, rating, title, comment, photoUrls } = parsed.data;
  const supabaseOrigin = new URL(url).origin;
  const safePhotos = (photoUrls ?? []).filter((u) =>
    u.startsWith(`${supabaseOrigin}/storage/v1/object/public/cms-media/`)
  );

  const db = getServiceSupabase() ?? userClient;

  // Authoritative server-side check: only verified buyers may review this product
  const verifiedPurchase = await hasUserPurchasedProduct(db, user.id, productId);
  if (!verifiedPurchase) {
    return NextResponse.json(
      {
        ok: false,
        error: "Only verified buyers who purchased this product can leave a review.",
      },
      { status: 403 }
    );
  }

  const rawName =
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    user.email?.split("@")[0] ||
    "Maker";
  const reviewerName = rawName.trim().slice(0, 60) || "Maker";

  const { data: saved, error } = await db
    .from("product_reviews")
    .upsert(
      {
        product_id: productId,
        user_id: user.id,
        reviewer_name: reviewerName,
        rating,
        title: title?.trim() || null,
        comment: comment.trim(),
        photo_urls: safePhotos,
        verified_purchase: verifiedPurchase,
      },
      { onConflict: "product_id,user_id" }
    )
    .select(
      "id, product_id, reviewer_name, rating, title, comment, photo_urls, verified_purchase, created_at"
    )
    .single();

  if (error) {
    console.error("Save product review error:", error.message);
    return NextResponse.json(
      { ok: false, error: "Could not save review right now." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, review: saved });
}
