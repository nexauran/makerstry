"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AdminSectionShell,
  type SubscriberRow,
} from "@/components/AdminSectionShell";
import { supabase } from "@/lib/supabase";

export default function AdminNewsletterPage() {
  const [subscribers, setSubscribers] = useState<SubscriberRow[]>([]);

  const loadSubscribers = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase
      .from("newsletter_subscribers")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setSubscribers(data as SubscriberRow[]);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadSubscribers());
  }, [loadSubscribers]);

  return (
    <AdminSectionShell
      title="Newsletter Subscribers."
      subtitle="All makers subscribed to MakersArk Studio drops, tutorials, and seasonal kits."
      onRefresh={() => void loadSubscribers()}
    >
      {() => (
        <div className="rounded-[24px] bg-white border border-[#3B2418]/10 divide-y divide-[#3B2418]/10">
          {subscribers.length === 0 ? (
            <p className="p-8 text-center text-sm text-[#6E5649]">
              No subscribers yet.
            </p>
          ) : (
            subscribers.map((sub) => (
              <div
                key={sub.id}
                className="px-6 py-4 flex items-center justify-between text-sm"
              >
                <span className="font-semibold text-[#3B2418]">{sub.email}</span>
                <span className="text-xs text-[#8E7364]">
                  {new Date(sub.created_at).toLocaleDateString()}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </AdminSectionShell>
  );
}
