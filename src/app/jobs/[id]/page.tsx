"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { apiClient } from "@/lib/api";
import { Job, Quote } from "@/types";
import { calculateCommissionBreakdown, formatKES } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";
import QrCheckinPanel from "@/components/QrCheckinPanel";
import JobChatPanel from "@/components/JobChatPanel";
import DisputeWorkflowPanel from "@/components/DisputeWorkflowPanel";

const FALLBACK_JOB: Job = {
  id: "job-101",
  title: "6-Door Sliding Wardrobe in Mahogany & MDF",
  category: "Wardrobes & Closets",
  description:
    "Floor-to-ceiling built-in wardrobe with soft-close sliding tracks and full-length mirror panel.",
  location: "Kilimani, Nairobi",
  budget_estimate: 48000,
  status: "QUOTED",
  client_id: "demo-client-01",
  client_name: "Wanjiku Kamau",
  qr_token: "KS-ARRIVE-JOB101",
  created_at: new Date().toISOString(),
  quotes: [
    {
      id: "q-1",
      job_id: "job-101",
      carpenter_id: "demo-fundi-01",
      carpenter_name: "Peter Otieno (Fundi)",
      carpenter_verified: true,
      carpenter_rating: 4.9,
      labor_cost: 18000,
      materials_cost: 28000,
      estimated_days: 5,
      notes: "Includes seasoned timber framing, heavy-duty sliding runners, and clear coat finish.",
      status: "PENDING",
      created_at: new Date().toISOString(),
    },
    {
      id: "q-2",
      job_id: "job-101",
      carpenter_id: "fundi-02",
      carpenter_name: "Samuel Njoroge",
      carpenter_verified: true,
      carpenter_rating: 4.7,
      labor_cost: 15000,
      materials_cost: 30000,
      estimated_days: 6,
      notes: "Custom drawers included; materials billed transparently at hardware cost.",
      status: "PENDING",
      created_at: new Date().toISOString(),
    },
  ],
};

function JobDetailContent() {
  const params = useParams();
  const rawId = params?.id;
  const id =
    typeof rawId === "string"
      ? rawId
      : Array.isArray(rawId) && rawId[0]
      ? rawId[0]
      : "job-101";

  const router = useRouter();
  const { user, token, isDemoMode } = useAuth();

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"quotes" | "checkin" | "chat" | "dispute">("quotes");

  // Carpenter quote form state
  const [laborCost, setLaborCost] = useState("");
  const [materialsCost, setMaterialsCost] = useState("");
  const [estimatedDays, setEstimatedDays] = useState("3");
  const [quoteNotes, setQuoteNotes] = useState("");

  const fetchJobDetails = useCallback(async () => {
    try {
      setLoading(true);
      if (isDemoMode) {
        setJob((prev) => prev ?? { ...FALLBACK_JOB, id });
        return;
      }
      const data = await apiClient.get<Job>(`/api/jobs/${encodeURIComponent(id)}`, token);
      setJob(data);
    } catch {
      setJob((prev) => prev ?? { ...FALLBACK_JOB, id });
    } finally {
      setLoading(false);
    }
  }, [id, isDemoMode, token]);

  useEffect(() => {
    fetchJobDetails();
  }, [fetchJobDetails]);

  async function handleAcceptAndFundDemo(quote: Quote) {
    if (!job) return;
    setActionLoading(quote.id);
    try {
      if (!isDemoMode) {
        await apiClient.post(
          `/api/jobs/${job.id}/quotes/${quote.id}/accept`,
          { demo_payment: true },
          token
        );
        await fetchJobDetails();
      } else {
        setJob({
          ...job,
          status: "ESCROW_FUNDED",
          assigned_carpenter_id: quote.carpenter_id,
          assigned_carpenter_name: quote.carpenter_name,
          quotes: job.quotes.map((q) =>
            q.id === quote.id ? { ...q, status: "ACCEPTED" } : { ...q, status: "REJECTED" }
          ),
        });
      }
      setActiveTab("checkin");
    } catch {
      alert("Could not process demo escrow payment.");
    } finally {
      setActionLoading(null);
    }
  }

  async function handleSubmitQuote(e: React.FormEvent) {
    e.preventDefault();
    if (!job || !user) return;
    setActionLoading("submit-quote");

    const laborNum = Number(laborCost) || 0;
    const matNum = Number(materialsCost) || 0;
    const daysNum = Number(estimatedDays) || 1;

    try {
      if (!isDemoMode) {
        await apiClient.post(
          `/api/jobs/${job.id}/quotes`,
          {
            labor_cost: laborNum,
            materials_cost: matNum,
            estimated_days: daysNum,
            notes: quoteNotes.trim(),
          },
          token
        );
        await fetchJobDetails();
      } else {
        const createdQuote: Quote = {
          id: `q-${Date.now()}`,
          job_id: job.id,
          carpenter_id: user.id,
          carpenter_name: user.name,
          carpenter_verified: user.verified,
          carpenter_rating: user.rating || 4.8,
          labor_cost: laborNum,
          materials_cost: matNum,
          estimated_days: daysNum,
          notes: quoteNotes.trim() || "Standard workmanship quote.",
          status: "PENDING",
          created_at: new Date().toISOString(),
        };
        setJob({
          ...job,
          status: "QUOTED",
          quotes: [createdQuote, ...job.quotes],
        });
      }
      setLaborCost("");
      setMaterialsCost("");
      setQuoteNotes("");
    } catch {
      alert("Failed to submit quote.");
    } finally {
      setActionLoading(null);
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-4 animate-pulse">
        <div className="h-8 bg-stone-200 rounded w-2/3" />
        <div className="h-24 bg-stone-200 rounded-2xl" />
        <div className="h-64 bg-stone-200 rounded-2xl" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-2xl mx-auto p-8 text-center space-y-4">
        <p className="text-stone-600">Job not found.</p>
        <button
          onClick={() => router.push("/dashboard")}
          className="px-4 py-2 bg-amber-700 text-white rounded-xl text-sm font-semibold"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  const isClient = user?.id === job.client_id || user?.role === "CLIENT";
  const isCarpenter = user?.role === "CARPENTER";
  const acceptedQuote = job.quotes.find((q) => q.status === "ACCEPTED");
  const draftBreakdown = calculateCommissionBreakdown(
    Number(laborCost) || 0,
    Number(materialsCost) || 0
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 pb-20 space-y-6">
      {/* Job Summary Card */}
      <div className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={job.status} />
              <span className="text-xs text-stone-500">
                {job.category} • {job.location}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-stone-900">{job.title}</h1>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 text-right">
            <span className="block text-[11px] font-semibold uppercase text-amber-800">
              Est. Budget
            </span>
            <span className="text-lg font-extrabold text-stone-950">
              {formatKES(job.budget_estimate)}
            </span>
          </div>
        </div>

        <p className="mt-3 text-sm text-stone-600 leading-relaxed">{job.description}</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 border-b border-stone-200">
        {(
          [
            { key: "quotes", label: `Quotes (${job.quotes.length})` },
            { key: "checkin", label: "QR Check-In" },
            { key: "chat", label: "Messages" },
            { key: "dispute", label: "Dispute" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-t-xl text-sm font-bold whitespace-nowrap transition ${
              activeTab === tab.key
                ? "bg-amber-700 text-white"
                : "bg-stone-100 text-stone-600 hover:bg-stone-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* QUOTES TAB */}
      {activeTab === "quotes" && (
        <div className="space-y-4">
          {isCarpenter && (job.status === "OPEN" || job.status === "QUOTED") && (
            <form
              onSubmit={handleSubmitQuote}
              className="bg-amber-50/80 border border-amber-200 rounded-2xl p-5 space-y-4"
            >
              <h2 className="text-base font-bold text-stone-900">Submit a Carpentry Quote</h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Labor Cost (KES) *
                  </label>
                  <input
                    type="number"
                    required
                    min={500}
                    value={laborCost}
                    onChange={(e) => setLaborCost(e.target.value)}
                    placeholder="e.g. 12000"
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Materials Cost (KES)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={materialsCost}
                    onChange={(e) => setMaterialsCost(e.target.value)}
                    placeholder="e.g. 18000"
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Est. Days *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={estimatedDays}
                    onChange={(e) => setEstimatedDays(e.target.value)}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {draftBreakdown.laborCost > 0 && (
                <div className="bg-white border border-amber-200 rounded-xl p-3 text-xs text-stone-700 flex flex-wrap justify-between gap-2">
                  <span>10% Labor Commission: {formatKES(draftBreakdown.platformFee)}</span>
                  <span className="font-bold text-emerald-800">
                    Your Net Payout: {formatKES(draftBreakdown.carpenterNetPayout)}
                  </span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Timber & Workmanship Notes
                </label>
                <textarea
                  rows={2}
                  value={quoteNotes}
                  onChange={(e) => setQuoteNotes(e.target.value)}
                  placeholder="Describe timber species, hardware, and delivery plan..."
                  className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={actionLoading === "submit-quote"}
                className="px-5 py-2.5 bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold rounded-xl transition"
              >
                {actionLoading === "submit-quote" ? "Submitting..." : "Submit Quote"}
              </button>
            </form>
          )}

          {job.quotes.length === 0 ? (
            <div className="bg-white border border-dashed border-stone-300 rounded-2xl p-8 text-center text-sm text-stone-500">
              No quotes submitted yet.
            </div>
          ) : (
            job.quotes.map((quote) => {
              const breakdown = calculateCommissionBreakdown(quote.labor_cost, quote.materials_cost);

              return (
                <div
                  key={quote.id}
                  className={`bg-white border rounded-2xl p-5 shadow-sm space-y-4 ${
                    quote.status === "ACCEPTED"
                      ? "border-emerald-500 ring-1 ring-emerald-500"
                      : "border-stone-200"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-100">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-stone-900">{quote.carpenter_name}</span>
                      {quote.carpenter_verified && (
                        <span className="text-xs font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                          Verified Fundi
                        </span>
                      )}
                      <span className="text-xs font-bold text-amber-600">
                        ★ {quote.carpenter_rating.toFixed(1)}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-stone-500">
                      {quote.estimated_days} day{quote.estimated_days > 1 ? "s" : ""}
                    </span>
                  </div>

                  <p className="text-sm text-stone-600">{quote.notes}</p>

                  <div className="bg-stone-50 rounded-xl p-3.5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <span className="text-stone-500 block">Labor</span>
                      <span className="font-bold text-stone-900">
                        {formatKES(breakdown.laborCost)}
                      </span>
                    </div>
                    <div>
                      <span className="text-stone-500 block">Materials</span>
                      <span className="font-bold text-stone-900">
                        {formatKES(breakdown.materialsCost)}
                      </span>
                    </div>
                    <div>
                      <span className="text-stone-500 block">10% Labor Fee</span>
                      <span className="font-bold text-amber-800">
                        {formatKES(breakdown.platformFee)}
                      </span>
                    </div>
                    <div>
                      <span className="text-stone-500 block">Total Escrow</span>
                      <span className="font-extrabold text-stone-950 text-sm">
                        {formatKES(breakdown.clientTotalEscrow)}
                      </span>
                    </div>
                  </div>

                  {isClient && (job.status === "OPEN" || job.status === "QUOTED") && (
                    <div className="flex justify-end">
                      <button
                        onClick={() => handleAcceptAndFundDemo(quote)}
                        disabled={actionLoading === quote.id}
                        className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold rounded-xl transition"
                      >
                        {actionLoading === quote.id
                          ? "Funding Demo Escrow..."
                          : `Accept & Fund Demo Escrow (${formatKES(breakdown.clientTotalEscrow)})`}
                      </button>
                    </div>
                  )}

                  {quote.status === "ACCEPTED" && (
                    <div className="text-xs font-bold text-emerald-700">
                      Accepted Quote — Escrow Active
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* QR CHECK-IN TAB */}
      {activeTab === "checkin" && (
        <QrCheckinPanel
          jobId={job.id}
          status={job.status}
          qrToken={job.qr_token}
          isClient={Boolean(isClient)}
          onVerified={fetchJobDetails}
        />
      )}

      {/* CHAT TAB */}
      {activeTab === "chat" && (
        <JobChatPanel
          jobId={job.id}
          recipientName={acceptedQuote?.carpenter_name || job.quotes[0]?.carpenter_name || "Fundi"}
        />
      )}

      {/* DISPUTE TAB */}
      {activeTab === "dispute" && (
        <DisputeWorkflowPanel
          jobId={job.id}
          status={job.status}
          onDisputeUpdated={fetchJobDetails}
        />
      )}
    </div>
  );
}

export default function JobDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto p-6 space-y-4 animate-pulse">
          <div className="h-8 bg-stone-200 rounded w-2/3" />
          <div className="h-24 bg-stone-200 rounded-2xl" />
          <div className="h-64 bg-stone-200 rounded-2xl" />
        </div>
      }
    >
      <JobDetailContent />
    </Suspense>
  );
}