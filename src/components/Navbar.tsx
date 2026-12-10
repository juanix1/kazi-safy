"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

function NavbarContent() {
  const { user, isDemoMode, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { href: "/carpenters", label: "Find Fundis" },
    ...(user
      ? [
          { href: "/dashboard", label: "Dashboard" },
          ...(user.role === "CLIENT" ? [{ href: "/jobs/new", label: "+ Post Job" }] : []),
          ...(user.role === "ADMIN" ? [{ href: "/admin/disputes", label: "Disputes Console" }] : []),
        ]
      : []),
  ];

  function handleLogout() {
    logout();
    setMenuOpen(false);
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-stone-200">
      {isDemoMode && user && (
        <div className="bg-amber-900 text-amber-50 text-xs text-center py-1 px-3 font-medium">
          Demo Mode Active — Signed in as <strong>{user.name}</strong> ({user.role})
        </div>
      )}

      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-extrabold text-xl text-stone-900">
          <span className="w-8 h-8 rounded-lg bg-amber-700 text-white flex items-center justify-center text-sm font-black">
            KS
          </span>
          <span>
            Kazi<span className="text-amber-700">Safi</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-semibold transition ${
                pathname === link.href
                  ? "text-amber-700"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              {link.label}
            </Link>
          ))}

          {user ? (
            <div className="flex items-center gap-3 pl-3 border-l border-stone-200">
              <span className="text-xs font-medium text-stone-600">
                {user.name.split(" ")[0]}
              </span>
              <button
                onClick={handleLogout}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <Link
              href="/auth"
              className="px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold transition"
            >
              Sign In / Join
            </Link>
          )}
        </nav>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          className="md:hidden p-2 rounded-lg text-stone-700 hover:bg-stone-100"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-stone-200 bg-white px-4 py-3 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="block py-2 text-sm font-semibold text-stone-700 hover:text-amber-700"
            >
              {link.label}
            </Link>
          ))}
          {user ? (
            <button
              onClick={handleLogout}
              className="w-full text-left py-2 text-sm font-semibold text-rose-700"
            >
              Sign Out ({user.name})
            </button>
          ) : (
            <Link
              href="/auth"
              onClick={() => setMenuOpen(false)}
              className="block w-full text-center py-2.5 rounded-xl bg-amber-700 text-white text-sm font-semibold"
            >
              Sign In / Join
            </Link>
          )}
        </div>
      )}
    </header>
  );
}

export default function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-stone-200">
          <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
            <div className="font-extrabold text-xl text-stone-900">
              Kazi<span className="text-amber-700">Safi</span>
            </div>
          </div>
        </header>
      }
    >
      <NavbarContent />
    </Suspense>
  );
}