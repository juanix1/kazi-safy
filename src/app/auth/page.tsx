"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { UserRole } from "@/types";

export default function AuthPage() {
  const { login, register, loginAsDemo } = useAuth();
  const router = useRouter();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [role, setRole] = useState<UserRole>("CLIENT");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("Nairobi");
  const [specialty, setSpecialty] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register({
          name,
          email,
          phone,
          password,
          role,
          location,
          specialty: role === "CARPENTER" ? specialty : undefined,
        });
      }
      router.push("/dashboard");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Authentication failed.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  function handleDemo(demoRole: UserRole) {
    loginAsDemo(demoRole);
    router.push(demoRole === "ADMIN" ? "/admin/disputes" : "/dashboard");
  }

  return (
    <div className="max-w-md mx-auto px-4 py-10">
      <div className="bg-white border border-stone-200 rounded-3xl p-6 shadow-sm space-y-5">
        <div className="flex rounded-xl bg-stone-100 p-1">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`flex-1 py-2 rounded-lg text-sm font-bold transition ${
              mode === "login" ? "bg-white text-stone-900 shadow-xs" : "text-stone-500"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`flex-1 py-2 rounded-lg text-sm font-bold transition ${
              mode === "register" ? "bg-white text-stone-900 shadow-xs" : "text-stone-500"
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === "register" && (
            <>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Account Role
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(["CLIENT", "CARPENTER"] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold ${
                        role === r
                          ? "border-amber-700 bg-amber-50 text-amber-900"
                          : "border-stone-200 text-stone-600"
                      }`}
                    >
                      {r === "CLIENT" ? "Client (Hire)" : "Carpenter (Fundi)"}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Brian Mwangi"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Phone (M-Pesa / SMS)
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0712 345 678"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Area / Neighborhood
                </label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Kasarani, Nairobi"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>

              {role === "CARPENTER" && (
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Main Woodwork Specialty
                  </label>
                  <input
                    type="text"
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    placeholder="e.g. Wardrobes, Beds, Kitchen Cabinets"
                    className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
              )}
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>

          {error && (
            <div className="text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200 rounded-xl p-3">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-semibold text-sm transition"
          >
            {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>

        <div className="pt-4 border-t border-stone-100 space-y-2">
          <p className="text-[11px] text-center text-stone-400 font-medium">
            Testing without running the Rust backend?
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleDemo("CLIENT")}
              className="py-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-bold text-stone-700"
            >
              Client Demo
            </button>
            <button
              type="button"
              onClick={() => handleDemo("CARPENTER")}
              className="py-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-bold text-stone-700"
            >
              Fundi Demo
            </button>
            <button
              type="button"
              onClick={() => handleDemo("ADMIN")}
              className="py-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-bold text-stone-700"
            >
              Admin Demo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}