"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import VoxelCore from "@/components/VoxelCore";
import ThemeToggle from "@/components/ThemeToggle";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "signup") {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Registration failed.");
          setLoading(false);
          return;
        }
      }

      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password.");
        setLoading(false);
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Something went wrong. Try again.");
      setLoading(false);
    }
  }
  return (
    <div className="min-h-screen flex flex-col justify-between relative">
      <VoxelCore />

      {/* Matching Hardware Top Bar */}
      <header className="relative z-20 border-b-2 border-[var(--border-strong)] bg-[var(--bg-canvas)]/90 backdrop-blur-md px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="font-mono text-xs font-bold uppercase px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] border-2 border-[var(--border-strong)] border-b-4 hover:border-[var(--accent)] transition-all"
          >
            ← BACK TO STORE
          </Link>
          <ThemeToggle />
        </div>
      </header>

      {/* Main Auth Chassis */}
      <main className="flex-1 relative z-10 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md rounded-2xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] overflow-hidden shadow-2xl">
          {/* Mode Switcher Tabs */}
          <div className="grid grid-cols-2 border-b-2 border-[var(--border-strong)] font-mono text-xs font-bold uppercase">
            <button
              type="button"
              onClick={() => { setMode("signin"); setError(""); }}
              className={`py-3.5 cursor-pointer transition-colors ${
                mode === "signin"
                  ? "bg-[var(--accent)] text-white"
                  : "bg-[var(--bg-elevated)] text-[var(--ink-muted)] hover:text-[var(--ink-main)]"
              }`}
            >
              01 // SIGN IN
            </button>
            <button
              type="button"
              onClick={() => { setMode("signup"); setError(""); }}
              className={`py-3.5 border-l-2 border-[var(--border-strong)] cursor-pointer transition-colors ${
                mode === "signup"
                  ? "bg-[var(--accent)] text-white"
                  : "bg-[var(--bg-elevated)] text-[var(--ink-muted)] hover:text-[var(--ink-main)]"
              }`}
            >
              02 // REGISTER
            </button>
          </div>

          <div className="p-6 sm:p-8">
            <div className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent)] font-bold mb-1">
              OPERATOR ACCESS // GITHUB • GMAIL • KEY
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight mb-6">
              {mode === "signin" ? "Access OpenMinds" : "Create Operator ID"}
            </h1>

            {/* OAuth Buttons */}
            <div className="space-y-2.5 mb-6 font-mono text-xs font-bold">
              <button
                type="button"
                onClick={() => signIn("github", { callbackUrl: "/" })}
                className="w-full py-3 px-4 rounded-xl bg-[var(--ink-main)] text-[var(--bg-canvas)] border-2 border-[var(--ink-main)] border-b-4 border-b-[var(--accent)] hover:bg-[var(--accent)] hover:text-white flex items-center justify-between transition-all cursor-pointer"
              >
                <span>CONTINUE WITH GITHUB</span>
                <span>→</span>
              </button>

              <button
                type="button"
                onClick={() => signIn("google", { callbackUrl: "/" })}
                className="w-full py-3 px-4 rounded-xl bg-[var(--bg-elevated)] text-[var(--ink-main)] border-2 border-[var(--border-strong)] border-b-4 hover:border-[var(--accent)] flex items-center justify-between transition-all cursor-pointer"
              >
                <span>CONTINUE WITH GOOGLE</span>
                <span>→</span>
              </button>
            </div>

            <div className="relative my-6 border-t border-[var(--border-line)] flex justify-center">
              <span className="bg-[var(--bg-surface)] px-3 -mt-2 font-mono text-[10px] text-[var(--ink-muted)] uppercase">
                OR EMAIL CREDENTIALS
              </span>
            </div>

            {/* High-Contrast Form Inputs */}
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              {mode === "signup" && (
                <div>
                  <label className="block font-mono text-[11px] uppercase text-[var(--ink-muted)] mb-1.5">
                    Handle / Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Fortune"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] text-[var(--ink-main)] placeholder:text-[var(--ink-muted)]/60 border-2 border-[var(--border-strong)] font-mono text-xs focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
              )}

              <div>
                <label className="block font-mono text-[11px] uppercase text-[var(--ink-muted)] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="dev@openminds.dev"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] text-[var(--ink-main)] placeholder:text-[var(--ink-muted)]/60 border-2 border-[var(--border-strong)] font-mono text-xs focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase text-[var(--ink-muted)] mb-1.5">
                  Password (Min 8 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] text-[var(--ink-main)] placeholder:text-[var(--ink-muted)]/60 border-2 border-[var(--border-strong)] font-mono text-xs focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              {error && (
                <div className="p-3 rounded-xl border border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)] font-mono text-xs">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 rounded-xl bg-[var(--accent)] text-white border-2 border-[var(--border-strong)] border-b-4 font-mono text-xs font-bold uppercase hover:opacity-95 active:translate-y-0.5 active:border-b-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {loading
                  ? "AUTHENTICATING..."
                  : mode === "signin"
                  ? "SIGN IN →"
                  : "CREATE OPERATOR ID →"}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
