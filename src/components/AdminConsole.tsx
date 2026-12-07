"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export interface AdminRepo {
  id: string;
  name: string;
  slug: string;
  repo_url: string;
  subdomain: string | null;
  category: string;
  status: string;
  is_featured: boolean;
  stars: number;
}

export default function AdminConsole({ repos }: { repos: AdminRepo[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [syncMsg, setSyncMsg] = useState("");

  const pending = repos.filter((r) => r.status === "pending");
  const approved = repos.filter((r) => r.status === "approved");

  async function runAction(id: string, action: "approve" | "reject" | "toggle_featured") {
    setBusyId(id);
    try {
      await fetch("/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function syncGitHub() {
    setSyncMsg("SYNCING GITHUB ORG...");
    try {
      const res = await fetch("/api/sync-github");
      const data = await res.json();
      setSyncMsg(
        res.ok
          ? `● SYNCED ${data.synced} REPOS FROM ${String(data.org).toUpperCase()}`
          : data.error || "SYNC FAILED"
      );
      router.refresh();
    } catch {
      setSyncMsg("NETWORK ERROR DURING SYNC");
    }
  }

  return (
    <div className="space-y-10">
      {/* GitHub Org Sync Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] font-mono text-xs">
        <span>{syncMsg || "GITHUB ORG SYNC // READY"}</span>
        <button
          type="button"
          onClick={syncGitHub}
          className="px-4 py-2 rounded-xl bg-[var(--ink-main)] text-[var(--bg-canvas)] hover:bg-[var(--accent)] hover:text-white font-bold cursor-pointer transition-colors"
        >
          SYNC GITHUB ORG ↻
        </button>
      </div>

      {/* Pending Approval Queue */}
      <section className="rounded-2xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-6 py-3.5 bg-[var(--bg-elevated)] border-b border-[var(--border-line)] flex items-center justify-between font-mono text-xs">
          <span className="text-[var(--accent)] font-bold">
            01 // PENDING SUBMISSIONS ({pending.length})
          </span>
          <span className="text-[10px] text-[var(--ink-muted)]">
            APPROVE AUTO-FORKS TO GITHUB ORG
          </span>
        </div>

        {pending.length === 0 ? (
          <div className="p-10 text-center font-mono text-xs text-[var(--ink-muted)]">
            QUEUE CLEAR // NO PENDING SUBMISSIONS
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-line)]">
            {pending.map((repo) => (
              <div
                key={repo.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="font-display font-bold text-lg">{repo.name}</div>
                  <a
                    href={repo.repo_url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono text-xs text-[var(--accent)] hover:underline"
                  >
                    {repo.repo_url} ↗
                  </a>
                  <div className="font-mono text-[10px] text-[var(--ink-muted)] mt-1">
                    SUBDOMAIN: {repo.subdomain} • ★ {repo.stars}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 font-mono text-xs">
                  <button
                    disabled={busyId === repo.id}
                    onClick={() => runAction(repo.id, "approve")}
                    className="px-4 py-2 rounded-lg font-bold bg-[var(--status-ok)] text-white hover:opacity-90 cursor-pointer disabled:opacity-50"
                  >
                    {busyId === repo.id ? "WORKING..." : "APPROVE & FORK ✓"}
                  </button>
                  <button
                    disabled={busyId === repo.id}
                    onClick={() => runAction(repo.id, "reject")}
                    className="px-4 py-2 rounded-lg font-bold border border-[var(--border-strong)] hover:bg-[var(--accent)] hover:text-white cursor-pointer disabled:opacity-50"
                  >
                    REJECT ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Approved Store Catalog & Homepage Feature Toggles */}
      <section className="rounded-2xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-6 py-3.5 bg-[var(--bg-elevated)] border-b border-[var(--border-line)] font-mono text-xs font-bold">
          02 // LIVE STORE CATALOG & HOMEPAGE SPOTLIGHT ({approved.length})
        </div>

        <div className="divide-y divide-[var(--border-line)]">
          {approved.map((repo) => (
            <div
              key={repo.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="font-display font-bold text-base">{repo.name}</span>
                  {repo.is_featured && (
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[var(--accent)] text-white font-bold">
                      ★ FEATURED
                    </span>
                  )}
                </div>
                <div className="font-mono text-xs text-[var(--ink-muted)] mt-0.5">
                  {repo.repo_url}
                </div>
              </div>

              <div className="flex items-center gap-2.5 font-mono text-xs">
                <button
                  disabled={busyId === repo.id}
                  onClick={() => runAction(repo.id, "toggle_featured")}
                  className={`px-3.5 py-2 rounded-lg font-bold border cursor-pointer ${
                    repo.is_featured
                      ? "bg-[var(--ink-main)] text-[var(--bg-canvas)] border-[var(--ink-main)]"
                      : "bg-[var(--bg-canvas)] border-[var(--border-strong)] hover:border-[var(--accent)]"
                  }`}
                >
                  {repo.is_featured ? "UNFEATURE" : "★ FEATURE ON HOME"}
                </button>
                <button
                  disabled={busyId === repo.id}
                  onClick={() => runAction(repo.id, "reject")}
                  className="px-3 py-2 rounded-lg border border-[var(--border-line)] text-[var(--ink-muted)] hover:text-[var(--accent)] cursor-pointer"
                >
                  DELETE
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
