import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET() {
  try {
    const org = process.env.GITHUB_ORG || "openminds";
    const ghToken = process.env.GITHUB_ADMIN_TOKEN;

    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
    };
    if (ghToken) {
      headers.Authorization = `Bearer ${ghToken}`;
    }

    // Fetch public repositories from your GitHub Organization (or user account fallback)
    let res = await fetch(`https://github.com{org}/repos?per_page=100&type=public`, {
      headers,
      cache: "no-store",
    });

    if (!res.ok) {
      res = await fetch(`https://github.com{org}/repos?per_page=100&type=public`, {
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
    let synced = 0;

    for (const r of repos) {
      if (r.private) continue;

      const slug = String(r.name).toLowerCase().replace(/[^a-z0-9-]/g, "-");
      const subdomain = r.homepage
        ? String(r.homepage).replace(/^https?:\/\//, "").replace(/\/$/, "")
        : `${slug}.openminds.dev`;

      await sql`
        INSERT INTO repositories (
          github_id, slug, name, description, category, language, license,
          stars, forks, open_issues, repo_url, subdomain, status, updated_at
        )
        VALUES (
          ${r.id},
          ${slug},
          ${r.name},
          ${r.description || "Official OpenMinds open-source repository."},
          'core',
          ${r.language || "Multi"},
          ${r.license?.spdx_id || "MIT"},
          ${r.stargazers_count || 0},
          ${r.forks_count || 0},
          ${r.open_issues_count || 0},
          ${r.html_url},
          ${subdomain},
          'approved',
          NOW()
        )
        ON CONFLICT (github_id) DO UPDATE SET
          description = COALESCE(EXCLUDED.description, repositories.description),
          language = EXCLUDED.language,
          stars = EXCLUDED.stars,
          forks = EXCLUDED.forks,
          open_issues = EXCLUDED.open_issues,
          repo_url = EXCLUDED.repo_url,
          updated_at = NOW()
      `;
      synced++;
    }

    return NextResponse.json({ ok: true, org, synced });
  } catch (err) {
    console.error("GitHub sync error:", err);
    return NextResponse.json({ error: "Failed to sync GitHub repos." }, { status: 500 });
  }
}
