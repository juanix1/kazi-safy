import React from "react";
import { JobStatus, DisputeStatus } from "@/types";

const STATUS_STYLES: Record<string, { label: string; classes: string }> = {
  OPEN: { label: "Open for Quotes", classes: "bg-sky-100 text-sky-800 border-sky-200" },
  QUOTED: { label: "Quotes Received", classes: "bg-amber-100 text-amber-800 border-amber-200" },
  ESCROW_FUNDED: { label: "Escrow Funded", classes: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  IN_PROGRESS: { label: "Fundi On-Site", classes: "bg-indigo-100 text-indigo-800 border-indigo-200" },
  COMPLETED: { label: "Completed & Paid", classes: "bg-stone-200 text-stone-800 border-stone-300" },
  DISPUTED: { label: "In Dispute", classes: "bg-rose-100 text-rose-800 border-rose-200" },
  UNDER_REVIEW: { label: "Admin Reviewing", classes: "bg-purple-100 text-purple-800 border-purple-200" },
  RESOLVED_CLIENT: { label: "Refunded to Client", classes: "bg-teal-100 text-teal-800 border-teal-200" },
  RESOLVED_CARPENTER: { label: "Released to Fundi", classes: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  SPLIT: { label: "Split Settlement", classes: "bg-amber-100 text-amber-800 border-amber-200" },
};

export default function StatusBadge({ status }: { status: JobStatus | DisputeStatus | string }) {
  const config = STATUS_STYLES[status] || {
    label: status.replace(/_/g, " "),
    classes: "bg-stone-100 text-stone-700 border-stone-200",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${config.classes}`}
    >
      {config.label}
    </span>
  );
}