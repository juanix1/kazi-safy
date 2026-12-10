"use client";

import React, { useState } from "react";
import { JobStatus } from "@/types";
import { apiClient } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

interface QrCheckinPanelProps {
  jobId: string;
  status: JobStatus;
  qrToken?: string;
  isClient: boolean;
  onVerified: () => Promise<void> | void;
}

export default function QrCheckinPanel({
  jobId,
  status,
  qrToken,
  isClient,
  onVerified,
}: QrCheckinPanelProps) {
  const { token, isDemoMode } = useAuth();
  const [inputCode, setInputCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const activeToken = qrToken || `KS-ARRIVE-${jobId.slice(0, 6).toUpperCase()}`;

  async function handleVerifyArrival(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      if (!isDemoMode) {
        await apiClient.post(`/api/jobs/${jobId}/verify-arrival`, { qr_token: inputCode }, token);
      }
      setFeedback("Arrival verified! Work status is now IN PROGRESS.");
      await onVerified();
    } catch {
      setFeedback("Could not verify QR token. Double-check the code with the client.");
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmCompletion() {
    setLoading(true);
    setFeedback(null);
    try {
      if (!isDemoMode) {
        await apiClient.post(`/api/jobs/${jobId}/complete`, {}, token);
      }
      setFeedback("Job marked complete and escrow payout released!");
      await onVerified();
    } catch {
      setFeedback("Failed to release escrow. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-5 shadow-sm">
      <div>
        <h2 className="text-lg font-bold text-stone-900">QR Arrival & Milestone Verification</h2>
        <p className="text-xs text-stone-500 mt-1">
          Confirms the carpenter arrived on-site before work begins, and unlocks escrow release upon completion.
        </p>
      </div>

      {status === "OPEN" || status === "QUOTED" ? (
        <div className="bg-stone-50 border border-dashed border-stone-300 rounded-xl p-4 text-sm text-stone-600">
          QR check-in activates once a quote is accepted and escrow is funded.
        </div>
      ) : isClient ? (
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex flex-col sm:flex-row items-center gap-5">
            {/* Clean SVG QR Pattern Preview */}
            <div className="w-28 h-28 bg-white p-2 rounded-xl border border-stone-300 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 100 100" className="w-full h-full text-stone-900 fill-current">
                <rect x="10" y="10" width="25" height="25" />
                <rect x="65" y="10" width="25" height="25" />
                <rect x="10" y="65" width="25" height="25" />
                <rect x="42" y="15" width="12" height="12" />
                <rect x="42" y="42" width="16" height="16" />
                <rect x="15" y="44" width="18" height="10" />
                <rect x="68" y="44" width="20" height="10" />
                <rect x="44" y="70" width="12" height="18" />
                <rect x="66" y="66" width="22" height="22" />
              </svg>
            </div>
            <div className="space-y-1 text-center sm:text-left">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-800">
                Client Site Check-In Code
              </span>
              <div className="text-xl font-mono font-extrabold text-stone-950 tracking-wide">
                {activeToken}
              </div>
              <p className="text-xs text-stone-600">
                Show this QR code or token to your carpenter when they arrive at your location.
              </p>
            </div>
          </div>

          {status === "IN_PROGRESS" && (
            <div className="pt-2 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-stone-600">
                Satisfied with the finished carpentry work? Release the escrow payment now.
              </p>
              <button
                onClick={handleConfirmCompletion}
                disabled={loading}
                className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold rounded-xl transition shrink-0"
              >
                {loading ? "Releasing..." : "Confirm Work & Release Escrow"}
              </button>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleVerifyArrival} className="space-y-3">
          <label className="block text-xs font-semibold text-stone-700">
            Enter Client&apos;s Site QR Token
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              required
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value)}
              placeholder={`e.g. ${activeToken}`}
              className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-sm font-mono uppercase"
            />
            <button
              type="submit"
              disabled={loading || status === "IN_PROGRESS" || status === "COMPLETED"}
              className="px-4 py-2 bg-amber-700 hover:bg-amber-800 disabled:bg-stone-300 text-white text-sm font-semibold rounded-xl"
            >
              {status === "IN_PROGRESS" || status === "COMPLETED" ? "Checked In" : "Verify Arrival"}
            </button>
          </div>
        </form>
      )}

      {feedback && (
        <div className="text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg p-3">
          {feedback}
        </div>
      )}
    </div>
  );
}