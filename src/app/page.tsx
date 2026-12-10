"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function HomePage() {
  const { loginAsDemo } = useAuth();
  const router = useRouter();

  function handleQuickDemo(role: "CLIENT" | "CARPENTER" | "ADMIN") {
    loginAsDemo(role);
    router.push(role === "ADMIN" ? "/admin/disputes" : "/dashboard");
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-14">
      {/* Hero Section */}
      <section className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-10 shadow-sm">
        <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-900 text-xs font-bold px-3 py-1 rounded-full mb-4">
          <span>10% Labor-Only Commission</span>
          <span>•</span>
          <span>Escrow Protected</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold text-stone-950 tracking-tight leading-tight">
          Quality carpentry without the{" "}
          <span className="text-amber-700">fundi guesswork.</span>
        </h1>

        <p className="mt-4 text-base sm:text-lg text-stone-600 max-w-2xl leading-relaxed">
          Post a furniture or woodwork job, compare itemized quotes from verified carpenters,
          confirm on-site arrival via QR, and release escrow only when you&apos;re happy with the work.
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href="/jobs/new"
            className="px-6 py-3 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold text-sm transition"
          >
            Post a Carpentry Job
          </Link>
          <Link
            href="/carpenters"
            className="px-6 py-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold text-sm transition"
          >
            Browse Verified Fundis
          </Link>
        </div>

        {/* Instant Demo Sandbox */}
        <div className="mt-8 pt-6 border-t border-stone-100">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-3">
            Instant Demo Mode (Test Any Role)
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => handleQuickDemo("CLIENT")}
              className="px-4 py-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 text-xs font-bold transition"
            >
              Demo as Client (Wanjiku)
            </button>
            <button
              onClick={() => handleQuickDemo("CARPENTER")}
              className="px-4 py-2 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-950 text-xs font-bold transition"
            >
              Demo as Fundi (Peter)
            </button>
            <button
              onClick={() => handleQuickDemo("ADMIN")}
              className="px-4 py-2 rounded-xl border border-stone-300 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition"
            >
              Demo as Dispute Admin
            </button>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          {
            step: "01",
            title: "Compare Transparent Quotes",
            desc: "See labor and materials clearly. Kazi Safi charges just 10% on labor—materials stay transparent.",
          },
          {
            step: "02",
            title: "Fund Escrow & Verify Arrival",
            desc: "Funds stay safely in escrow until your carpenter checks in on-site with your QR verification token.",
          },
          {
            step: "03",
            title: "Release or Mediate Fairly",
            desc: "Approve completed work to release funds immediately, or open a structured dispute with chat logs.",
          },
        ].map((item) => (
          <div
            key={item.step}
            className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-2"
          >
            <span className="text-xs font-black text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md">
              STEP {item.step}
            </span>
            <h2 className="text-lg font-bold text-stone-900 pt-1">{item.title}</h2>
            <p className="text-sm text-stone-600 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}