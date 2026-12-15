import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

const ALLOWED_IMAGE_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rate = checkRateLimit(`reviews-upload:ip:${ip}`, 15, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many uploads. Please wait." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  const authHeader = req.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : "";

  if (!token || !url || !publishableKey || !serviceKey) {
    return NextResponse.json(
      { ok: false, error: "Please sign in to upload craft photos." },
      { status: 401 }
    );
  }

  const userClient = createClient(url, publishableKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: userData } = await userClient.auth.getUser(token);
  const user = userData.user;
  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Please sign in to upload craft photos." },
      { status: 401 }
    );
  }

  const formData = await req.formData().catch(() => null);
  const file = formData?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { ok: false, error: "Image file is required." },
      { status: 400 }
    );
  }

  const ext = ALLOWED_IMAGE_MIME[file.type];
  if (!ext) {
    return NextResponse.json(
      { ok: false, error: "Only JPG, PNG, and WEBP craft photos are allowed." },
      { status: 400 }
    );
  }

  if (file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
    return NextResponse.json(
      { ok: false, error: "Image must be under 5 MB." },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const objectPath = `reviews/${user.id}/${crypto.randomUUID()}.${ext}`;

  const adminDb = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { error: uploadError } = await adminDb.storage
    .from("cms-media")
    .upload(objectPath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    console.error("Review photo upload error:", uploadError.message);
    return NextResponse.json(
      { ok: false, error: "Failed to upload photo." },
      { status: 500 }
    );
  }

  const { data } = adminDb.storage.from("cms-media").getPublicUrl(objectPath);
  return NextResponse.json({ ok: true, url: data.publicUrl });
}
