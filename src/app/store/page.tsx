import { getReposCollection } from "@/lib/db";
import HardwareNavbar from "@/components/HardwareNavbar";
import VoxelCore from "@/components/VoxelCore";
import SpatialStore, { Repository } from "@/components/SpatialStore";

export const dynamic = "force-dynamic";

export default async function StorePage() {
  const col = await getReposCollection();
  const docs = await col
    .find({ status: "approved" })
    .sort({ is_featured: -1, stars: -1 })
    .toArray();

  const repos = docs.map((d) => ({
    ...d,
    id: d._id.toString(),
    _id: undefined,
  })) as unknown as Repository[];

  return (
    <div className="min-h-screen flex flex-col relative">
      <VoxelCore />

      <HardwareNavbar repoCount={repos.length} />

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
