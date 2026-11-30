import { auth, signOut } from "@/auth";
import { sql } from "@/lib/db";
import HardwareNavbar from "@/components/HardwareNavbar";
import VoxelCore from "@/components/VoxelCore";
import SpatialStore, { Repository } from "@/components/SpatialStore";

export const dynamic = "force-dynamic";

export default async function StorePage() {
  const session = await auth();

  const repos = (await sql`
    SELECT id, slug, name, description, category, language, license,
           stars, forks, open_issues, repo_url, subdomain, install_cmd, latest_release
    FROM repositories
    WHERE status = 'approved'
    ORDER BY is_featured DESC, stars DESC
  `) as Repository[];

  async function handleSignOut() {
    "use server";
    await signOut({ redirectTo: "/" });
  }

  return (
    <div className="min-h-screen flex flex-col relative">
      <VoxelCore />

      <HardwareNavbar
        userName={session?.user?.name || session?.user?.email}
        repoCount={repos.length}
        signOutAction={handleSignOut}
      />

      <main className="flex-1 relative z-10">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-8">
          <div className="font-mono text-[11px] text-[var(--accent)] uppercase tracking-wider mb-1">
            FULL REGISTRY INDEX // {repos.length} PACKAGES
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            All OpenMinds Software
          </h1>
        </div>

        <SpatialStore repos={repos} />
      </main>
    </div>
  );
}
