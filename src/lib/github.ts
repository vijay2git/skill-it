// GitHub API client for repository analysis
// Treats repository content as untrusted input
// No repository scripts are ever executed

const GITHUB_API_BASE = "https://api.github.com";
const GITHUB_RAW_BASE = "https://raw.githubusercontent.com";

export interface RepoInfo {
  owner: string;
  repo: string;
  branch: string;
  defaultBranch: string;
  description: string | null;
  language: string | null;
  size: number;
  stars: number;
  forks: number;
  topics: string[];
  license: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FileNode {
  path: string;
  type: "blob" | "tree";
  size: number;
}

export interface ManifestData {
  type: string;
  path: string;
  name?: string;
  version?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  scripts?: Record<string, string>;
  raw: string;
}

export interface AnalysisError {
  code: string;
  message: string;
  recoverable: boolean;
}

export class GitHubApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code: string = "GITHUB_API_ERROR",
    public recoverable: boolean = false
  ) {
    super(message);
    this.name = "GitHubApiError";
  }
}

function getHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "SKILL-IT-Analyzer/1.0",
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  return headers;
}

async function githubFetch<T>(path: string): Promise<T> {
  const response = await fetch(`${GITHUB_API_BASE}${path}`, {
    headers: getHeaders(),
    next: { revalidate: 300 },
  });

  if (!response.ok) {
    const body = await response.text();
    let message = `GitHub API error: ${response.status}`;
    try {
      const json = JSON.parse(body) as { message?: string };
      if (json.message) message = json.message;
    } catch {
      // keep default message
    }

    if (response.status === 404) {
      throw new GitHubApiError(404, "Repository or resource not found. Check the URL and branch.", "NOT_FOUND", false);
    }
    if (response.status === 403) {
      const isRateLimit = response.headers.get("X-RateLimit-Remaining") === "0";
      throw new GitHubApiError(
        403,
        isRateLimit
          ? "GitHub API rate limit exceeded. Set GITHUB_TOKEN or try again later."
          : "Access forbidden. The repository may be private.",
        isRateLimit ? "RATE_LIMIT" : "FORBIDDEN",
        isRateLimit
      );
    }
    if (response.status >= 500) {
      throw new GitHubApiError(response.status, "GitHub API is unavailable. Try again later.", "SERVER_ERROR", true);
    }
    throw new GitHubApiError(response.status, message, "API_ERROR", false);
  }

  return response.json() as Promise<T>;
}

export function parseRepoUrl(url: string): { owner: string; repo: string } | null {
  const match = url.match(/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+?)(?:\.git)?\/?$/);
  if (!match) return null;
  return { owner: match[1], repo: match[2] };
}

export async function getRepoInfo(owner: string, repo: string): Promise<RepoInfo> {
  const data = await githubFetch<{
    name: string;
    full_name: string;
    default_branch: string;
    description: string | null;
    language: string | null;
    size: number;
    stargazers_count: number;
    forks_count: number;
    topics?: string[];
    license: { spdx_id: string; name: string } | null;
    created_at: string;
    updated_at: string;
  }>(`/repos/${owner}/${repo}`);

  return {
    owner,
    repo,
    branch: data.default_branch,
    defaultBranch: data.default_branch,
    description: data.description,
    language: data.language,
    size: data.size,
    stars: data.stargazers_count,
    forks: data.forks_count,
    topics: data.topics ?? [],
    license: data.license?.spdx_id === "NOASSERTION" ? data.license.name : data.license?.spdx_id ?? null,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

export async function validateBranch(owner: string, repo: string, branch: string): Promise<boolean> {
  try {
    await githubFetch(`/repos/${owner}/${repo}/branches/${encodeURIComponent(branch)}`);
    return true;
  } catch (error) {
    if (error instanceof GitHubApiError && error.status === 404) return false;
    throw error;
  }
}

export async function getRepoTree(owner: string, repo: string, branch: string): Promise<FileNode[]> {
  const data = await githubFetch<{
    tree: Array<{ path: string; type: "blob" | "tree"; size?: number }>;
    truncated: boolean;
  }>(`/repos/${owner}/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`);

  return data.tree.map((node) => ({
    path: node.path,
    type: node.type,
    size: node.size ?? 0,
  }));
}

export async function getFileContent(
  owner: string,
  repo: string,
  branch: string,
  path: string
): Promise<string | null> {
  const url = `${GITHUB_RAW_BASE}/${owner}/${repo}/${encodeURIComponent(branch)}/${path
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;

  const response = await fetch(url, {
    headers: { "User-Agent": "SKILL-IT-Analyzer/1.0" },
    next: { revalidate: 300 },
  });

  if (!response.ok) return null;

  const MAX_FILE_SIZE = 512 * 1024; // 512KB limit
  const contentLength = Number(response.headers.get("content-length") ?? 0);
  if (contentLength > MAX_FILE_SIZE) return null;

  const text = await response.text();
  if (text.length > MAX_FILE_SIZE) return null;

  return text;
}

export interface DirectoryEntry {
  name: string;
  path: string;
  type: "file" | "dir";
}

export async function getDirectoryContents(
  owner: string,
  repo: string,
  branch: string,
  dir: string = ""
): Promise<DirectoryEntry[]> {
  const data = await githubFetch<DirectoryEntry[]>(
    `/repos/${owner}/${repo}/contents/${dir}?ref=${encodeURIComponent(branch)}`
  );
  return data;
}

export async function validateDirectoryExists(
  owner: string,
  repo: string,
  branch: string,
  directory: string
): Promise<{ valid: boolean; path: string; exists: boolean; message?: string }> {
  const cleanDir = directory.replace(/^\/+|\/+$/g, "");
  if (!cleanDir) {
    return { valid: true, path: "", exists: true };
  }

  // Prevent path traversal via ".." segments
  const segments = cleanDir.split("/");
  if (segments.some((s) => s === ".." || s === ".")) {
    return {
      valid: false,
      path: cleanDir,
      exists: false,
      message: "Directory path contains traversal segments.",
    };
  }

  try {
    const entries = await getDirectoryContents(owner, repo, branch, cleanDir);
    return { valid: true, path: cleanDir.endsWith("/") ? cleanDir.slice(0, -1) : cleanDir, exists: true };
  } catch (error) {
    if (error instanceof GitHubApiError && error.status === 404) {
      return { valid: false, path: cleanDir, exists: false, message: "Directory not found in repository." };
    }
    throw error;
  }
}

export function filterTreeByDirectory(tree: FileNode[], directory: string): FileNode[] {
  const cleanDir = directory.replace(/^\/+|\/+$/g, "");
  if (!cleanDir) return tree;

  const prefix = cleanDir.endsWith("/") ? cleanDir : `${cleanDir}/`;
  const rootManifests = new Set(["package.json", "Cargo.toml", "go.mod", "pyproject.toml", "setup.py", "requirements.txt", "Pipfile", "Gemfile", "pom.xml", "build.gradle", "composer.json"]);

  return tree.filter((node) => {
    if (node.path.startsWith(prefix)) return true;

    // Include relevant root-level manifests when analyzing a subdirectory,
    // since dependency configuration is often declared at repository root.
    const base = node.path.split("/").pop() ?? "";
    return rootManifests.has(base);
  });
}

export const MAX_TREE_FILES = 100_000;
export const MAX_REPOSITORY_SIZE_KB = 2 * 1024 * 1024; // 2GB

export function validateRepositoryConstraints(tree: FileNode[], repoSizeKb: number): AnalysisError[] {
  const errors: AnalysisError[] = [];

  if (tree.length > MAX_TREE_FILES) {
    errors.push({
      code: "TREE_TOO_LARGE",
      message: `Repository tree contains ${tree.length} files, exceeding the ${MAX_TREE_FILES} file analysis limit.`,
      recoverable: false,
    });
  }

  if (repoSizeKb > MAX_REPOSITORY_SIZE_KB) {
    errors.push({
      code: "REPO_TOO_LARGE",
      message: `Repository size exceeds the analysis limit.`,
      recoverable: false,
    });
  }

  return errors;
}
