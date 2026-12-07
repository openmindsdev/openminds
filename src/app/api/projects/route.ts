import { NextResponse } from "next/server";
import { getReposCollection } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { repoUrl, category, subdomain, installCmd } = await req.json();

    const match = String(repoUrl || "").trim().match(/github\.com\/([^/]+)\/([^/]+?)(?:\.git|\/|$)/i);
    if (!match) {
      return NextResponse.json({ error: "Enter a valid public GitHub repository URL." }, { status: 400 });
    }

    const [, owner, repoName] = match;

    const ghRes = await fetch(`https://github.com{owner}/${repoName}`, {
      headers: { Accept: "application/vnd.github+json" },
    });

    if (!ghRes.ok) {
      return NextResponse.json({ error: "Could not find that public repository on GitHub." }, { status: 404 });
    }

    const ghData = await ghRes.json();
    const col = await getReposCollection();

    const initialStatus = "pending";
    const slug = repoName.toLowerCase().replace(/[^a-z0-9-]/g, "-");
    const cleanSubdomain = subdomain?.trim()
      ? subdomain.trim().replace(/^https?:\/\//, "")
      : `${slug}.openminds.dev`;

    await col.updateOne(
      { github_id: ghData.id },
      {
        $setOnInsert: {
          github_id: ghData.id,
          slug,
          name: ghData.name,
          description: ghData.description || "Open-source project submitted to OpenMinds.",
          category: category || "core",
          language: ghData.language || "Multi",
          license: ghData.license?.spdx_id || "MIT",
          stars: ghData.stargazers_count || 0,
          forks: ghData.forks_count || 0,
          open_issues: ghData.open_issues_count || 0,
          repo_url: ghData.html_url,
          subdomain: cleanSubdomain,
          install_cmd: installCmd?.trim() || null,
          latest_release: "v1.0.0",
          is_featured: false,
          status: initialStatus,
          created_at: new Date(),
        },
      },
      { upsert: true }
    );

    return NextResponse.json({ status: initialStatus, slug }, { status: 201 });
  } catch (err) {
    console.error("Submit repo error:", err);
    return NextResponse.json({ error: "Failed to submit repository." }, { status: 500 });
  }
}
