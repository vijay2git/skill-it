// Repository analysis engine
// Analyzes real repository content — no fabrication
// Repository content is untrusted: parsed, never executed

import {
  FileNode,
  ManifestData,
  getFileContent,
  validateRepositoryConstraints,
  AnalysisError,
  validateDirectoryExists,
  filterTreeByDirectory,
} from "./github";

export interface TechStackItem {
  category: "language" | "framework" | "library" | "tool" | "database" | "testing";
  name: string;
  version?: string;
  evidence: string[];
  confidence: "high" | "medium" | "low";
}

export interface Capability {
  name: string;
  description: string;
  evidence: string[];
  confidence: "high" | "medium" | "low";
}

export interface CoverageReport {
  totalFiles: number;
  analyzedFiles: number;
  skippedBinary: number;
  skippedLarge: number;
  unsupportedFormats: string[];
  coveragePercent: number;
}

export interface AnalysisResult {
  repo: { owner: string; repo: string; branch: string; subdirectory?: string };
  info: {
    description: string | null;
    language: string | null;
    size: number;
    stars: number;
    forks: number;
    topics: string[];
    license: string | null;
  };
  structure: {
    totalFiles: number;
    totalDirs: number;
    languages: Record<string, number>;
    topDirectories: { path: string; fileCount: number }[];
    manifestFiles: string[];
    configFiles: string[];
    docFiles: string[];
  };
  techStack: TechStackItem[];
  capabilities: Capability[];
  manifests: ManifestData[];
  coverage: CoverageReport;
  warnings: string[];
  errors: AnalysisError[];
}

export interface AnalysisProgress {
  stage: string;
  detail: string;
  percent?: number;
}

const BINARY_EXTENSIONS = new Set([
  ".png", ".jpg", ".jpeg", ".gif", ".ico", ".webp", ".bmp", ".tiff",
  ".mp4", ".avi", ".mov", ".webm", ".mkv", ".mp3", ".wav", ".flac",
  ".zip", ".tar", ".gz", ".bz2", ".7z", ".rar", ".xz",
  ".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx",
  ".exe", ".dll", ".so", ".dylib", ".bin", ".dat",
  ".woff", ".woff2", ".ttf", ".otf", ".eot",
  ".pyc", ".class", ".o", ".a", ".lib",
  ".db", ".sqlite", ".sqlite3", ".mdb",
  ".psd", ".ai", ".sketch", ".fig",
  ".onnx", ".pt", ".pth", ".h5", ".pb", ".tflite",
]);

const LANGUAGE_EXTENSIONS: Record<string, string> = {
  ".ts": "TypeScript", ".tsx": "TypeScript", ".js": "JavaScript", ".jsx": "JavaScript",
  ".mjs": "JavaScript", ".cjs": "JavaScript",
  ".py": "Python", ".rs": "Rust", ".go": "Go", ".java": "Java", ".kt": "Kotlin",
  ".swift": "Swift", ".c": "C", ".h": "C", ".cpp": "C++", ".cc": "C++", ".hpp": "C++",
  ".cs": "C#", ".rb": "Ruby", ".php": "PHP", ".scala": "Scala", ".sh": "Shell",
  ".bash": "Shell", ".zsh": "Shell", ".fish": "Shell",
  ".html": "HTML", ".css": "CSS", ".scss": "SCSS", ".sass": "Sass", ".less": "Less",
  ".vue": "Vue", ".svelte": "Svelte", ".astro": "Astro",
  ".sql": "SQL", ".lua": "Lua", ".pl": "Perl", ".r": "R", ".jl": "Julia",
  ".dart": "Dart", ".ex": "Elixir", ".erl": "Erlang", ".hs": "Haskell",
  ".clj": "Clojure", ".zig": "Zig", ".nim": "Nim", ".sol": "Solidity",
};

const MANIFEST_FILES = new Set([
  "package.json", "Cargo.toml", "go.mod", "pyproject.toml", "setup.py",
  "requirements.txt", "Pipfile", "Gemfile", "pom.xml", "build.gradle",
  "composer.json", "mix.exs", "deno.json", "bun.lockb", "pnpm-lock.yaml",
  "yarn.lock", "package-lock.json", "poetry.lock", "Cargo.lock",
]);

const CONFIG_FILES = new Set([
  "tsconfig.json", "jsconfig.json", ".eslintrc", ".eslintrc.js", ".eslintrc.json",
  "eslint.config.js", "eslint.config.mjs", ".prettierrc", ".prettierrc.json",
  "prettier.config.js", "tailwind.config.js", "tailwind.config.ts",
  "vite.config.ts", "vite.config.js", "webpack.config.js", "rollup.config.js",
  "next.config.js", "next.config.ts", "nuxt.config.ts", "svelte.config.js",
  "astro.config.mjs", "Makefile", "Dockerfile", "docker-compose.yml",
  ".github/workflows", "jest.config.js", "jest.config.ts", "vitest.config.ts",
  "webpack.config.ts", "babel.config.js", ".babelrc", "tsconfig.build.json",
  "rust-toolchain.toml", ".nvmrc", ".python-version", ".tool-versions",
  "CMakeLists.txt", "meson.build", "Bazel", "WORKSPACE",
]);

const DOC_FILES = new Set([
  "README.md", "README.rst", "README.txt", "CONTRIBUTING.md", "CHANGELOG.md",
  "LICENSE", "LICENSE.md", "LICENSE.txt", "CODE_OF_CONDUCT.md", "SECURITY.md",
  "ARCHITECTURE.md", "DEVELOPMENT.md", "INSTALL.md", "UPGRADING.md",
]);

// Entrypoint files commonly used by frameworks — detected by exact basename.
const ENTRY_POINTS = new Set([
  "index.js", "index.ts", "main.js", "main.ts", "app.js", "app.ts",
  "server.js", "server.ts", "cli.js", "cli.ts", "main.go", "main.rs",
  "manage.py", "app.py", "main.py",
]);

// Route-definition patterns (heuristic, not AST): filenames suggesting routing/API.
const ROUTE_PATTERNS = [
  /^routes?\//,
  /\.(routes|router)\.[jt]sx?$/,
  /api\//,
  /endpoints?\//,
];

const MAX_FILES_TO_FETCH = 50;
const MAX_SINGLE_FILE_SIZE = 512 * 1024;

function extensionOf(path: string): string {
  const idx = path.lastIndexOf(".");
  if (idx === -1) return "";
  return path.slice(idx).toLowerCase();
}

function classifyFiles(tree: FileNode[]) {
  const blobs = tree.filter((n) => n.type === "blob");
  const dirs = tree.filter((n) => n.type === "tree");

  const languages: Record<string, number> = {};
  const manifestFiles: string[] = [];
  const configFiles: string[] = [];
  const docFiles: string[] = [];
  let skippedBinary = 0;
  let skippedLarge = 0;
  const unsupportedFormats = new Set<string>();

  for (const node of blobs) {
    const ext = extensionOf(node.path);
    const base = node.path.split("/").pop() ?? "";

    if (BINARY_EXTENSIONS.has(ext)) {
      skippedBinary++;
      unsupportedFormats.add(ext);
      continue;
    }

    const lang = LANGUAGE_EXTENSIONS[ext];
    if (lang) {
      languages[lang] = (languages[lang] ?? 0) + 1;
    }

    if (MANIFEST_FILES.has(base)) manifestFiles.push(node.path);
    if (CONFIG_FILES.has(base)) configFiles.push(node.path);
    // README variants differ in case across repos (Readme.md, readme.markdown);
    // LICENSE has documented variants. Match case-insensitively, prefer root docs.
    if (DOC_FILES.has(base) || /^readme(\.(md|rst|txt|mdown|markdown))?$/i.test(base)) {
      docFiles.push(node.path);
    }

    if (node.size > MAX_SINGLE_FILE_SIZE) skippedLarge++;
  }

  return {
    blobs,
    dirs,
    languages,
    manifestFiles,
    configFiles,
    docFiles,
    skippedBinary,
    skippedLarge,
    unsupportedFormats: Array.from(unsupportedFormats),
  };
}

function computeTopDirectories(blobs: FileNode[]): { path: string; fileCount: number }[] {
  const dirCounts = new Map<string, number>();
  for (const node of blobs) {
    const parts = node.path.split("/");
    if (parts.length > 1) {
      const topDir = parts[0];
      dirCounts.set(topDir, (dirCounts.get(topDir) ?? 0) + 1);
    }
  }
  return Array.from(dirCounts.entries())
    .map(([path, fileCount]) => ({ path, fileCount }))
    .sort((a, b) => b.fileCount - a.fileCount)
    .slice(0, 10);
}

async function parseManifest(
  owner: string,
  repo: string,
  branch: string,
  path: string
): Promise<ManifestData | null> {
  const content = await getFileContent(owner, repo, branch, path);
  if (!content) return null;

  const base = path.split("/").pop() ?? "";
  const manifest: ManifestData = { type: base, path, raw: content.slice(0, 4096) };

  try {
    if (base === "package.json") {
      const json = JSON.parse(content) as {
        name?: string;
        version?: string;
        dependencies?: Record<string, string>;
        devDependencies?: Record<string, string>;
        scripts?: Record<string, string>;
      };
      manifest.name = json.name;
      manifest.version = json.version;
      manifest.dependencies = json.dependencies;
      manifest.devDependencies = json.devDependencies;
      manifest.scripts = json.scripts;
    } else if (base === "Cargo.toml") {
      const nameMatch = content.match(/^\s*name\s*=\s*"([^"]+)"/m);
      const versionMatch = content.match(/^\s*version\s*=\s*"([^"]+)"/m);
      manifest.name = nameMatch?.[1];
      manifest.version = versionMatch?.[1];
      const deps: Record<string, string> = {};
      const depsSection = content.split("[dependencies]")[1]?.split("[")[0] ?? "";
      for (const match of depsSection.matchAll(/^([\w-]+)\s*=/gm)) {
        deps[match[1]] = "*";
      }
      manifest.dependencies = deps;
    } else if (base === "go.mod") {
      const moduleMatch = content.match(/^module\s+(\S+)/m);
      manifest.name = moduleMatch?.[1];
      const deps: Record<string, string> = {};
      for (const match of content.matchAll(/^\s+([\w./-]+)\s+v(\S+)/gm)) {
        deps[match[1]] = match[2];
      }
      manifest.dependencies = deps;
    } else if (base === "requirements.txt") {
      const deps: Record<string, string> = {};
      for (const line of content.split("\n")) {
        const match = line.trim().match(/^([A-Za-z0-9_.-]+)([=<>!~]+)(.+)$/);
        if (match) deps[match[1]] = match[3];
      }
      manifest.dependencies = deps;
    } else if (base === "pyproject.toml") {
      const nameMatch = content.match(/^name\s*=\s*"([^"]+)"/m);
      const versionMatch = content.match(/^version\s*=\s*"([^"]+)"/m);
      manifest.name = nameMatch?.[1];
      manifest.version = versionMatch?.[1];
    }
  } catch {
    // Manifest parse failure is non-fatal; raw content preserved
  }

  return manifest;
}

function detectTechStack(
  manifests: ManifestData[],
  languages: Record<string, number>,
  configFiles: string[],
  tree: FileNode[]
): TechStackItem[] {
  const stack: TechStackItem[] = [];
  const paths = new Set(tree.map((n) => n.path));

  // Languages from file extensions (high confidence — direct evidence)
  const totalLangFiles = Object.values(languages).reduce((a, b) => a + b, 0);
  for (const [lang, count] of Object.entries(languages).sort((a, b) => b[1] - a[1])) {
    if (count >= 3) {
      stack.push({
        category: "language",
        name: lang,
        evidence: [`${count} source files`],
        confidence: count / Math.max(totalLangFiles, 1) > 0.1 ? "high" : "medium",
      });
    }
  }

  for (const manifest of manifests) {
    if (manifest.type === "package.json" && manifest.dependencies) {
      const known: Record<string, string> = {
        next: "framework", react: "framework", vue: "framework", svelte: "framework",
        angular: "framework", "@angular/core": "framework", express: "framework",
        fastify: "framework", nestjs: "framework", "@nestjs/core": "framework",
        astro: "framework", gatsby: "framework", remix: "framework",
        "@remix-run/react": "framework",
        typescript: "tool", eslint: "tool", prettier: "tool", vite: "tool",
        webpack: "tool", jest: "testing", vitest: "testing", mocha: "testing",
        "@playwright/test": "testing", cypress: "testing", "testing-library": "testing",
        tailwindcss: "library", prisma: "database", mongoose: "database",
        "typeorm": "database", drizzle: "database", knex: "database",
        zod: "library", axios: "library", "node-fetch": "library",
      };

      for (const [dep, version] of Object.entries({
        ...manifest.dependencies,
        ...manifest.devDependencies,
      })) {
        const category = known[dep];
        if (category) {
          stack.push({
            category: category as TechStackItem["category"],
            name: dep,
            version,
            evidence: [manifest.path],
            confidence: "high",
          });
        }
      }
    }

    if (manifest.type === "Cargo.toml" && manifest.dependencies) {
      const knownRust: Record<string, string> = {
        tokio: "framework", "actix-web": "framework", axum: "framework",
        rocket: "framework", warp: "framework", serde: "library",
        clap: "library", anyhow: "library", sqlx: "database",
        diesel: "database", reqwest: "library",
      };
      for (const dep of Object.keys(manifest.dependencies)) {
        const category = knownRust[dep];
        if (category) {
          stack.push({
            category: category as TechStackItem["category"],
            name: dep,
            evidence: [manifest.path],
            confidence: "high",
          });
        }
      }
    }

    if (manifest.type === "go.mod" && manifest.dependencies) {
      const knownGo: Record<string, string> = {
        "github.com/gin-gonic/gin": "framework",
        "github.com/gorilla/mux": "framework",
        "github.com/labstack/echo": "framework",
        "gorm.io/gorm": "database",
        "github.com/jackc/pgx": "database",
      };
      for (const dep of Object.keys(manifest.dependencies)) {
        const category = knownGo[dep];
        if (category) {
          stack.push({
            category: category as TechStackItem["category"],
            name: dep,
            evidence: [manifest.path],
            confidence: "high",
          });
        }
      }
    }
  }

  // Config-based detection (medium confidence)
  if (configFiles.some((f) => f.includes("Dockerfile") || f === "docker-compose.yml")) {
    stack.push({ category: "tool", name: "Docker", evidence: configFiles, confidence: "high" });
  }
  if (tree.some((n) => n.path.startsWith(".github/workflows/"))) {
    stack.push({ category: "tool", name: "GitHub Actions", evidence: [".github/workflows/"], confidence: "high" });
  }
  if (configFiles.some((f) => f.startsWith("tailwind.config"))) {
    stack.push({ category: "library", name: "Tailwind CSS", evidence: configFiles, confidence: "high" });
  }

  // Monorepos declare the same dependency in many manifests — merge duplicates,
  // keeping the first version seen and unioning the evidence paths.
  const merged = new Map<string, TechStackItem>();
  for (const item of stack) {
    const key = `${item.category}:${item.name}`;
    const existing = merged.get(key);
    if (existing) {
      existing.evidence = Array.from(new Set([...existing.evidence, ...item.evidence]));
      if (!existing.version && item.version) existing.version = item.version;
    } else {
      merged.set(key, { ...item, evidence: [...item.evidence] });
    }
  }
  return Array.from(merged.values());
}

function detectEntryPoints(tree: FileNode[]): Capability | null {
  const matches = tree.filter((node) => ENTRY_POINTS.has(node.path.split("/").pop() ?? ""));
  if (matches.length === 0) return null;

  // Prefer plausible package/application entry points over sample apps.
  // Demo directories (examples/, etc.) contain many index.js files that are
  // not the project's entry point and would drown out the real one.
  const NON_PROJECT_DIRS = /^(examples?|demos?|samples?|benchmarks?|tests?|fixtures?|playground)\//;
  const projectEntryPoints = matches.filter((n) => !NON_PROJECT_DIRS.test(n.path));
  const selected = projectEntryPoints.length > 0 ? projectEntryPoints : matches;

  return {
    name: "entry-points",
    description: `Entry point files detected: ${selected.slice(0, 10).map((n) => n.path).join(", ")}${selected.length > 10 ? ` (+${selected.length - 10} more)` : ""}`,
    evidence: selected.slice(0, 25).map((n) => n.path),
    confidence: "high",
  };
}

function detectRoutesAndApis(tree: FileNode[]): Capability | null {
  const routeFiles = tree.filter((node) => ROUTE_PATTERNS.some((pattern) => pattern.test(node.path)));
  if (routeFiles.length === 0) return null;
  return {
    name: "routes-and-apis",
    description: `Route/API definition files detected: ${routeFiles.length} file(s)`,
    evidence: routeFiles.map((n) => n.path),
    confidence: "medium",
  };
}

function detectScriptsAndConfigs(
  manifests: ManifestData[],
  tree: FileNode[]
): Capability | null {
  const evidence: string[] = [];
  const descriptions: string[] = [];

  for (const manifest of manifests) {
    if (manifest.type === "package.json" && manifest.scripts) {
      const scripts = Object.keys(manifest.scripts);
      if (scripts.length > 0) {
        evidence.push(manifest.path);
        descriptions.push(`${scripts.length} npm scripts: ${scripts.slice(0, 6).join(", ")}${scripts.length > 6 ? "…" : ""}`);
      }
    }
    if (manifest.type === "Cargo.toml") {
      evidence.push(manifest.path);
      descriptions.push("Rust project via Cargo.toml");
    }
    if (manifest.type === "go.mod") {
      evidence.push(manifest.path);
      descriptions.push("Go project via go.mod");
    }
  }

  // Ecosystem summaries are reported once, not per manifest
  const pyManifests = manifests.filter((m) => m.type === "pyproject.toml" || m.type === "requirements.txt" || m.type === "setup.py" || m.type === "Pipfile");
  if (pyManifests.length > 0) {
    evidence.push(...pyManifests.map((m) => m.path));
    descriptions.push(`Python project (${pyManifests.length} Python manifest${pyManifests.length > 1 ? "s" : ""})`);
  }

  const dockerfiles = tree.filter((n) => n.path.split("/").pop()?.startsWith("Dockerfile"));
  const compose = tree.find((n) => /docker-compose\.(yml|yaml)$/.test(n.path));
  if (dockerfiles.length > 0) {
    evidence.push(...dockerfiles.map((n) => n.path));
    descriptions.push(`${dockerfiles.length} Dockerfile${dockerfiles.length > 1 ? "s" : ""}`);
  }
  if (compose) {
    evidence.push(compose.path);
    descriptions.push("Docker Compose configuration");
  }

  if (evidence.length === 0) return null;
  return {
    name: "build-and-tool-scripts",
    description: descriptions.join(". "),
    evidence,
    confidence: "high",
  };
}

function extractCapabilities(
  manifests: ManifestData[],
  structure: { configFiles: string[]; docFiles: string[]; topDirectories: { path: string; fileCount: number }[] },
  tree: FileNode[]
): Capability[] {
  const capabilities: Capability[] = [];

  const entryPointCapability = detectEntryPoints(tree);
  if (entryPointCapability) capabilities.push(entryPointCapability);

  const routesCapability = detectRoutesAndApis(tree);
  if (routesCapability) capabilities.push(routesCapability);

  const scriptsCapability = detectScriptsAndConfigs(manifests, tree);
  if (scriptsCapability) capabilities.push(scriptsCapability);

  // Detailed npm script listing (build-and-tool-scripts gives the summary; this gives the full names)
  for (const manifest of manifests) {
    if (manifest.type === "package.json" && manifest.scripts) {
      const scriptNames = Object.keys(manifest.scripts);
      if (scriptNames.length > 0) {
        capabilities.push({
          name: "npm-scripts",
          description: `npm scripts defined in ${manifest.path}: ${scriptNames.join(", ")}`,
          evidence: [manifest.path],
          confidence: "high",
        });
      }
    }
  }

  if (structure.docFiles.some((f) => f.startsWith("README"))) {
    capabilities.push({
      name: "documentation",
      description: "Repository includes README documentation for onboarding and usage",
      evidence: structure.docFiles.filter((f) => f.startsWith("README")),
      confidence: "high",
    });
  }

  if (structure.configFiles.some((f) => f.startsWith(".github/workflows") || tree.some((n) => n.path.startsWith(".github/workflows/")))) {
    capabilities.push({
      name: "ci-cd",
      description: "Continuous integration configured via GitHub Actions workflows",
      evidence: [".github/workflows/"],
      confidence: "high",
    });
  }

  const testPathPattern = /(^|\/)(test|tests|spec|__tests__)(\/|$)|\.(test|spec)\.[jt]sx?$|_test\.(py|go|rs)$|test_.*\.py$|Test.*\.java$|.*_test\.dart$/;
  const testFiles = tree.filter(
    (n) => n.type === "blob" && testPathPattern.test(n.path)
  );
  if (testFiles.length > 0) {
    // Determine the layout convention from actual paths: colocated (*.test.* next
    // to sources) vs centralized (dedicated test/ directory) — this drives the
    // guidance the generated skill gives, so it must match reality.
    const colocated = testFiles.filter((n) => /\.(test|spec)\.[jt]sx?$/.test(n.path));
    const centralized = testFiles.filter((n) => !(/\.(test|spec)\.[jt]sx?$/.test(n.path)));
    const convention =
      colocated.length > centralized.length
        ? "colocated test files (*.test.* / *.spec.* next to the code they cover)"
        : centralized.length > 0
          ? `centralized test directories (${Array.from(new Set(testFiles.map((n) => n.path.split("/").slice(0, 2).join("/")))).slice(0, 4).join(", ")})`
          : "colocated test files (*.test.* / *.spec.* next to the code they cover)";

    capabilities.push({
      name: "testing",
      description: `Test suites detected in the repository (${testFiles.length} test-related files, ${convention})`,
      evidence: [`${testFiles.length} test files`, ...testFiles.slice(0, 10).map((n) => n.path)],
      confidence: "high",
    });
  }

  const dockerfiles = tree.filter((n) => n.path.split("/").pop()?.startsWith("Dockerfile"));
  if (dockerfiles.length > 0) {
    capabilities.push({
      name: "containerization",
      description: `Docker configuration present (${dockerfiles.length} Dockerfile${dockerfiles.length > 1 ? "s" : ""})`,
      evidence: dockerfiles.map((n) => n.path),
      confidence: "high",
    });
  }

  const licenseFile = tree.find((n) => /^LICENSE(\.|$)/.test(n.path.split("/").pop() ?? ""));
  if (licenseFile) {
    capabilities.push({
      name: "licensing",
      description: "Repository includes a license file",
      evidence: [licenseFile.path],
      confidence: "high",
    });
  }

  return capabilities;
}

export async function analyzeRepository(
  owner: string,
  repo: string,
  branch: string,
  subdirectory?: string,
  onProgress?: (progress: AnalysisProgress) => void
): Promise<AnalysisResult> {
  const { getRepoInfo, getRepoTree } = await import("./github");
  const warnings: string[] = [];

  onProgress?.({ stage: "connect", detail: "Fetching repository metadata", percent: 5 });
  const info = await getRepoInfo(owner, repo);

  onProgress?.({ stage: "tree", detail: "Reading repository file tree", percent: 15 });
  let tree = await getRepoTree(owner, repo, branch);
  if (subdirectory) {
    const validated = await validateDirectoryExists(owner, repo, branch, subdirectory);
    if (!validated.valid) {
      throw new Error(`Invalid subdirectory: ${validated.message}`);
    }
    tree = filterTreeByDirectory(tree, validated.path);
  }

  const constraintErrors = validateRepositoryConstraints(tree, info.size);
  if (constraintErrors.length > 0) {
    throw new Error(constraintErrors[0].message);
  }

  onProgress?.({ stage: "classify", detail: "Classifying files and detecting languages", percent: 30 });
  const classified = classifyFiles(tree);
  const topDirectories = computeTopDirectories(classified.blobs);

  onProgress?.({ stage: "manifests", detail: "Parsing dependency manifests", percent: 45 });
  const manifests: ManifestData[] = [];
  const manifestsToParse = classified.manifestFiles.slice(0, 20);
  for (const path of manifestsToParse) {
    const parsed = await parseManifest(owner, repo, branch, path);
    if (parsed) manifests.push(parsed);
  }
  if (classified.manifestFiles.length > 20) {
    warnings.push(`Only the first 20 of ${classified.manifestFiles.length} manifest files were parsed.`);
  }

  onProgress?.({ stage: "stack", detail: "Detecting technology stack", percent: 60 });
  const techStack = detectTechStack(manifests, classified.languages, classified.configFiles, tree);

  onProgress?.({ stage: "capabilities", detail: "Extracting capabilities from evidence", percent: 75 });
  const capabilities = extractCapabilities(
    manifests,
    { configFiles: classified.configFiles, docFiles: classified.docFiles, topDirectories },
    tree
  );

  onProgress?.({ stage: "sample", detail: "Sampling source files for conventions", percent: 85 });

  const inspectedFiles =
    manifests.length + classified.configFiles.length + classified.docFiles.length;

  const coverage: CoverageReport = {
    totalFiles: classified.blobs.length,
    analyzedFiles: inspectedFiles,
    skippedBinary: classified.skippedBinary,
    skippedLarge: classified.skippedLarge,
    unsupportedFormats: classified.unsupportedFormats,
    coveragePercent: Math.min(
      100,
      Math.round(
        (inspectedFiles / Math.max(classified.blobs.length, 1)) * 100
      )
    ),
  };

  if (classified.unsupportedFormats.length > 0) {
    warnings.push(
      `${classified.skippedBinary} binary files (${classified.unsupportedFormats.slice(0, 6).join(", ")}${classified.unsupportedFormats.length > 6 ? "…" : ""}) were excluded from analysis.`
    );
  }
  if (tree.length >= 100_000) {
    warnings.push("Repository tree is very large; analysis may be incomplete.");
  }

  onProgress?.({ stage: "complete", detail: "Analysis complete", percent: 100 });

  return {
    repo: { owner, repo, branch, subdirectory: subdirectory ?? undefined },
    info: {
      description: info.description,
      language: info.language,
      size: info.size,
      stars: info.stars,
      forks: info.forks,
      topics: info.topics,
      license: info.license,
    },
    structure: {
      totalFiles: classified.blobs.length,
      totalDirs: classified.dirs.length,
      languages: classified.languages,
      topDirectories,
      manifestFiles: classified.manifestFiles,
      configFiles: classified.configFiles,
      docFiles: classified.docFiles,
    },
    techStack,
    capabilities,
    manifests,
    coverage,
    warnings,
    errors: constraintErrors,
  };
}

export { MAX_FILES_TO_FETCH };
