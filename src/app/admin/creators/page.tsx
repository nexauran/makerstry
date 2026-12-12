"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import {
  AdminSectionShell,
  type CreatorRow,
} from "@/components/AdminSectionShell";
import { supabase } from "@/lib/supabase";

export default function AdminCreatorsPage() {
  const [creators, setCreators] = useState<CreatorRow[]>([]);

  const loadCreators = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase
      .from("creator_applications")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setCreators(data as CreatorRow[]);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadCreators());
  }, [loadCreators]);

  const updateCreatorStatus = async (id: string, status: string) => {
    if (!supabase) return;
    await supabase
      .from("creator_applications")
      .update({ status })
      .eq("id", id);
    setCreators((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status } : c))
    );
  };

  return (
    <AdminSectionShell
      title="Creator Applications."
      subtitle="Review maker portfolios and approve or reject Become a Creator applications."
      onRefresh={() => void loadCreators()}
    >
      {() => (
        <div className="space-y-3">
          {creators.length === 0 ? (
            <div className="rounded-[24px] bg-white border border-[#3B2418]/10 p-10 text-center text-sm text-[#6E5649]">
              No creator applications yet.
            </div>
          ) : (
            creators.map((c) => (
              <div
                key={c.id}
                className="rounded-[24px] bg-white border border-[#3B2418]/10 p-5 sm:p-6 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-black text-[#3B2418]">
                      {c.name} ({c.email})
                    </p>
                    <p className="text-xs text-[#6E5649]">
                      {c.craft_specialty || "Craft Maker"}
                      {c.instagram_handle ? ` · ${c.instagram_handle}` : ""}
                    </p>
                  </div>
                  <select
                    value={c.status}
                    onChange={(e) =>
                      void updateCreatorStatus(c.id, e.target.value)
                    }
                    className="rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider bg-[#FBF8F4] border border-[#3B2418]/15 text-[#3B2418]"
                  >
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
                {c.bio && <p className="text-sm text-[#6E5649]">{c.bio}</p>}
                {c.portfolio_url && (
                  <a
                    href={c.portfolio_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#2C5F8D] hover:underline"
                  >
                    View Portfolio <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </AdminSectionShell>
  );
}
