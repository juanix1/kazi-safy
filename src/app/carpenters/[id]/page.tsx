"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { User } from "@/types";
import { apiClient } from "@/lib/api";
import { DIRECTORY_CARPENTERS } from "@/lib/carpentersData";

function CarpenterProfileContent() {
  const params = useParams();
  const rawId = params?.id;
  const id =
    typeof rawId === "string"
      ? rawId
      : Array.isArray(rawId) && rawId[0]
      ? rawId[0]
      : "demo-fundi-01";

  const [fundi, setFundi] = useState<User | null>(
    () => DIRECTORY_CARPENTERS.find((c) => c.id === id) || DIRECTORY_CARPENTERS[0] || null
  );

  useEffect(() => {
    setFundi(DIRECTORY_CARPENTERS.find((c) => c.id === id) || DIRECTORY_CARPENTERS[0] || null);
  }, [id]);

  useEffect(() => {
    let active = true;

    apiClient
      .get<User>(`/api/carpenters/${encodeURIComponent(id)}`)
      .then((data: User) => {
        if (active && data && data.id) {
          setFundi(data);
        }
      })
      .catch(() => {
        // Keep seed carpenter fallback when offline or API returns non-200
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (!fundi) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              {fundi.verified && (
                <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">
                  Verified Fundi
                </span>
              )}
              <span className="text-xs text-stone-500">{fundi.location}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">{fundi.name}</h1>
            <p className="text-sm font-semibold text-amber-800 mt-1">{fundi.specialty}</p>
          </div>

          <div className="bg-stone-50 border border-stone-200 rounded-2xl px-4 py-3 text-right">
            <div className="text-lg font-extrabold text-amber-600">
              ★ {(fundi.rating || 4.8).toFixed(1)}
            </div>
            <div className="text-xs text-stone-500">{fundi.completed_jobs || 0} completed jobs</div>
          </div>
        </div>

        <p className="text-sm text-stone-600 leading-relaxed">{fundi.bio}</p>

        {fundi.portfolio_tags && fundi.portfolio_tags.length > 0 && (
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">
              Woodwork Specialties
            </h2>
            <div className="flex flex-wrap gap-2">
              {fundi.portfolio_tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs font-semibold bg-stone-100 text-stone-800 px-3 py-1 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/carpenters"
            className="text-sm font-semibold text-stone-600 hover:text-stone-900"
          >
            ← Back to Directory
          </Link>
          <Link
            href="/jobs/new"
            className="px-6 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold transition"
          >
            Post a Job to Get Quotes
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CarpenterProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-3xl mx-auto px-4 py-8">
          <div className="h-64 bg-stone-200 rounded-3xl animate-pulse" />
        </div>
      }
    >
      <CarpenterProfileContent />
    </Suspense>
  );
}