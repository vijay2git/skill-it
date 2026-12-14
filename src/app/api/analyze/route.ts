import { NextRequest, NextResponse } from "next/server";
import { parseRepoUrl, validateBranch, validateDirectoryExists, getRepoInfo, GitHubApiError } from "@/lib/github";
import { analyzeRepository } from "@/lib/analyzer";

export async function POST(request: NextRequest) {
  let body: { url?: string; branch?: string; subdirectory?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { url, branch, subdirectory } = body;
  if (!url || typeof url !== "string") {
    return NextResponse.json({ error: "Repository URL is required" }, { status: 400 });
  }

  const parsed = parseRepoUrl(url.trim());
  if (!parsed) {
    return NextResponse.json(
      { error: "Invalid GitHub repository URL. Expected format: https://github.com/owner/repo" },
      { status: 400 }
    );
  }

  const resolvedBranch = branch && typeof branch === "string" ? branch.trim() : "";

  try {
    const repoInfo = await getRepoInfo(parsed.owner, parsed.repo);
    const targetBranch = resolvedBranch || repoInfo.defaultBranch;

    if (resolvedBranch && resolvedBranch !== repoInfo.defaultBranch) {
      const branchExists = await validateBranch(parsed.owner, parsed.repo, resolvedBranch);
      if (!branchExists) {
        return NextResponse.json(
          { error: `Branch "${resolvedBranch}" not found in ${parsed.owner}/${parsed.repo}` },
          { status: 404 }
        );
      }
    }

    if (subdirectory) {
      const subdirValidation = await validateDirectoryExists(
        parsed.owner,
        parsed.repo,
        resolvedBranch,
        subdirectory
      );
      if (!subdirValidation.valid) {
        return NextResponse.json(
          { error: `Subdirectory validation failed: ${subdirValidation.message}` },
          { status: 400 }
        );
      }
    }

    const analysis = await analyzeRepository(
      parsed.owner,
      parsed.repo,
      targetBranch,
      subdirectory
    );

    return NextResponse.json({ analysis });
  } catch (error) {
    if (error instanceof GitHubApiError) {
      return NextResponse.json(
        { error: error.message, code: error.code, recoverable: error.recoverable },
        { status: error.status === 404 ? 404 : error.status === 403 ? 403 : 502 }
      );
    }

    const message = error instanceof Error ? error.message : "Analysis failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
