"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, ArrowLeft, AlertCircle } from "lucide-react";

export default function StudioLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Invalid credentials");
      }

      router.push("/studio");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas text-ink px-4">
      <div className="w-full max-w-md space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-muted hover:text-ink"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Portfolio</span>
        </Link>

        <div className="sketch-box bg-paper p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-full border-2 border-ink bg-accent text-white flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold leading-none">
                Studio CMS
              </h1>
              <p className="font-hand text-xl text-muted mt-1">
                authorized access only
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="studio-email"
                className="block font-mono text-xs uppercase tracking-wider mb-1.5"
              >
                Admin Email
              </label>
              <input
                id="studio-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@studio.local"
                className="w-full px-4 py-2.5 rounded-xl border-2 border-ink/30 bg-canvas focus:border-accent focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="studio-password"
                className="block font-mono text-xs uppercase tracking-wider mb-1.5"
              >
                Password
              </label>
              <input
                id="studio-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-2.5 rounded-xl border-2 border-ink/30 bg-canvas focus:border-accent focus:outline-none"
              />
            </div>

            {error && (
              <div className="p-3 rounded-xl border border-red-500 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full sketch-box-sm bg-accent text-white py-3 font-display font-bold text-sm hover:brightness-110 disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Enter Studio"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
