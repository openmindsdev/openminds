"use client";

import { useState } from "react";
import Link from "next/link";

export interface Repository {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  category: string;
  language: string | null;
  license: string | null;
  stars: number;
  forks: number;
  open_issues: number;
  repo_url: string;
  subdomain: string | null;
  install_cmd: string | null;
  latest_release: string | null;
}

const LANG_COLORS: Record<string, string> = {
  Rust: "#F97316",
  Go: "#06B6D4",
  TypeScript: "#3B82F6",
  JavaScript: "#EAB308",
  Python: "#10B981",
  Zig: "#F59E0B",
};

export default function ProjectDirectory({ repos }: { repos: Repository[] }) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const filtered = repos.filter((repo) => {
    const matchesCat = activeCategory === "all" || repo.category === activeCategory;
    const text = `${repo.name} ${repo.description ?? ""} ${repo.language ?? ""}`.toLowerCase();
    const matchesQuery = text.includes(query.toLowerCase());
    return matchesCat && matchesQuery;
  });

  function copyInstall(id: number, cmd: string) {
    navigator.clipboard.writeText(cmd);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  }

  return (
    <section id="projects" className="max-w-7xl mx-auto px-6 py-12">
      {/* Hardware Filter Strip */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-8 border-b border-[var(--border-line)]">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all", code: "00", label: "ALL PACKAGES", count: repos.length },
            { id: "core", code: "01", label: "CORE INFRA", count: repos.filter((r) => r.category === "core").length },
            { id: "cli", code: "02", label: "CLI TOOLS", count: repos.filter((r) => r.category === "cli").length },
            { id: "ui", code: "03", label: "UI / MODULES", count: repos.filter((r) => r.category === "ui").length },
          ].map((tab) => {
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveCategory(tab.id)}
                className={`px-3.5 py-2 rounded-lg font-mono text-xs transition-all cursor-pointer flex items-center gap-2 border ${
                  isActive
                    ? "bg-[var(--ink-main)] text-[var(--bg-canvas)] border-[var(--ink-main)] font-semibold"
                    : "bg-[var(--bg-surface)] text-[var(--ink-muted)] border-[var(--border-line)] hover:border-[var(--border-strong)] hover:text-[var(--ink-main)]"
                }`}
              >
                <span className="opacity-50">{tab.code}</span>
                <span>{tab.label}</span>
                <span className="px-1.5 py-0.2 rounded bg-[var(--accent)]/15 text-[var(--accent)] text-[10px]">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Box */}
        <div className="relative min-w-[290px]">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search registry (e.g. rust, cli, grid)..."
            className="w-full bg-[var(--bg-surface)] border border-[var(--border-line)] rounded-lg px-3.5 py-2 text-xs font-mono placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] uppercase text-[var(--accent)] cursor-pointer"
            >
              ESC
            </button>
          )}
        </div>
      </div>

      {/* Store Grid */}
      {filtered.length === 0 ? (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-line)] rounded-xl p-16 text-center">
          <p className="font-mono text-xs uppercase text-[var(--accent)] mb-2">ERR // 404_MATCH</p>
          <p className="text-sm text-[var(--ink-muted)]">No packages match your active filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((repo, idx) => {
            const langColor = (repo.language && LANG_COLORS[repo.language]) || "#8E95A5";

            return (
              <article
                key={repo.id}
                className="group bg-[var(--bg-surface)] border border-[var(--border-line)] rounded-xl p-5 flex flex-col justify-between hover:border-[var(--accent)] transition-all duration-150"
              >
                <div>
                  {/* Module Spec Header */}
                  <div className="flex items-center justify-between font-mono text-[10px] text-[var(--ink-muted)] pb-3.5 mb-4 border-b border-[var(--border-line)]">
                    <span className="flex items-center gap-2">
                      <span className="text-[var(--ink-main)] font-semibold">
                        MOD-{String(idx + 1).padStart(2, "0")}
                      </span>
                      <span>/</span>
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: langColor }}
                        />
                        {(repo.language || "MULTI").toUpperCase()}
                      </span>
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--ink-main)]">
                      {repo.license || "MIT"}
                    </span>
                  </div>

                  {/* Package Identity */}
                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <Link href={`/projects/${repo.slug}`}>
                      <h2 className="font-display text-xl font-bold tracking-tight group-hover:text-[var(--accent)] transition-colors">
                        @openminds/{repo.name}
                      </h2>
                    </Link>
                    <span className="font-mono text-[11px] text-[var(--ink-muted)] shrink-0">
                      {repo.latest_release || "v1.0.0"}
                    </span>
                  </div>

                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed mb-5 line-clamp-2">
                    {repo.description}
                  </p>

                  {/* Terminal Install Bar */}
                  {repo.install_cmd && (
                    <div className="mb-5 flex items-center justify-between bg-[var(--bg-canvas)] border border-[var(--border-line)] rounded-lg px-3 py-2 font-mono text-[11px]">
                      <code className="truncate pr-2">
                        <span className="text-[var(--accent)] select-none">&gt; </span>
                        {repo.install_cmd}
                      </code>
                      <button
                        onClick={() => copyInstall(repo.id, repo.install_cmd!)}
                        className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-[var(--bg-elevated)] hover:bg-[var(--accent)] hover:text-white shrink-0 cursor-pointer transition-colors"
                      >
                        {copiedId === repo.id ? "OK" : "CPY"}
                      </button>
                    </div>
                  )}
                </div>

                {/* Footer Actions */}
                <div className="pt-3.5 border-t border-[var(--border-line)] flex items-center justify-between font-mono text-[11px]">
                  <div className="flex items-center gap-3 text-[var(--ink-muted)]">
                    <span>★ {repo.stars.toLocaleString()}</span>
                    <span>⑂ {repo.forks}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {repo.subdomain && (
                      <a
                        href={`https://${repo.subdomain}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 rounded bg-[var(--bg-elevated)] text-[var(--ink-main)] hover:bg-[var(--ink-main)] hover:text-[var(--bg-canvas)] transition-colors"
                      >
                        RUN ↗
                      </a>
                    )}
                    <Link
                      href={`/projects/${repo.slug}`}
                      className="px-2.5 py-1 rounded bg-[var(--accent)] text-[var(--accent-fg)] font-semibold hover:opacity-90 transition-opacity"
                    >
                      OPEN →
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
