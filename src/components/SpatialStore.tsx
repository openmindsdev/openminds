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
  Rust: "#FF5500",
  Go: "#06B6D4",
  TypeScript: "#3B82F6",
  JavaScript: "#EAB308",
  Python: "#10B981",
  Zig: "#F59E0B",
};

export default function SpatialStore({ repos }: { repos: Repository[] }) {
  const [selectedId, setSelectedId] = useState<number>(repos.at(0)?.id ?? 0);
  const [activeCat, setActiveCat] = useState("all");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const filtered = repos.filter((repo) => {
    const matchesCat = activeCat === "all" || repo.category === activeCat;
    const text = `${repo.name} ${repo.description ?? ""} ${repo.language ?? ""}`.toLowerCase();
    return matchesCat && text.includes(query.toLowerCase());
  });

  const activeRepo =
    filtered.find((r) => r.id === selectedId) || filtered.at(0) || repos.at(0);

  function copyCmd(cmd: string) {
    navigator.clipboard.writeText(cmd);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  return (
    <section id="projects" className="max-w-7xl mx-auto px-3 sm:px-6 py-10">
      {/* Top Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 mb-6 border-b border-[var(--border-line)]">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          {[
            { id: "all", label: "ALL_MODULES" },
            { id: "core", label: "CORE_INFRA" },
            { id: "cli", label: "CLI_TOOLS" },
            { id: "ui", label: "UI_PRIMITIVES" },
          ].map((tab) => {
            const active = activeCat === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveCat(tab.id)}
                className={`px-3 py-1.5 rounded-md border transition-all cursor-pointer active:translate-y-[1px] ${
                  active
                    ? "bg-[var(--accent)] text-white border-[var(--accent)] font-semibold"
                    : "bg-[var(--bg-surface)] text-[var(--ink-muted)] border-[var(--border-line)] hover:border-[var(--border-strong)] hover:text-[var(--ink-main)]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="FILTER REGISTRY..."
          className="bg-[var(--bg-surface)] border border-[var(--border-line)] rounded-md px-3.5 py-1.5 font-mono text-xs min-w-[260px] focus:outline-none focus:border-[var(--accent)]"
        />
      </div>

      {/* Split Hardware Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 Columns: Modular Cartridge Rack */}
        <div className="lg:col-span-7 space-y-3">
          {filtered.length === 0 ? (
            <div className="p-12 border border-[var(--border-line)] rounded-xl bg-[var(--bg-surface)] text-center font-mono text-xs text-[var(--ink-muted)]">
              NO MODULES MATCH QUERY
            </div>
          ) : (
            filtered.map((repo, idx) => {
              const isSelected = activeRepo?.id === repo.id;
              const langColor = (repo.language && LANG_COLORS[repo.language]) || "#8E95A5";

              return (
                <div
                  key={repo.id}
                  onClick={() => {
                    setSelectedId(repo.id);
                    setMobileDrawerOpen(true);
                  }}
                  className={`group p-4 sm:p-5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${
                    isSelected
                      ? "bg-[var(--bg-surface)] border-[var(--accent)] shadow-[0_0_0_1px_var(--accent)]"
                      : "bg-[var(--bg-surface)]/70 border-[var(--border-line)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div
                      className={`w-12 h-12 rounded-lg border flex flex-col items-center justify-center font-mono shrink-0 transition-transform duration-300 group-hover:rotate-6 ${
                        isSelected
                          ? "bg-[var(--accent)] text-white border-[var(--accent)]"
                          : "bg-[var(--bg-elevated)] text-[var(--ink-main)] border-[var(--border-line)]"
                      }`}
                    >
                      <span className="text-[9px] opacity-75">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="text-sm font-bold">
                        {repo.name.slice(0, 2).toUpperCase()}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h3 className="font-display font-bold text-lg tracking-tight">
                          @openminds/{repo.name}
                        </h3>
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--ink-muted)]">
                          {repo.latest_release || "v1.0.0"}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--ink-muted)] truncate mt-1">
                        {repo.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 font-mono text-xs">
                    <span className="hidden sm:inline-flex items-center gap-1.5 text-[var(--ink-muted)]">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: langColor }}
                      />
                      {repo.language || "Multi"}
                    </span>
                    <span className="text-[var(--ink-main)] font-semibold">
                      ★ {repo.stars.toLocaleString()}
                    </span>
                    <span className={isSelected ? "text-[var(--accent)]" : "text-[var(--ink-muted)]"}>
                      {isSelected ? "●" : "○"}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right 5 Columns: Sticky on Desktop, Instant Slide-Up Drawer on Mobile */}
        {activeRepo && (
          <div
            className={`${
              mobileDrawerOpen
                ? "fixed inset-0 z-50 flex items-end bg-black/60 backdrop-blur-xs lg:static lg:inset-auto lg:z-auto lg:block lg:bg-transparent lg:backdrop-blur-none"
                : "hidden lg:block"
            } lg:col-span-5 lg:sticky lg:top-28`}
            onClick={() => setMobileDrawerOpen(false)}
          >
            <aside
              onClick={(e) => e.stopPropagation()}
              className="w-full max-h-[85vh] overflow-y-auto rounded-t-2xl lg:rounded-xl border-t-2 lg:border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl lg:shadow-none"
            >
              <div className="px-4 py-3 bg-[var(--bg-elevated)] border-b border-[var(--border-line)] flex items-center justify-between font-mono text-[10px]">
                <span className="font-semibold text-[var(--accent)]">
                  INSPECTOR // {activeRepo.slug.toUpperCase()}
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-[var(--ink-muted)]">{activeRepo.license || "MIT"}</span>
                  <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="lg:hidden px-2 py-0.5 rounded bg-[var(--ink-main)] text-[var(--bg-canvas)] font-bold"
                  >
                    CLOSE ✕
                  </button>
                </div>
              </div>

              <div className="p-6">
                <h2 className="font-display text-2xl font-bold tracking-tight mb-2">
                  {activeRepo.name}
                </h2>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed mb-6">
                  {activeRepo.description}
                </p>

                <div className="mb-5 p-3.5 rounded-lg border border-[var(--border-line)] bg-[var(--bg-canvas)]">
                  <div className="flex items-center justify-between font-mono text-[10px] text-[var(--ink-muted)] mb-1.5">
                    <span>SUBDOMAIN DEPLOYMENT</span>
                    <span className="text-[var(--status-ok)]">● LIVE MESH</span>
                  </div>
                  <div className="font-mono text-xs font-semibold truncate">
                    https://{activeRepo.subdomain || `${activeRepo.slug}.openminds.dev`}
                  </div>
                </div>

                {activeRepo.install_cmd && (
                  <div className="mb-6">
                    <div className="font-mono text-[10px] text-[var(--ink-muted)] mb-1.5">
                      INSTALL COMMAND
                    </div>
                    <div className="flex items-center justify-between bg-[var(--bg-canvas)] border border-[var(--border-line)] rounded-lg px-3.5 py-2.5 font-mono text-xs">
                      <code className="truncate pr-2">
                        <span className="text-[var(--accent)]">$ </span>
                        {activeRepo.install_cmd}
                      </code>
                      <button
                        type="button"
                        onClick={() => copyCmd(activeRepo.install_cmd!)}
                        className="px-2 py-0.5 rounded bg-[var(--bg-elevated)] hover:bg-[var(--accent)] hover:text-white text-[10px] font-semibold uppercase cursor-pointer transition-colors shrink-0"
                      >
                        {copied ? "COPIED" : "COPY"}
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2 mb-6 font-mono text-center">
                  <div className="p-2.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-line)]">
                    <div className="text-[10px] text-[var(--ink-muted)]">STARS</div>
                    <div className="text-sm font-bold mt-0.5">{activeRepo.stars.toLocaleString()}</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-line)]">
                    <div className="text-[10px] text-[var(--ink-muted)]">FORKS</div>
                    <div className="text-sm font-bold mt-0.5">{activeRepo.forks}</div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-line)]">
                    <div className="text-[10px] text-[var(--ink-muted)]">ISSUES</div>
                    <div className="text-sm font-bold mt-0.5">{activeRepo.open_issues}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                  <a
                    href={`https://${activeRepo.subdomain || `${activeRepo.slug}.openminds.dev`}`}
                    target="_blank"
                    rel="noreferrer"
                    className="py-3 px-4 rounded-lg text-center font-semibold bg-[var(--accent)] text-white hover:opacity-90 transition-opacity"
                  >
                    LAUNCH APP ↗
                  </a>
                  <Link
                    href={`/projects/${activeRepo.slug}`}
                    className="py-3 px-4 rounded-lg text-center font-semibold border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:bg-[var(--ink-main)] hover:text-[var(--bg-canvas)] transition-colors"
                  >
                    SOURCE & DOCS →
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
