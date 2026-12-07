import Link from "next/link";
import { sql } from "@/lib/db";
import AdminConsole, { AdminRepo } from "@/components/AdminConsole";
import VoxelCore from "@/components/VoxelCore";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const repos = (await sql`
    SELECT id, name, slug, repo_url, subdomain, category, status, is_featured, stars
    FROM repositories
    ORDER BY status DESC, id DESC
  `) as AdminRepo[];

  return (
    <div className="min-h-screen flex flex-col relative">
      <VoxelCore />

      <header className="relative z-20 border-b-2 border-[var(--border-strong)] bg-[var(--bg-canvas)]/90 backdrop-blur-md px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between font-mono text-xs">
          <Link href="/" className="font-bold hover:text-[var(--accent)]">
            ← BACK TO STORE
          </Link>
          <span className="text-[var(--accent)] font-bold">ADMIN // CONTROL DECK</span>
        </div>
      </header>

      <main className="flex-1 relative z-10 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10">
        <AdminConsole repos={repos} />
      </main>
    </div>
  );
}
