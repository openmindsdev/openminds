import Link from "next/link";
import { getReposCollection } from "@/lib/db";
import AdminConsole, { AdminRepo } from "@/components/AdminConsole";
import VoxelCore from "@/components/VoxelCore";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const col = await getReposCollection();
  const docs = await col.find({}).sort({ status: -1, _id: -1 }).toArray();

  const repos: AdminRepo[] = docs.map((d) => ({
    id: d._id.toString(),
    name: String(d.name ?? ""),
    slug: String(d.slug ?? ""),
    repo_url: String(d.repo_url ?? ""),
    subdomain: d.subdomain ? String(d.subdomain) : null,
    category: String(d.category ?? "core"),
    status: String(d.status ?? "pending"),
    is_featured: Boolean(d.is_featured),
    stars: Number(d.stars ?? 0),
  }));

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
