"use client";

import { useState } from "react";
import Link from "next/link";
import VoxelCore from "@/components/VoxelCore";

export default function SubmitProjectPage() {
  const [repoUrl, setRepoUrl] = useState("");
  const [category, setCategory] = useState("core");
  const [subdomain, setSubdomain] = useState("");
  const [installCmd, setInstallCmd] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resultStatus, setResultStatus] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResultStatus(null);
    setLoading(true);

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoUrl, category, subdomain, installCmd }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Submission failed.");
      } else {
        setResultStatus(data.status);
        setRepoUrl("");
        setSubdomain("");
        setInstallCmd("");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="min-h-screen flex flex-col relative">
      <VoxelCore />

      <header className="relative z-20 border-b-2 border-[var(--border-strong)] bg-[var(--bg-canvas)]/90 backdrop-blur-md px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between font-mono text-xs">
          <Link href="/" className="font-bold hover:text-[var(--accent)]">
            ← BACK TO OPENMINDS
          </Link>
          <span className="text-[var(--accent)] font-semibold">CH-03 // PUBLISH MODULE</span>
        </div>
      </header>

      <main className="flex-1 relative z-10 max-w-2xl w-full mx-auto px-4 py-12">
        <div className="rounded-2xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="px-6 py-3 bg-[var(--bg-elevated)] border-b border-[var(--border-line)] font-mono text-[10px] text-[var(--ink-muted)] flex justify-between">
            <span>REPOSITORY INTAKE FORM</span>
            <span>AUTO-FORKS TO OPENMINDS ON APPROVAL</span>
          </div>

          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
            <div>
              <h1 className="font-display text-3xl font-bold tracking-tight mb-2">
                Submit an Open-Source Project
              </h1>
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                Paste a public GitHub repository URL. Once approved by a TechMinds admin, it will be forked into the <span className="font-mono text-[var(--ink-main)]">openminds</span> GitHub organization and listed in the store.
              </p>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase mb-1.5">
                GitHub Repository URL *
              </label>
              <input
                type="url"
                required
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com"
                className="w-full px-4 py-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-strong)] font-mono text-xs focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[11px] uppercase mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-strong)] font-mono text-xs focus:outline-none focus:border-[var(--accent)]"
                >
                  <option value="core">CORE_INFRA</option>
                  <option value="cli">CLI_TOOLS</option>
                  <option value="ui">UI_PRIMITIVES</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase mb-1.5">
                  Requested Subdomain
                </label>
                <input
                  type="text"
                  value={subdomain}
                  onChange={(e) => setSubdomain(e.target.value)}
                  placeholder="mytool.openminds.dev"
                  className="w-full px-4 py-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-strong)] font-mono text-xs focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase mb-1.5">
                CLI Install Command (Optional)
              </label>
              <input
                type="text"
                value={installCmd}
                onChange={(e) => setInstallCmd(e.target.value)}
                placeholder="npm install mytool  /  cargo install mytool"
                className="w-full px-4 py-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-strong)] font-mono text-xs focus:outline-none focus:border-[var(--accent)]"
              />
            </div>

            {error && (
              <div className="p-3.5 rounded-xl border border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)] font-mono text-xs">
                {error}
              </div>
            )}

            {resultStatus && (
              <div className="p-4 rounded-xl border border-[var(--status-ok)] bg-[var(--status-ok)]/10 font-mono text-xs">
                {resultStatus === "approved"
                  ? "● PUBLISHED IMMEDIATELY (ADMIN ACCESS)."
                  : "● SUBMITTED FOR REVIEW! Your repo is queued for TechMinds admin approval."}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-mono text-xs font-bold uppercase bg-[var(--accent)] text-white hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
            >
              {loading ? "FETCHING GITHUB METADATA..." : "SUBMIT REPOSITORY →"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
