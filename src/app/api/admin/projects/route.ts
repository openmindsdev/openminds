import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { sql } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify caller is an admin
    const adminRows = await sql`
      SELECT role FROM users WHERE email = ${session.user.email} LIMIT 1
    `;
    if (adminRows.at(0)?.role !== "admin") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const { id, action } = await req.json();

    if (action === "reject") {
      await sql`DELETE FROM repositories WHERE id = ${id}`;
      return NextResponse.json({ ok: true });
    }

    if (action === "toggle_featured") {
      await sql`
        UPDATE repositories
        SET is_featured = NOT is_featured
        WHERE id = ${id}
      `;
      return NextResponse.json({ ok: true });
    }

    if (action === "approve") {
      const repoRows = await sql`
        SELECT repo_url FROM repositories WHERE id = ${id} LIMIT 1
      `;
      const repo = repoRows.at(0);
      if (!repo) {
        return NextResponse.json({ error: "Repo not found" }, { status: 404 });
      }

      let finalRepoUrl = repo.repo_url;
      const match = String(repo.repo_url).match(/github\.com\/([^/]+)\/([^/]+?)(?:\.git|\/|$)/i);
      const ghToken = process.env.GITHUB_ADMIN_TOKEN;
      const targetOrg = process.env.GITHUB_ORG || "openminds";

      // If GITHUB_ADMIN_TOKEN is set and repo isn't already in targetOrg, auto-fork it!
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

      await sql`
        UPDATE repositories
        SET status = 'approved', repo_url = ${finalRepoUrl}
        WHERE id = ${id}
      `;

      return NextResponse.json({ ok: true, repoUrl: finalRepoUrl });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err) {
    console.error("Admin action error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
