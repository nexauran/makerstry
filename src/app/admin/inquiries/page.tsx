"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AdminSectionShell,
  type InquiryRow,
} from "@/components/AdminSectionShell";
import { supabase } from "@/lib/supabase";

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<InquiryRow[]>([]);

  const loadInquiries = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase
      .from("contact_inquiries")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setInquiries(data as InquiryRow[]);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadInquiries());
  }, [loadInquiries]);

  return (
    <AdminSectionShell
      title="Contact Inquiries."
      subtitle="Customer messages and studio support requests sent through the Contact page."
      onRefresh={() => void loadInquiries()}
    >
      {() => (
        <div className="space-y-3">
          {inquiries.length === 0 ? (
            <div className="rounded-[24px] bg-white border border-[#3B2418]/10 p-10 text-center text-sm text-[#6E5649]">
              No inquiries yet.
            </div>
          ) : (
            inquiries.map((inq) => (
              <div
                key={inq.id}
                className="rounded-[24px] bg-white border border-[#3B2418]/10 p-5 sm:p-6 space-y-2"
              >
                <div className="flex flex-wrap justify-between gap-2">
                  <p className="text-sm font-black text-[#3B2418]">
                    {inq.name} — {inq.email}
                  </p>
                  <span className="text-xs text-[#8E7364]">
                    {new Date(inq.created_at).toLocaleString()}
                  </span>
                </div>
                {inq.subject && (
                  <p className="text-xs font-bold uppercase tracking-wider text-[#2C5F8D]">
                    {inq.subject}
                  </p>
                )}
                <p className="text-sm text-[#6E5649]">{inq.message}</p>
              </div>
            ))
          )}
        </div>
      )}
    </AdminSectionShell>
  );
}
