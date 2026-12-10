"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { User } from "@/types";
import { apiClient } from "@/lib/api";
import { DIRECTORY_CARPENTERS } from "@/lib/carpentersData";

export default function CarpentersDirectoryPage() {
  const [carpenters, setCarpenters] = useState<User[]>(DIRECTORY_CARPENTERS);
  const [search, setSearch] = useState("");

  useEffect(() => {
    apiClient
      .get<User[]>("/api/carpenters")
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) setCarpenters(list);
      })
      .catch(() => {});
  }, []);

  const filtered = carpenters.filter((c) => {
    const q = search.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.location.toLowerCase().includes(q) ||
      (c.specialty || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">Verified Carpenters</h1>
          <p className="text-sm text-stone-500 mt-1">
            Browse vetted fundis with proven completed jobs and transparent labor quotes.
          </p>
        </div>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, area, or specialty..."
          className="w-full sm:w-72 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((fundi) => (
          <Link
            key={fundi.id}
            href={`/carpenters/${fundi.id}`}
            className="bg-white border border-stone-200 hover:border-amber-500 rounded-2xl p-5 shadow-sm flex flex-col justify-between transition"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-stone-900">{fundi.name}</h2>
                  <p className="text-xs text-stone-500">{fundi.location}</p>
                </div>
                <span className="text-xs font-extrabold text-amber-600 bg-amber-50 px-2 py-1 rounded-lg">
                  ★ {(fundi.rating || 4.8).toFixed(1)}
                </span>
              </div>

              {fundi.verified && (
                <span className="inline-block text-[11px] font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">
                  Verified Fundi • {fundi.completed_jobs || 0} jobs
                </span>
              )}

              <p className="text-xs font-semibold text-stone-800">{fundi.specialty}</p>
              <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">{fundi.bio}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs font-bold text-amber-700">
              <span>View Profile & Specialties</span>
              <span>→</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}