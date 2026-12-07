import { NextResponse } from "next/server";
import { getReposCollection } from "@/lib/db";

export async function GET() {
  try {
    const org = process.env.GITHUB_ORG || "openmindsdev";
    const ghToken = process.env.GITHUB_ADMIN_TOKEN;

    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
    };
    if (ghToken) {
      headers.Authorization = `Bearer ${ghToken}`;
    }

    let res = await fetch(`https://api.github.com/orgs/openmindsdev/repos?per_page=100&type=public`, {
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      res = await fetch(`https://api.github.com/orgs/openmindsdev/repos?per_page=100&type=public`, {
        headers,
        cache: "no-store",
      });
    }

    if (!res.ok) {
      return NextResponse.json(
        { error: `GitHub API returned ${res.status} for '${org}'.` },
        { status: res.status }
      );
    }

    const repos = await res.json();
    const col = await getReposCollection();
    let synced = 0;

    for (const r of repos) {
      if (r.private) continue;

      const slug = String(r.name).toLowerCase().replace(/[^a-z0-9-]/g, "-");
      const subdomain = r.homepage
        ? String(r.homepage).replace(/^https?:\/\//, "").replace(/\/$/, "")
        : `${slug}.openminds.dev`;

      await col.updateOne(
        { github_id: r.id },
        {
          $set: {
            description: r.description || "Official OpenMinds open-source repository.",
            language: r.language || "Multi",
            stars: r.stargazers_count || 0,
            forks: r.forks_count || 0,
            open_issues: r.open_issues_count || 0,
            repo_url: r.html_url,
            updated_at: new Date(),
          },
          $setOnInsert: {
            github_id: r.id,
            slug,
            name: r.name,
            category: "core",
            license: r.license?.spdx_id || "MIT",
            subdomain,
            install_cmd: null,
            latest_release: "v1.0.0",
            is_featured: false,
            status: "approved",
            created_at: new Date(),
          },
        },
        { upsert: true }
      );
      synced++;
    }

    return NextResponse.json({ ok: true, org, synced });
  } catch (err) {
    console.error("GitHub sync error:", err);
    return NextResponse.json({ error: "Failed to sync GitHub repos." }, { status: 500 });
  }
}
