import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { sql } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "You must be signed in to submit a project." }, { status: 401 });
    }

    const { repoUrl, category, subdomain, installCmd } = await req.json();

    // Extract owner/repo from GitHub URL (e.g., https://github.com)
    const match = String(repoUrl || "").trim().match(/github\.com\/([^/]+)\/([^/]+?)(?:\.git|\/|$)/i);
    if (!match) {
      return NextResponse.json({ error: "Enter a valid public GitHub repository URL." }, { status: 400 });
    }

    const [, owner, repoName] = match;

    // Fetch live metadata from GitHub REST API
    const ghRes = await fetch(`https://github.com{owner}/${repoName}`, {
      headers: { Accept: "application/vnd.github+json" },
    });

    if (!ghRes.ok) {
      return NextResponse.json({ error: "Could not find that public repository on GitHub." }, { status: 404 });
    }

    const ghData = await ghRes.json();

    // Look up submitting user & check if they are an admin
    const userRows = await sql`
      SELECT id, role FROM users WHERE email = ${session.user.email} LIMIT 1
    `;
    const dbUser = userRows.at(0);
    const initialStatus = dbUser?.role === "admin" ? "approved" : "pending";

    const slug = repoName.toLowerCase().replace(/[^a-z0-9-]/g, "-");
    const cleanSubdomain = subdomain?.trim()
      ? subdomain.trim().replace(/^https?:\/\//, "")
      : `${slug}.openminds.dev`;

    await sql`
      INSERT INTO repositories (
        github_id, slug, name, description, category, language, license,
        stars, forks, open_issues, repo_url, subdomain, install_cmd,
        latest_release, is_featured, status, submitted_by
      )
      VALUES (
        ${ghData.id},
        ${slug},
        ${ghData.name},
        ${ghData.description || "Open-source project submitted to OpenMinds."},
        ${category || "core"},
        ${ghData.language || "Multi"},
        ${ghData.license?.spdx_id || "MIT"},
        ${ghData.stargazers_count || 0},
        ${ghData.forks_count || 0},
        ${ghData.open_issues_count || 0},
        ${ghData.html_url},
        ${cleanSubdomain},
        ${installCmd?.trim() || null},
        'v1.0.0',
        false,
        ${initialStatus},
        ${dbUser?.id || null}
      )
      ON CONFLICT (github_id) DO NOTHING
    `;

    return NextResponse.json({ status: initialStatus, slug }, { status: 201 });
  } catch (err) {
    console.error("Submit repo error:", err);
    return NextResponse.json({ error: "Failed to submit repository." }, { status: 500 });
  }
}
