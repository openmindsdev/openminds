import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { sql } from "@/lib/db";
import AdminConsole, { AdminRepo } from "@/components/AdminConsole";
import VoxelCore from "@/components/VoxelCore";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user?.email) redirect("/auth");

  const userRows = await sql`
    SELECT role FROM users WHERE email = ${session.user.email} LIMIT 1
  `;

  if (userRows.at(0)?.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 font-mono text-center">
        <div className="max-w-md p-8 rounded-2xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)]">
          <div className="text-[var(--accent)] font-bold text-xs mb-2">ERR // 403_FORBIDDEN</div>
          <h1 className="font-display text-2xl font-bold mb-3">Admin Clearance Required</h1>
          <p className="text-xs text-[var(--ink-muted)] mb-6">
            Your account ({session.user.email}) currently has <span className="text-[var(--ink-main)]">member</span> privileges.
          </p>
          <Link href="/" className="px-5 py-2.5 rounded-xl bg-[var(--ink-main)] text-[var(--bg-canvas)] text-xs font-bold">
            ← RETURN HOME
          </Link>
        </div>
      </div>
    );
  }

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
