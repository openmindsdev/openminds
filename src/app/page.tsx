import Link from "next/link";
import { auth, signOut } from "@/auth";
import { sql } from "@/lib/db";
import HardwareNavbar from "@/components/HardwareNavbar";
import VoxelCore from "@/components/VoxelCore";
import SpatialStore, { Repository } from "@/components/SpatialStore";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await auth();

  const repos = (await sql`
    SELECT id, slug, name, description, category, language, license,
           stars, forks, open_issues, repo_url, subdomain, install_cmd, latest_release
    FROM repositories
    WHERE status = 'approved' AND is_featured = true
    ORDER BY stars DESC
    LIMIT 6
  `) as Repository[];

  const statsRows = await sql`
    SELECT COUNT(*)::int AS total_repos, COALESCE(SUM(stars), 0)::int AS total_stars
    FROM repositories
    WHERE status = 'approved'
  `;

  const totalRepos = statsRows.at(0)?.total_repos ?? repos.length;
  const totalStars = statsRows.at(0)?.total_stars ?? 0;

  async function handleSignOut() {
    "use server";
    await signOut({ redirectTo: "/" });
  }

  return (
    <div className="min-h-screen flex flex-col relative">
      <VoxelCore />

      <HardwareNavbar
        userName={session?.user?.name || session?.user?.email}
        repoCount={totalRepos}
        signOutAction={handleSignOut}
      />
      {/* Hero Stage */}
      <section className="relative z-10 border-b border-[var(--border-strong)]">
        <div className="max-w-7xl mx-auto px-6 py-16 md:py-24">
          <div className="max-w-3xl bg-[var(--bg-canvas)]/75 backdrop-blur-sm border border-[var(--border-strong)] p-8 sm:p-12">
            <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-widest text-[var(--ink-muted)] mb-6">
              <span className="px-2 py-0.5 bg-[var(--accent)] text-white font-bold">
                TECHMINDS
              </span>
              <span>OPEN SOURCE PACKAGE & APP STORE</span>
            </div>

            <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight leading-[1.02] mb-6">
              The open-source store for{" "}
              <span className="text-[var(--accent)]">shippable</span> software.
            </h1>

            <p className="text-sm sm:text-base text-[var(--ink-muted)] max-w-xl leading-relaxed mb-8">
              Discover, install, and launch open-source packages built by TechMinds. Every project ships with source inspection, CLI install commands, and live deployments at{" "}
              <span className="font-mono text-xs px-1.5 py-0.5 bg-[var(--bg-surface)] border border-[var(--border-line)] text-[var(--ink-main)]">
                *.openminds.dev
              </span>.
            </p>

            <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
              <Link
                href="/store"
                className="px-6 py-3.5 uppercase font-semibold bg-[var(--ink-main)] text-[var(--bg-canvas)] hover:bg-[var(--accent)] hover:text-white transition-colors"
              >
                EXPLORE ALL {totalRepos} PACKAGES →
              </Link>
              <Link
                href="/submit"
                className="px-6 py-3.5 uppercase border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                SUBMIT A REPO
              </Link>
            </div>

            <div className="mt-10 pt-6 border-t border-[var(--border-line)] grid grid-cols-3 gap-6 max-w-md font-mono">
              <div>
                <div className="text-[10px] text-[var(--ink-muted)]">PACKAGES</div>
                <div className="text-xl font-bold">{totalRepos}</div>
              </div>
              <div>
                <div className="text-[10px] text-[var(--ink-muted)]">STARS</div>
                <div className="text-xl font-bold">{totalStars.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-[10px] text-[var(--ink-muted)]">SUBDOMAINS</div>
                <div className="text-xl font-bold text-[var(--status-ok)]">ACTIVE</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Curated Featured Releases */}
      <main className="flex-1 relative z-10">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="font-mono text-[10px] text-[var(--accent)] uppercase tracking-widest mb-1">
              SPOTLIGHT // HANDPICKED BY ADMIN
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Featured Releases
            </h2>
          </div>
          <Link
            href="/store"
            className="font-mono text-xs font-bold uppercase text-[var(--accent)] hover:underline"
          >
            VIEW FULL DIRECTORY ({totalRepos}) →
          </Link>
        </div>

        <SpatialStore repos={repos} />
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[var(--border-strong)] bg-[var(--bg-surface)] font-mono text-[11px] text-[var(--ink-muted)]">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-[var(--accent)]" />
            <span className="text-[var(--ink-main)] font-semibold">OPENMINDS</span>
            <span>// TECHMINDS OPEN SOURCE REGISTRY</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/store" className="hover:text-[var(--ink-main)]">STORE</Link>
            <Link href="/submit" className="hover:text-[var(--ink-main)]">PUBLISH</Link>
            <Link href="/admin" className="hover:text-[var(--ink-main)]">ADMIN</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
