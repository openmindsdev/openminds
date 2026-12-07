import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getReposCollection } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { id, action } = await req.json();
    const col = await getReposCollection();
    const filter = { _id: new ObjectId(String(id)) };

    if (action === "reject") {
      await col.deleteOne(filter);
      return NextResponse.json({ ok: true });
    }

    if (action === "toggle_featured") {
      const repo = await col.findOne(filter);
      if (!repo) {
        return NextResponse.json({ error: "Repo not found" }, { status: 404 });
      }
      await col.updateOne(filter, { $set: { is_featured: !repo.is_featured } });
      return NextResponse.json({ ok: true });
    }

    if (action === "approve") {
      const repo = await col.findOne(filter);
      if (!repo) {
        return NextResponse.json({ error: "Repo not found" }, { status: 404 });
      }

      let finalRepoUrl = repo.repo_url;
      const match = String(repo.repo_url).match(/github\.com\/([^/]+)\/([^/]+?)(?:\.git|\/|$)/i);
      const ghToken = process.env.GITHUB_ADMIN_TOKEN;
      const targetOrg = process.env.GITHUB_ORG || "openmindsdev";

      if (match && ghToken && match.at(1)?.toLowerCase() !== targetOrg.toLowerCase()) {
        const [, owner, repoName] = match;
        const forkRes = await fetch(`https://github.com{owner}/${repoName}/forks`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${ghToken}`,
            Accept: "application/vnd.github+json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ organization: targetOrg }),
        });

        if (forkRes.ok) {
          const forkData = await forkRes.json();
          finalRepoUrl = forkData.html_url || `https://github.com{targetOrg}/${repoName}`;
        }
      }

      await col.updateOne(filter, {
        $set: { status: "approved", repo_url: finalRepoUrl },
      });

      return NextResponse.json({ ok: true, repoUrl: finalRepoUrl });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err) {
    console.error("Admin action error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
