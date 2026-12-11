import { createClient } from "@sanity/client";
import fs from "node:fs";
import path from "node:path";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const token = process.env.SANITY_API_TOKEN;

if (!projectId || !token) {
  console.error(
    "Missing NEXT_PUBLIC_SANITY_PROJECT_ID or SANITY_API_TOKEN in environment."
  );
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: "2026-01-01",
  token,
  useCdn: false,
});

// Simple helper to upload local public/ images to Sanity Assets
async function uploadLocalImage(relPath) {
  const fullPath = path.join(process.cwd(), "public", relPath.replace(/^\//, ""));
  if (!fs.existsSync(fullPath)) return undefined;
  const asset = await client.assets.upload("image", fs.createReadStream(fullPath), {
    filename: path.basename(fullPath),
  });
  return {
    _type: "image",
    asset: { _type: "reference", _ref: asset._id },
  };
}

async function main() {
  console.log("Seeding MakersArk catalog into Sanity...");
  const catalogPath = path.join(process.cwd(), "src/lib/catalog.ts");
  console.log(`Read ${catalogPath} — use Sanity Studio at /studio or expand this script with your docs.`);
  // Example document creation using uploadLocalImage("/hero/hero-bg-1.jpg")
  const sampleAsset = await uploadLocalImage("/hero/hero-bg-1.jpg");
  if (sampleAsset) {
    console.log("Verified Sanity asset upload:", sampleAsset.asset._ref);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
