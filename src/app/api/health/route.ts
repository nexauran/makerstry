import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  const startedAt = Date.now();
  let dbStatus: "ok" | "degraded" | "unconfigured" = "unconfigured";

  if (supabase) {
    try {
      const { error } = await supabase
        .from("cms_products")
        .select("id", { count: "exact", head: true });
      dbStatus = error ? "degraded" : "ok";
    } catch {
      dbStatus = "degraded";
    }
  }

  const healthy = dbStatus === "ok";
  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      timestamp: new Date().toISOString(),
      latencyMs: Date.now() - startedAt,
      checks: {
        supabase: dbStatus,
        resend: Boolean(process.env.RESEND_API_KEY) ? "configured" : "missing",
      },
    },
    {
      status: healthy ? 200 : 503,
      headers: { "Cache-Control": "no-store, max-age=0" },
    }
  );
}
