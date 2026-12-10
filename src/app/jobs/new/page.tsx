"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { apiClient } from "@/lib/api";
import { Job } from "@/types";
import { formatKES } from "@/lib/format";

const CATEGORIES = [
  "Wardrobes & Closets",
  "Beds & Bedroom",
  "Kitchen Cabinets",
  "Sofas & Living Room",
  "Doors & Frames",
  "Office & Custom Woodwork",
];

export default function NewJobPage() {
  const { user, token, isDemoMode } = useAuth();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [location, setLocation] = useState(user?.location || "Mwiki, Nairobi");
  const [budgetEstimate, setBudgetEstimate] = useState("25000");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const numericBudget = Number(budgetEstimate) || 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (isDemoMode) {
        router.push("/jobs/job-101");
        return;
      }

      const created = await apiClient.post<Job>(
        "/api/jobs",
        {
          title: title.trim(),
          category,
          location: location.trim(),
          budget_estimate: numericBudget,
          description: description.trim(),
        },
        token
      );
      router.push(`/jobs/${created.id}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Could not create job.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">Post a Carpentry Job</h1>
          <p className="text-sm text-stone-500 mt-1">
            Share clear dimensions, wood preference, and location so verified fundis can send accurate quotes.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Job Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Custom 5x6 Mvule Bed or Kitchen Pantry Cabinet"
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm bg-white"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Location / Estate *
              </label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Kasarani / Thika Rd"
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Estimated Budget (KES) *
            </label>
            <input
              type="number"
              required
              min={1000}
              step={500}
              value={budgetEstimate}
              onChange={(e) => setBudgetEstimate(e.target.value)}
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
            />
            {numericBudget > 0 && (
              <p className="text-xs text-stone-500 mt-1">
                Guide budget: <strong className="text-stone-800">{formatKES(numericBudget)}</strong> •
                Kazi Safi charges 10% on agreed labor only.
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Specifications, Dimensions & Timber Notes *
            </label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Include size measurements, preferred timber (Cypress, Mahogany, Mvule, MDF), polish/paint finish, and target timeline..."
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          {error && (
            <div className="text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200 rounded-xl p-3">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold transition"
            >
              {submitting ? "Publishing Job..." : "Publish Job & Get Quotes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}