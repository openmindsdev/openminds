import Link from "next/link";
import { notFound } from "next/navigation";
import { auth, signOut } from "@/auth";
import { sql } from "@/lib/db";
import HardwareNavbar from "@/components/HardwareNavbar";
import VoxelCore from "@/components/VoxelCore";
import { Repository } from "@/components/SpatialStore";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await auth();

  const rows = (await sql`
    SELECT id, slug, name, description, category, language, license,
           stars, forks, open_issues, repo_url, subdomain, install_cmd, latest_release
    FROM repositories
    WHERE slug = ${slug} AND status = 'approved'
    LIMIT 1
  `) as Repository[];

  const repo = rows.at(0);
  if (!repo) notFound();

  const countRows = await sql`SELECT COUNT(*)::int AS count FROM repositories WHERE status = 'approved'`;
  const repoCount = countRows.at(0)?.count ?? 0;

  async function handleSignOut() {
    "use server";
    await signOut({ redirectTo: "/" });
  }
  return (
    <div className="min-h-screen flex flex-col relative">
      <VoxelCore />

      <HardwareNavbar
        userName={session?.user?.name || session?.user?.email}
        repoCount={repoCount}
        signOutAction={handleSignOut}
      />

      <main className="flex-1 relative z-10 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10">
        {/* Back Breadcrumb */}
        <div className="mb-6 flex items-center justify-between font-mono text-xs">
          <Link
            href="/"
            className="px-3.5 py-2 rounded-xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent)] transition-colors"
          >
            ← BACK TO STORE
          </Link>
          <span className="text-[var(--ink-muted)]">
            MODULE // {repo.category.toUpperCase()}
          </span>
        </div>

        {/* Main Spec Chassis */}
        <div className="rounded-2xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="px-6 py-3 bg-[var(--bg-elevated)] border-b border-[var(--border-line)] flex items-center justify-between font-mono text-[11px]">
            <span className="text-[var(--accent)] font-bold">
              @openminds/{repo.slug}
            </span>
            <span>{repo.latest_release || "v1.0.0"} • {repo.license || "MIT"}</span>
          </div>

          <div className="p-6 sm:p-10">
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight mb-4">
              {repo.name}
            </h1>
            <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed max-w-2xl mb-8">
              {repo.description}
            </p>

            {/* Primary Actions */}
            <div className="flex flex-wrap gap-3 font-mono text-xs mb-10">
              {repo.subdomain && (
                <a
                  href={`https://${repo.subdomain}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-6 py-3.5 rounded-xl font-bold bg-[var(--accent)] text-white hover:opacity-90 transition-opacity"
                >
                  LAUNCH {repo.subdomain.toUpperCase()} ↗
                </a>
              )}
              <a
                href={repo.repo_url}
                target="_blank"
                rel="noreferrer"
                className="px-6 py-3.5 rounded-xl font-bold border-2 border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:bg-[var(--ink-main)] hover:text-[var(--bg-canvas)] transition-colors"
              >
                VIEW ON GITHUB ↗
              </a>
            </div>

            {/* Install & Subdomain Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {repo.install_cmd && (
                <div className="p-4 rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)]">
                  <div className="font-mono text-[10px] text-[var(--ink-muted)] mb-2">
                    CLI INSTALL
                  </div>
                  <code className="font-mono text-xs block">
                    <span className="text-[var(--accent)]">$ </span>
                    {repo.install_cmd}
                  </code>
                </div>
              )}

              <div className="p-4 rounded-xl border border-[var(--border-line)] bg-[var(--bg-canvas)]">
                <div className="font-mono text-[10px] text-[var(--ink-muted)] mb-2">
                  LIVE ENDPOINT
                </div>
                <div className="font-mono text-xs font-semibold">
                  https://{repo.subdomain || `${repo.slug}.openminds.dev`}
                </div>
              </div>
            </div>

            {/* Telemetry Stats */}
            <div className="grid grid-cols-4 gap-3 font-mono text-center">
              <div className="p-3.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-line)]">
                <div className="text-[10px] text-[var(--ink-muted)]">STACK</div>
                <div className="text-sm font-bold mt-1">{repo.language || "Multi"}</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-line)]">
                <div className="text-[10px] text-[var(--ink-muted)]">STARS</div>
                <div className="text-sm font-bold mt-1">{repo.stars.toLocaleString()}</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-line)]">
                <div className="text-[10px] text-[var(--ink-muted)]">FORKS</div>
                <div className="text-sm font-bold mt-1">{repo.forks}</div>
              </div>
              <div className="p-3.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-line)]">
                <div className="text-[10px] text-[var(--ink-muted)]">ISSUES</div>
                <div className="text-sm font-bold mt-1">{repo.open_issues}</div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
