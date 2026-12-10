"use client";

import React, { useState } from "react";
import { JobStatus } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { apiClient } from "@/lib/api";

interface DisputeWorkflowPanelProps {
  jobId: string;
  status: JobStatus;
  onDisputeUpdated: () => Promise<void> | void;
}

export default function DisputeWorkflowPanel({
  jobId,
  status,
  onDisputeUpdated,
}: DisputeWorkflowPanelProps) {
  const { token, isDemoMode } = useAuth();
  const [reason, setReason] = useState("WORKMANSHIP_QUALITY");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(status === "DISPUTED");

  async function handleRaiseDispute(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (!isDemoMode) {
        await apiClient.post(
          `/api/jobs/${jobId}/disputes`,
          { reason, evidence_notes: notes },
          token
        );
      }
      setSubmitted(true);
      await onDisputeUpdated();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4 shadow-sm">
      <div>
        <h2 className="text-lg font-bold text-stone-900">Escrow Dispute Resolution</h2>
        <p className="text-xs text-stone-500 mt-1">
          If dimensions, timber grade, or timelines are not met, freeze escrow funds for Kazi Safi mediation.
        </p>
      </div>

      {submitted || status === "DISPUTED" ? (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 space-y-2">
          <div className="text-sm font-bold text-rose-900">
            ⚠ Escrow Frozen — Dispute Under Admin Review
          </div>
          <p className="text-xs text-rose-800">
            Funds remain locked until an arbitrator reviews the chat log, quote specifications, and site photos.
          </p>
        </div>
      ) : (
        <form onSubmit={handleRaiseDispute} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Issue Category
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm bg-white"
            >
              <option value="WORKMANSHIP_QUALITY">Workmanship / Finish Mismatch</option>
              <option value="MATERIAL_SUBSTITUTION">Wrong Timber / Material Used</option>
              <option value="DELAY_OR_NO_SHOW">Missed Deadline / No-Show</option>
              <option value="SCOPE_DISAGREEMENT">Scope or Extra Cost Disagreement</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Describe the Issue & Evidence
            </label>
            <textarea
              rows={3}
              required
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Explain what differs from the agreed quote..."
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 bg-rose-700 hover:bg-rose-800 text-white text-sm font-semibold rounded-xl transition"
          >
            {submitting ? "Freezing Escrow..." : "Freeze Escrow & Open Dispute"}
          </button>
        </form>
      )}
    </div>
  );
}