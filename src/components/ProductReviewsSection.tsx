"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  CheckCircle2,
  Loader2,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface ProductReview {
  id: string;
  product_id: number;
  reviewer_name: string;
  rating: number;
  title: string | null;
  comment: string;
  photo_urls: string[];
  verified_purchase: boolean;
  created_at: string;
}

export default function ProductReviewsSection({
  productId,
  productTitle,
}: {
  productId: number;
  productTitle: string;
}) {
  const router = useRouter();
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const [isSignedIn, setIsSignedIn] = useState(false);
  const [canReview, setCanReview] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const loadReviews = useCallback(async () => {
    try {
      let headers: HeadersInit | undefined;
      if (supabase) {
        const { data: sessionData } = await supabase.auth.getSession();
        const token = sessionData.session?.access_token;
        if (token) {
          headers = { Authorization: `Bearer ${token}` };
        }
      }
      const res = await fetch(`/api/reviews?productId=${productId}`, {
        cache: "no-store",
        headers,
      });
      const data = (await res.json()) as {
        ok?: boolean;
        reviews?: ProductReview[];
        averageRating?: number;
        totalCount?: number;
        canReview?: boolean;
      };
      if (data.ok) {
        setReviews(data.reviews ?? []);
        setAverageRating(data.averageRating ?? 0);
        setTotalCount(data.totalCount ?? 0);
        setCanReview(Boolean(data.canReview));
      }
    } catch {
      // Keep graceful empty state
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    void Promise.resolve().then(() => loadReviews());
  }, [loadReviews]);

  useEffect(() => {
    let active = true;
    const syncAuth = async () => {
      if (!supabase) return;
      const { data } = await supabase.auth.getUser();
      if (active) {
        setIsSignedIn(Boolean(data.user));
        void loadReviews();
      }
    };
    void syncAuth();
    window.addEventListener("gcollection_auth_change", syncAuth);
    return () => {
      active = false;
      window.removeEventListener("gcollection_auth_change", syncAuth);
    };
  }, [loadReviews]);

  const allCraftPhotos = useMemo(
    () =>
      reviews.flatMap((r) =>
        (r.photo_urls ?? []).map((url) => ({
          url,
          reviewer: r.reviewer_name,
          verified: r.verified_purchase,
        }))
      ),
    [reviews]
  );

  const handleOpenForm = () => {
    if (!isSignedIn) {
      router.push(`/my-order`);
      return;
    }
    setShowForm((prev) => !prev);
    setFeedback(null);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !supabase) return;
    if (photoUrls.length >= 3) {
      setFeedback({ type: "error", text: "You can attach up to 3 craft photos." });
      return;
    }

    setUploadingPhoto(true);
    setFeedback(null);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) {
        setFeedback({ type: "error", text: "Please sign in to upload photos." });
        return;
      }

      const form = new FormData();
      form.append("file", file);
      form.append("productId", String(productId));
      const res = await fetch("/api/reviews/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      });
      const data = (await res.json()) as {
        ok?: boolean;
        url?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.url) {
        setFeedback({
          type: "error",
          text: data.error || "Failed to upload photo.",
        });
        return;
      }
      setPhotoUrls((prev) => [...prev, data.url!]);
    } catch {
      setFeedback({ type: "error", text: "Network error uploading photo." });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    if (comment.trim().length < 5) {
      setFeedback({
        type: "error",
        text: "Please write at least 5 characters about your experience.",
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      if (!token) {
        setFeedback({ type: "error", text: "Please sign in to submit." });
        return;
      }

      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId,
          rating,
          title: title.trim() || undefined,
          comment: comment.trim(),
          photoUrls,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Could not submit review.",
        });
        return;
      }

      setFeedback({
        type: "success",
        text: "Thank you! Your review & craft photos are now live.",
      });
      setTitle("");
      setComment("");
      setPhotoUrls([]);
      setRating(5);
      setShowForm(false);
      await loadReviews();
    } catch {
      setFeedback({ type: "error", text: "Network error submitting review." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby="verified-reviews-heading"
      className="mt-16 pt-12 border-t border-[#3B2418]/10"
    >
      {/* Header & Summary */}
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-[10px] font-bold tracking-[0.24em] uppercase text-[#2B7EA8] mb-1">
            Community &amp; Craftsmanship
          </p>
          <h2
            id="verified-reviews-heading"
            className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#3B2418]"
          >
            Verified Maker Reviews.
          </h2>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#6E5649]">
            <div className="inline-flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-4 h-4 ${
                    star <= Math.round(averageRating || 5)
                      ? "fill-[#F59E0B] text-[#F59E0B]"
                      : "text-[#3B2418]/20"
                  }`}
                />
              ))}
            </div>
            <span className="font-black text-[#3B2418]">
              {totalCount > 0 ? `${averageRating} / 5` : "New Arrival"}
            </span>
            <span>
              ({totalCount} {totalCount === 1 ? "review" : "reviews"})
            </span>
          </div>
        </div>

        {isSignedIn && !canReview ? (
          <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F2E8DA] border border-[#3B2418]/15 text-[#3B2418] text-[11px] font-extrabold uppercase tracking-wider">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#2B7EA8]" />
            <span>Verified Buyers Only</span>
          </span>
        ) : (
          <button
            type="button"
            onClick={handleOpenForm}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>
              {showForm
                ? "Close Form"
                : isSignedIn
                  ? "Write a Review"
                  : "Sign In to Review"}
            </span>
          </button>
        )}
      </div>

      {feedback && (
        <div
          className={`mb-6 rounded-2xl px-4 py-3 text-xs font-bold border ${
            feedback.type === "error"
              ? "bg-red-50 border-red-200 text-red-700"
              : "bg-emerald-50 border-emerald-200 text-emerald-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Review Submission Form */}
      {showForm && (
        <form
          onSubmit={handleSubmitReview}
          className="mb-10 rounded-[26px] bg-white border border-[#3B2418]/15 p-6 sm:p-8 shadow-sm space-y-5"
        >
          <div>
            <p className="text-[11px] font-black uppercase tracking-wider text-[#3B2418] mb-2">
              Rate {productTitle}
            </p>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = star <= (hoverRating ?? rating);
                return (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Rate ${star} stars`}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(null)}
                    onClick={() => setRating(star)}
                    className="p-1 cursor-pointer"
                  >
                    <Star
                      className={`w-6 h-6 transition-colors ${
                        active
                          ? "fill-[#F59E0B] text-[#F59E0B]"
                          : "text-[#3B2418]/20"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6E5649] mb-1.5">
                Headline (Optional)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
                placeholder="e.g. Loved the glaze & finish!"
                className="w-full rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 px-3.5 py-2.5 text-xs text-[#3B2418] focus:outline-none focus:border-[#2B7EA8]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6E5649] mb-1.5">
                Craft Photos (Up to 3, JPG/PNG/WEBP)
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FBF8F4] hover:bg-[#F2E8DA] border border-[#3B2418]/15 text-[11px] font-bold text-[#3B2418] cursor-pointer">
                  {uploadingPhoto ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Camera className="w-3.5 h-3.5 text-[#2B7EA8]" />
                  )}
                  <span>{uploadingPhoto ? "Uploading..." : "Add Craft Photo"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={uploadingPhoto || photoUrls.length >= 3}
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>

                {photoUrls.map((url, idx) => (
                  <div
                    key={url}
                    className="relative w-10 h-10 rounded-lg overflow-hidden border border-[#3B2418]/15"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`Uploaded craft ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      aria-label="Remove photo"
                      onClick={() =>
                        setPhotoUrls((prev) => prev.filter((u) => u !== url))
                      }
                      className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 flex items-center justify-center text-white transition-opacity cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#6E5649] mb-1.5">
              Your Review
            </label>
            <textarea
              rows={3}
              required
              minLength={5}
              maxLength={1200}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share how you styled or crafted with this piece..."
              className="w-full rounded-xl bg-[#FBF8F4] border border-[#3B2418]/15 px-3.5 py-2.5 text-xs text-[#3B2418] focus:outline-none focus:border-[#2B7EA8]"
            />
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="submit"
              disabled={submitting || uploadingPhoto}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#3B2418] hover:bg-[#8EC5FF] text-white hover:text-[#3B2418] disabled:opacity-50 text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
            >
              {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{submitting ? "Publishing..." : "Publish Review"}</span>
            </button>
          </div>
        </form>
      )}

      {/* Craft Photo Strip */}
      {allCraftPhotos.length > 0 && (
        <div className="mb-8">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#6E5649] mb-3">
            Customer Craft Photos ({allCraftPhotos.length})
          </p>
          <div className="flex items-center gap-3 overflow-x-auto pb-2">
            {allCraftPhotos.map((photo, idx) => (
              <button
                key={`${photo.url}-${idx}`}
                type="button"
                onClick={() => setLightboxUrl(photo.url)}
                className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border border-[#3B2418]/10 shrink-0 hover:scale-[1.03] transition-transform cursor-pointer"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.url}
                  alt={`Craft photo by ${photo.reviewer}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Reviews List */}
      {loading ? (
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="h-36 rounded-[22px] bg-white border border-[#3B2418]/10 animate-pulse" />
          <div className="h-36 rounded-[22px] bg-white border border-[#3B2418]/10 animate-pulse" />
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-[24px] bg-white border border-[#3B2418]/10 p-8 sm:p-10 text-center">
          <p className="text-sm font-bold text-[#3B2418]">
            No reviews yet — be the first maker to share your craft!
          </p>
          <p className="text-xs text-[#6E5649] mt-1">
            Verified buyers automatically receive a{" "}
            <span className="font-bold text-emerald-700">Verified Buyer</span>{" "}
            badge on their review.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="rounded-[22px] bg-white border border-[#3B2418]/10 p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-3.5 h-3.5 ${
                          star <= review.rating
                            ? "fill-[#F59E0B] text-[#F59E0B]"
                            : "text-[#3B2418]/20"
                        }`}
                      />
                    ))}
                  </div>
                  {review.verified_purchase && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-extrabold uppercase tracking-wider">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Verified Buyer</span>
                    </span>
                  )}
                </div>

                {review.title && (
                  <h3 className="text-sm font-black text-[#3B2418] mb-1">
                    {review.title}
                  </h3>
                )}
                <p className="text-xs text-[#3B2418]/80 leading-relaxed">
                  {review.comment}
                </p>

                {review.photo_urls && review.photo_urls.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {review.photo_urls.map((url, idx) => (
                      <button
                        key={url}
                        type="button"
                        onClick={() => setLightboxUrl(url)}
                        className="w-16 h-16 rounded-xl overflow-hidden border border-[#3B2418]/10 hover:opacity-90 cursor-pointer"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt={`Craft photo ${idx + 1} by ${review.reviewer_name}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#3B2418]/10 flex items-center justify-between text-[11px] text-[#6E5649]">
                <span className="font-bold text-[#3B2418]">
                  {review.reviewer_name}
                </span>
                <span>
                  {new Date(review.created_at).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxUrl && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-2xl w-full rounded-3xl overflow-hidden bg-white p-2 shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close photo preview"
              onClick={() => setLightboxUrl(null)}
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-black cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxUrl}
              alt="Customer craft preview"
              className="w-full max-h-[80vh] object-contain rounded-2xl"
            />
          </div>
        </div>
      )}
    </section>
  );
}
