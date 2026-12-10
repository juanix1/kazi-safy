"use client";

import React, { useEffect, useState } from "react";
import { Dispute, DisputeStatus } from "@/types";
import { apiClient } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { formatKES } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";

const SEED_DISPUTES: Dispute[] = [
  {
    id: "disp-201",
    job_id: "job-105",
    job_title: "Custom Oak Dining Table & 6 Chairs",
    opened_by_id: "demo-client-01",
    opened_by_name: "Wanjiku Kamau",
    reason: "WORKMANSHIP_QUALITY",
    evidence_notes: "Tabletop finish has uneven gloss patches and two chair legs wobble slightly.",
    status: "OPEN",
    escrow_amount: 34000,
    created_at: new Date().toISOString(),
  },
];

export default function AdminDisputesPage() {
  const { token, isDemoMode } = useAuth();
  const [disputes, setDisputes] = useState<Dispute[]>(SEED_DISPUTES);
  const [resolutionNotes, setResolutionNotes] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isDemoMode) return;
    apiClient
      .get<Dispute[]>("/api/admin/disputes", token)
      .then((list) => {
        if (Array.isArray(list)) setDisputes(list);
      })
      .catch(() => {});
  }, [isDemoMode, token]);

  async function handleResolve(disputeId: string, decision: DisputeStatus) {
    const notes = resolutionNotes[disputeId] || "Resolved by Kazi Safi escrow arbitration.";
    if (!isDemoMode) {
      await apiClient.post(
        `/api/admin/disputes/${disputeId}/resolve`,
        { status: decision, resolution_notes: notes },
        token
      );
    }

    setDisputes((prev) =>
      prev.map((d) =>
        d.id === disputeId ? { ...d, status: decision, resolution_notes: notes } : d
      )
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-stone-900">Dispute & Escrow Console</h1>
        <p className="text-sm text-stone-500 mt-1">
          Review frozen escrow cases, evidence notes, and issue fair settlements.
        </p>
      </div>

      <div className="space-y-4">
        {disputes.map((item) => (
          <div
            key={item.id}
            className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <StatusBadge status={item.status} />
                  <span className="text-xs font-semibold text-stone-500">{item.reason}</span>
                </div>
                <h2 className="text-lg font-bold text-stone-900">{item.job_title}</h2>
                <p className="text-xs text-stone-500">Opened by {item.opened_by_name}</p>
              </div>

              <div className="text-right">
                <span className="text-xs text-stone-500 block">Locked Escrow</span>
                <span className="text-lg font-extrabold text-stone-950">
                  {formatKES(item.escrow_amount)}
                </span>
              </div>
            </div>

            <p className="text-sm text-stone-700 bg-stone-50 p-3.5 rounded-xl border border-stone-100">
              {item.evidence_notes}
            </p>

            {item.resolution_notes && (
              <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 p-3 rounded-xl">
                Resolution: {item.resolution_notes}
              </p>
            )}

            <div className="space-y-3 pt-2 border-t border-stone-100">
              <input
                type="text"
                value={resolutionNotes[item.id] || ""}
                onChange={(e) =>
                  setResolutionNotes((prev) => ({ ...prev, [item.id]: e.target.value }))
                }
                placeholder="Add arbitration note (e.g. Fundi to re-sand tabletop before payout)..."
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm"
              />

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleResolve(item.id, "RESOLVED_CLIENT")}
                  className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold"
                >
                  Refund Client
                </button>
                <button
                  onClick={() => handleResolve(item.id, "SPLIT")}
                  className="px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold"
                >
                  Split Escrow
                </button>
                <button
                  onClick={() => handleResolve(item.id, "RESOLVED_CARPENTER")}
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
                >
                  Release to Fundi
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}