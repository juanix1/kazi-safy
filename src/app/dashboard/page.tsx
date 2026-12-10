"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Job } from "@/types";
import { apiClient } from "@/lib/api";
import { formatKES, formatRelativeDate } from "@/lib/format";
import StatusBadge from "@/components/StatusBadge";

const SEED_JOBS: Job[] = [
  {
    id: "job-101",
    title: "6-Door Sliding Wardrobe in Mahogany & MDF",
    category: "Wardrobes & Closets",
    description: "Floor-to-ceiling built-in wardrobe with soft-close tracks and full mirror panel.",
    location: "Kilimani, Nairobi",
    budget_estimate: 48000,
    status: "QUOTED",
    client_id: "demo-client-01",
    client_name: "Wanjiku Kamau",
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
        notes: "Includes seasoned timber framing, German sliding hardware, and varnish finish.",
        status: "PENDING",
        created_at: new Date().toISOString(),
      },
    ],
    created_at: new Date().toISOString(),
  },
  {
    id: "job-102",
    title: "Custom 5x6 Bed Frame with Under-Bed Storage Drawers",
    category: "Beds & Bedroom",
    description: "Sturdy cypress and mvule bed with 4 rolling storage drawers.",
    location: "Kasarani, Nairobi",
    budget_estimate: 26000,
    status: "ESCROW_FUNDED",
    client_id: "demo-client-01",
    client_name: "Wanjiku Kamau",
    assigned_carpenter_id: "demo-fundi-01",
    assigned_carpenter_name: "Peter Otieno (Fundi)",
    qr_token: "KS-ARRIVE-JOB102",
    quotes: [],
    created_at: new Date().toISOString(),
  },
];

export default function DashboardPage() {
  const { user, token, isDemoMode, loading: authLoading } = useAuth();
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/auth");
      return;
    }

    if (isDemoMode) {
      setJobs(SEED_JOBS);
      setLoading(false);
      return;
    }

    apiClient
      .get<Job[]>("/api/jobs", token)
      .then(setJobs)
      .catch(() => setJobs(SEED_JOBS))
      .finally(() => setLoading(false));
  }, [authLoading, user, token, isDemoMode, router]);

  if (authLoading || !user) return null;

  const activeEscrowCount = jobs.filter(
    (j) => j.status === "ESCROW_FUNDED" || j.status === "IN_PROGRESS"
  ).length;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">
            {user.role === "CARPENTER" ? "Fundi Workboard" : "My Carpentry Jobs"}
          </h1>
          <p className="text-sm text-stone-500">
            Welcome back, {user.name} • {user.location}
          </p>
        </div>

        {user.role === "CLIENT" && (
          <Link
            href="/jobs/new"
            className="px-5 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold transition"
          >
            + Post New Job
          </Link>
        )}
      </div>

      {/* Quick Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-stone-200 rounded-2xl p-4">
          <span className="text-xs text-stone-500 font-medium">Total Jobs</span>
          <div className="text-2xl font-extrabold text-stone-900 mt-1">{jobs.length}</div>
        </div>
        <div className="bg-white border border-stone-200 rounded-2xl p-4">
          <span className="text-xs text-stone-500 font-medium">Active Escrow</span>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">{activeEscrowCount}</div>
        </div>
        <div className="bg-white border border-stone-200 rounded-2xl p-4 col-span-2 sm:col-span-1">
          <span className="text-xs text-stone-500 font-medium">Platform Fee</span>
          <div className="text-2xl font-extrabold text-amber-800 mt-1">10% Labor</div>
        </div>
      </div>

      {/* Job List */}
      {loading ? (
        <div className="space-y-3">
          <div className="h-28 bg-stone-200 rounded-2xl animate-pulse" />
          <div className="h-28 bg-stone-200 rounded-2xl animate-pulse" />
        </div>
      ) : jobs.length === 0 ? (
        <div className="bg-white border border-dashed border-stone-300 rounded-2xl p-10 text-center space-y-3">
          <p className="text-stone-600 text-sm">No jobs found yet.</p>
          {user.role === "CLIENT" && (
            <Link
              href="/jobs/new"
              className="inline-block px-5 py-2.5 rounded-xl bg-amber-700 text-white text-sm font-semibold"
            >
              Post Your First Job
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <Link
              key={job.id}
              href={`/jobs/${job.id}`}
              className="block bg-white border border-stone-200 hover:border-amber-500 rounded-2xl p-5 shadow-sm transition"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={job.status} />
                    <span className="text-xs text-stone-400">
                      {job.location} • {formatRelativeDate(job.created_at)}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-stone-900">{job.title}</h2>
                  <p className="text-sm text-stone-600 line-clamp-2">{job.description}</p>
                </div>

                <div className="text-right">
                  <span className="text-xs text-stone-500 block">Est. Budget</span>
                  <span className="text-base font-extrabold text-stone-900">
                    {formatKES(job.budget_estimate)}
                  </span>
                  <span className="block text-xs font-semibold text-amber-700 mt-1">
                    {job.quotes.length} quote{job.quotes.length === 1 ? "" : "s"} →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}