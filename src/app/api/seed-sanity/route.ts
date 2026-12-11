import { NextResponse } from "next/server";
import { createClient } from "@sanity/client";
import fs from "node:fs";
import path from "node:path";
import {
  CURATED_IDEAS,
  FEATURED_PRODUCTS,
  REEL_PREVIEWS,
} from "@/lib/catalog";

export async function POST() {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
  const token = process.env.SANITY_API_TOKEN;

  if (!projectId || !token) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Set NEXT_PUBLIC_SANITY_PROJECT_ID and SANITY_API_TOKEN (Editor role) in .env.local first.",
      },
      { status: 400 }
    );
  }

  const client = createClient({
    projectId,
    dataset,
    apiVersion: "2026-01-01",
    token,
    useCdn: false,
  });

  const assetCache = new Map<string, string>();

  async function uploadImage(relPath: string) {
    if (assetCache.has(relPath)) {
      return {
        _type: "image",
        asset: { _type: "reference", _ref: assetCache.get(relPath)! },
      };
    }
    const cleanRel = relPath.replace(/^\//, "");
    const fullPath = path.join(process.cwd(), "public", cleanRel);
    if (!fs.existsSync(fullPath)) return undefined;

    const asset = await client.assets.upload(
      "image",
      fs.createReadStream(fullPath),
      { filename: path.basename(fullPath) }
    );
    assetCache.set(relPath, asset._id);
    return {
      _type: "image",
      asset: { _type: "reference", _ref: asset._id },
    };
  }

  try {
    let createdCount = 0;

    for (const p of FEATURED_PRODUCTS) {
      const image = await uploadImage(p.image);
      await client.createOrReplace({
        _id: `product-${p.id}`,
        _type: "product",
        numericId: p.id,
        title: p.title,
        slug: { _type: "slug", current: p.slug },
        category: p.category,
        price: p.price,
        badge: p.badge,
        image,
        description: p.description,
        highlights: p.highlights,
      });
      createdCount++;
    }

    for (const idea of CURATED_IDEAS) {
      const image = await uploadImage(idea.image);
      await client.createOrReplace({
        _id: `idea-${idea.id}`,
        _type: "idea",
        numericId: idea.id,
        title: idea.title,
        slug: { _type: "slug", current: idea.slug },
        tag: idea.tag,
        meta: idea.meta,
        image,
        description: idea.description,
        steps: idea.steps,
        featuredProductSlug: idea.featuredProductSlug,
      });
      createdCount++;
    }

    for (const reel of REEL_PREVIEWS) {
      const image = await uploadImage(reel.image);
      await client.createOrReplace({
        _id: `reel-${reel.id}`,
        _type: "reel",
        numericId: reel.id,
        title: reel.title,
        slug: { _type: "slug", current: reel.slug },
        handle: reel.handle,
        tag: reel.tag,
        duration: reel.duration,
        views: reel.views,
        likes: reel.likes,
        comments: reel.comments,
        audio: reel.audio,
        image,
        videoUrl: reel.videoUrl,
        instagramUrl: reel.instagramUrl,
        description: reel.description,
        steps: reel.steps,
        featuredProductSlug: reel.featuredProductSlug,
      });
      createdCount++;
    }

    return NextResponse.json({
      ok: true,
      seeded: createdCount,
      products: FEATURED_PRODUCTS.length,
      ideas: CURATED_IDEAS.length,
      reels: REEL_PREVIEWS.length,
    });
  } catch (err) {
    console.error("Sanity seed error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to seed Sanity" },
      { status: 500 }
    );
  }
}
