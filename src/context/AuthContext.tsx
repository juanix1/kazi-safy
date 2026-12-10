"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { User, UserRole } from "@/types";
import { apiClient } from "@/lib/api";

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  isDemoMode: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: UserRole;
    location: string;
    specialty?: string;
  }) => Promise<void>;
  loginAsDemo: (role: UserRole) => void;
  logout: () => void;
}

const DEMO_USERS: Record<UserRole, User> = {
  CLIENT: {
    id: "demo-client-01",
    name: "Wanjiku Kamau",
    email: "wanjiku@demo.kazisafi.co.ke",
    phone: "+254 712 345 678",
    role: "CLIENT",
    location: "Kilimani, Nairobi",
    verified: true,
  },
  CARPENTER: {
    id: "demo-fundi-01",
    name: "Peter Otieno (Fundi)",
    email: "peter@demo.kazisafi.co.ke",
    phone: "+254 722 987 654",
    role: "CARPENTER",
    location: "Ngong Road, Nairobi",
    verified: true,
    rating: 4.9,
    completed_jobs: 42,
    specialty: "Custom Wardrobes, Kitchen Cabinets & Mahogany Doors",
    bio: "12 years crafting custom hardwood furniture and fitted cabinetry across Nairobi.",
    portfolio_tags: ["Hardwood Doors", "Kitchen Fit-Outs", "Custom Beds", "Office Desks"],
  },
  ADMIN: {
    id: "demo-admin-01",
    name: "Kazi Safi Escrow Ops",
    email: "admin@kazisafi.co.ke",
    phone: "+254 700 111 222",
    role: "ADMIN",
    location: "Nairobi HQ",
    verified: true,
  },
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem("kazisafi_user");
    const savedToken = localStorage.getItem("kazisafi_token");
    const savedDemo = localStorage.getItem("kazisafi_demo") === "true";

    if (savedUser && savedToken) {
      try {
        setUser(JSON.parse(savedUser));
        setToken(savedToken);
        setIsDemoMode(savedDemo);
      } catch {
        localStorage.removeItem("kazisafi_user");
        localStorage.removeItem("kazisafi_token");
      }
    }
    setLoading(false);
  }, []);

  async function login(email: string, password: string) {
    const res = await apiClient.post<{ user: User; token: string }>("/api/auth/login", {
      email,
      password,
    });
    setUser(res.user);
    setToken(res.token);
    setIsDemoMode(false);
    localStorage.setItem("kazisafi_user", JSON.stringify(res.user));
    localStorage.setItem("kazisafi_token", res.token);
    localStorage.setItem("kazisafi_demo", "false");
  }

  async function register(payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: UserRole;
    location: string;
    specialty?: string;
  }) {
    const res = await apiClient.post<{ user: User; token: string }>("/api/auth/register", payload);
    setUser(res.user);
    setToken(res.token);
    setIsDemoMode(false);
    localStorage.setItem("kazisafi_user", JSON.stringify(res.user));
    localStorage.setItem("kazisafi_token", res.token);
    localStorage.setItem("kazisafi_demo", "false");
  }

  function loginAsDemo(role: UserRole) {
    const demoUser = DEMO_USERS[role];
    const demoToken = `demo-jwt-${role.toLowerCase()}`;
    setUser(demoUser);
    setToken(demoToken);
    setIsDemoMode(true);
    localStorage.setItem("kazisafi_user", JSON.stringify(demoUser));
    localStorage.setItem("kazisafi_token", demoToken);
    localStorage.setItem("kazisafi_demo", "true");
  }

  function logout() {
    setUser(null);
    setToken(null);
    setIsDemoMode(false);
    localStorage.removeItem("kazisafi_user");
    localStorage.removeItem("kazisafi_token");
    localStorage.removeItem("kazisafi_demo");
  }

  return (
    <AuthContext.Provider
      value={{ user, token, loading, isDemoMode, login, register, loginAsDemo, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}