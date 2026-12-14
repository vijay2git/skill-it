"use client";

import { Suspense, useState, useCallback, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { Navigation } from "@/components/layout/Navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  StageProgress,
  LogPanel,
  StatusBadge,
  TabGroup,
  ANALYSIS_STAGES,
  LogEntry,
} from "@/components/application/AnalysisWorkspace";
import { AnalysisResult } from "@/lib/analyzer";
import { GeneratedSkill, generateSkill, ValidationReport, validateSkill } from "@/lib/skillGenerator";
import { createZip, downloadZip } from "@/lib/zip";

interface AnalysisState {
  status: "idle" | "running" | "complete" | "error";
  stage: string;
  percent?: number;
  error?: string;
  errorCode?: string;
}

function AnalyzePageContent() {
  const searchParams = useSearchParams();

  const [repoUrl, setRepoUrl] = useState(searchParams.get("url") ?? "");
  const [branch, setBranch] = useState(searchParams.get("branch") ?? "main");
  const [subdirectory, setSubdirectory] = useState(searchParams.get("subdir") ?? "");
  const [requirements, setRequirements] = useState(searchParams.get("req") ?? "");
  const [urlError, setUrlError] = useState("");

  const [state, setState] = useState<AnalysisState>({ status: "idle", stage: "" });
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [skill, setSkill] = useState<GeneratedSkill | null>(null);
  const [validation, setValidation] = useState<ValidationReport | null>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");

  const abortControllerRef = useRef<AbortController | null>(null);

  const addLog = useCallback((stage: string, message: string, level: LogEntry["level"] = "info") => {
    const timestamp = new Date().toLocaleTimeString("en-US", { hour12: false });
    setLogs((prev) => [...prev, { timestamp, stage, message, level }]);
  }, []);

  const validateUrl = (url: string): boolean => {
    if (!url.trim()) {
      setUrlError("Repository URL is required");
      return false;
    }
    if (!/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+/.test(url.trim())) {
      setUrlError("Enter a valid GitHub repository URL (https://github.com/owner/repo)");
      return false;
    }
    setUrlError("");
    return true;
  };

  const startAnalysis = useCallback(async () => {
    if (!validateUrl(repoUrl)) return;

    setState({ status: "running", stage: "connect" });
    setLogs([]);
    setAnalysis(null);
    setSkill(null);
    setValidation(null);
    setExportError("");
    addLog("INIT", `Starting analysis of ${repoUrl.trim()}`);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    addLog("CONNECT", "Contacting GitHub API for repository metadata");

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: repoUrl.trim(),
          branch: branch.trim() || undefined,
          subdirectory: subdirectory.trim() || undefined,
        }),
        signal: controller.signal,
      });

      const data = await response.json();

      if (!response.ok) {
        addLog("ERROR", data.error ?? "Analysis failed", "error");
        setState({
          status: "error",
          stage: "error",
          error: data.error ?? "Analysis failed",
          errorCode: data.code,
        });
        return;
      }

      const result: AnalysisResult = data.analysis;

      addLog("TREE", `${result.structure.totalFiles} files, ${result.structure.totalDirs} directories in tree`);
      addLog(
        "CLASSIFY",
        `Detected ${Object.keys(result.structure.languages).length} languages; ${result.coverage.skippedBinary} binary files excluded`
      );
      addLog("MANIFESTS", `Parsed ${result.manifests.length} manifest file(s)`);
      addLog("STACK", `Identified ${result.techStack.length} technologies`);
      addLog("CAPABILITIES", `Extracted ${result.capabilities.length} capabilities`);
      addLog(
        "COVERAGE",
        `Coverage: ${result.coverage.coveragePercent}% (${result.coverage.analyzedFiles}/${result.coverage.totalFiles} files)`
      );

      for (const w of result.warnings) {
        addLog("WARN", w, "warn");
      }

      const generated = generateSkill(result, requirements);
      const report = validateSkill(generated);

      addLog("GENERATE", `Skill package built: ${generated.skillMd.length} characters`);
      addLog(
        "VALIDATE",
        `Validation: ${report.summary.passed} passed, ${report.summary.warnings} warnings, ${report.summary.failed} failed`,
        report.summary.failed > 0 ? "error" : report.summary.warnings > 0 ? "warn" : "info"
      );
      addLog("COMPLETE", "Analysis and skill generation complete");

      setAnalysis(result);
      setSkill(generated);
      setValidation(report);
      setState({ status: "complete", stage: "complete", percent: 100 });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        addLog("ABORT", "Analysis cancelled by user", "warn");
        setState({ status: "idle", stage: "" });
        return;
      }
      const message = error instanceof Error ? error.message : "Network error";
      addLog("ERROR", message, "error");
      setState({ status: "error", stage: "error", error: message });
    }
  }, [repoUrl, branch, subdirectory, addLog]);

  const cancelAnalysis = useCallback(() => {
    abortControllerRef.current?.abort();
  }, []);

  const exportZip = useCallback(() => {
    if (!skill || !validation) return;

    if (validation.summary.failed > 0) {
      setExportError("Export blocked: validation failed. Fix errors before exporting.");
      return;
    }

    setExporting(true);
    setExportError("");

    try {
      const zip = createZip([
        { path: "SKILL.md", content: skill.skillMd },
        { path: "manifest.json", content: JSON.stringify(skill.manifest, null, 2) },
        { path: "references.json", content: JSON.stringify(skill.references, null, 2) },
        { path: "analysis.json", content: JSON.stringify(analysis, null, 2) },
        { path: "validation.json", content: JSON.stringify(validation, null, 2) },
      ]);
      downloadZip(zip, `${skill.name}-skill.zip`);
      addLog("EXPORT", `Skill package exported as ${skill.name}-skill.zip`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Export failed";
      setExportError(message);
      addLog("EXPORT", message, "error");
    } finally {
      setExporting(false);
    }
  }, [skill, validation, analysis, addLog]);

  // Auto-start if URL was passed via query param
  const autoStarted = useRef(false);
  useEffect(() => {
    const url = searchParams.get("url");
    if (url && !autoStarted.current) {
      autoStarted.current = true;
      startAnalysis();
    }
  }, [searchParams, startAnalysis]);

  const tabs = [
    { id: "overview", label: "OVERVIEW" },
    { id: "skills", label: "SKILL" },
    { id: "evidence", label: "EVIDENCE" },
    { id: "coverage", label: "COVERAGE" },
    { id: "validation", label: "VALIDATION" },
  ];

  return (
    <div className="min-h-screen bg-obsidian">
      <Navigation />

      <main className="pt-24 md:pt-28 pb-20">
        <div className="container-wide">
          <div className="max-w-3xl mb-12">
            <p className="technical-label mb-4">ANALYSIS WORKSPACE</p>
            <h1 className="editorial-heading text-4xl sm:text-5xl font-light leading-tight mb-4">
              Transform your repository
            </h1>
            <p className="ui-text-muted text-lg">
              Submit a GitHub repository for analysis. The pipeline inspects real repository content —
              no assumptions, no fabrication.
            </p>
          </div>

          {/* Input form */}
          <div className="card-elevated p-8 mb-12">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (state.status === "running") return;
                startAnalysis();
              }}
              className="space-y-6"
            >
              <Input
                label="Repository URL"
                placeholder="https://github.com/owner/repository"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                error={urlError}
                disabled={state.status === "running"}
              />

              <div className="grid md:grid-cols-2 gap-6">
                <Input
                  label="Branch"
                  placeholder="main"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  helpText="Defaults to the repository's default branch if empty"
                  disabled={state.status === "running"}
                />
                <Input
                  label="Subdirectory (optional)"
                  placeholder="packages/core"
                  value={subdirectory}
                  onChange={(e) => setSubdirectory(e.target.value)}
                  helpText="Analyze a specific subdirectory"
                  disabled={state.status === "running"}
                />
              </div>

              <div>
                <label htmlFor="requirements" className="label-text">
                  Requirements (optional)
                </label>
                <textarea
                  id="requirements"
                  className="input-field resize-y min-h-[80px]"
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder="What should this skill help an AI agent do?"
                  disabled={state.status === "running"}
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  type="submit"
                  size="lg"
                  loading={state.status === "running"}
                  disabled={state.status === "running"}
                >
                  {state.status === "running" ? "Analyzing..." : "Start Analysis"}
                </Button>
                {state.status === "running" && (
                  <Button type="button" variant="secondary" size="lg" onClick={cancelAnalysis}>
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </div>

          {/* Progress */}
          {state.status === "running" && (
            <div className="space-y-6 mb-12">
              <StageProgress currentStage={state.stage} percent={state.percent} />
              <LogPanel entries={logs} />
            </div>
          )}

          {/* Idle state */}
          {state.status === "idle" && logs.length > 0 && (
            <div className="mb-12">
              <LogPanel entries={logs} />
            </div>
          )}

          {/* Error state */}
          {state.status === "error" && (
            <div className="space-y-6 mb-12">
              <div
                className="card-elevated p-8 border-copper/40"
                role="alert"
              >
                <div className="flex items-start gap-4">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-copper flex-shrink-0 mt-1">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  <div>
                    <p className="editorial-heading text-xl mb-2">Analysis failed</p>
                    <p className="ui-text text-sm mb-1">{state.error}</p>
                    {state.errorCode && (
                      <p className="technical-label text-xs mt-2">ERROR CODE: {state.errorCode}</p>
                    )}
                    {state.errorCode === "RATE_LIMIT" && (
                      <p className="ui-text-muted text-sm mt-3">
                        Tip: set a GITHUB_TOKEN environment variable to increase the API rate limit.
                      </p>
                    )}
                    <Button variant="secondary" size="sm" className="mt-4" onClick={startAnalysis}>
                      Retry Analysis
                    </Button>
                  </div>
                </div>
              </div>
              <LogPanel entries={logs} />
            </div>
          )}

          {/* Results */}
          {state.status === "complete" && analysis && skill && validation && (
            <div>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                  <p className="technical-label mb-2">ANALYSIS COMPLETE</p>
                  <h2 className="editorial-heading text-2xl">
                    {analysis.repo.owner}/{analysis.repo.repo}
                    <span className="ui-text-muted text-lg ml-3">@{analysis.repo.branch}</span>
                  </h2>
                </div>
                <div className="flex items-center gap-3">
                  <Button onClick={exportZip} loading={exporting}>
                    Export ZIP
                  </Button>
                </div>
              </div>

              {exportError && (
                <div className="card p-4 mb-6 border-copper/40" role="alert">
                  <p className="ui-text text-sm" style={{ color: "var(--copper)" }}>{exportError}</p>
                </div>
              )}

              <TabGroup tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />

              {activeTab === "overview" && (
                <div className="space-y-6">
                  <div className="grid md:grid-cols-4 gap-6">
                    <div className="card-elevated p-6">
                      <p className="technical-label mb-2">FILES</p>
                      <p className="technical-value text-3xl font-light">{analysis.structure.totalFiles.toLocaleString()}</p>
                    </div>
                    <div className="card-elevated p-6">
                      <p className="technical-label mb-2">LANGUAGES</p>
                      <p className="technical-value text-3xl font-light">{Object.keys(analysis.structure.languages).length}</p>
                    </div>
                    <div className="card-elevated p-6">
                      <p className="technical-label mb-2">TECHNOLOGIES</p>
                      <p className="technical-value text-3xl font-light text-copper">{analysis.techStack.length}</p>
                    </div>
                    <div className="card-elevated p-6">
                      <p className="technical-label mb-2">CAPABILITIES</p>
                      <p className="technical-value text-3xl font-light">{analysis.capabilities.length}</p>
                    </div>
                  </div>

                  <div className="card-elevated p-6">
                    <p className="technical-label mb-4">REPOSITORY DETAILS</p>
                    <dl className="grid md:grid-cols-2 gap-4">
                      {[
                        ["Description", analysis.info.description ?? "—"],
                        ["Primary language", analysis.info.language ?? "—"],
                        ["License", analysis.info.license ?? "—"],
                        ["Topics", analysis.info.topics.length ? analysis.info.topics.join(", ") : "—"],
                        ["Stars", analysis.info.stars.toLocaleString()],
                        ["Forks", analysis.info.forks.toLocaleString()],
                      ].map(([label, value]) => (
                        <div key={label} className="flex justify-between border-b border-stone/10 pb-2">
                          <dt className="technical-label">{label}</dt>
                          <dd className="ui-text text-sm text-right">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <div className="card-elevated p-6">
                    <p className="technical-label mb-4">DETECTED TECHNOLOGY STACK</p>
                    {analysis.techStack.length > 0 ? (
                      <div className="grid md:grid-cols-2 gap-3">
                        {analysis.techStack.map((tech, i) => (
                          <div key={`${tech.name}-${i}`} className="flex items-center justify-between p-3 card">
                            <div>
                              <p className="technical-value text-sm">{tech.name}</p>
                              <p className="technical-label text-[10px] mt-0.5">
                                {tech.category.toUpperCase()}
                                {tech.version ? ` · ${tech.version}` : ""}
                              </p>
                            </div>
                            <span className="technical-label text-[10px] text-stone">
                              {tech.confidence.toUpperCase()}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="ui-text-muted text-sm">
                        No specific technologies were detected beyond the primary language.
                      </p>
                    )}
                  </div>

                  <div className="card-elevated p-6">
                    <p className="technical-label mb-4">TOP DIRECTORIES</p>
                    <div className="space-y-2">
                      {analysis.structure.topDirectories.map((dir) => (
                        <div key={dir.path} className="flex items-center gap-4">
                          <code className="technical-value text-sm w-48 truncate">{dir.path}/</code>
                          <div className="flex-1 h-1.5 bg-stone/10 rounded overflow-hidden">
                            <div
                              className="h-full bg-copper/60"
                              style={{
                                width: `${(dir.fileCount / Math.max(...analysis.structure.topDirectories.map((d) => d.fileCount))) * 100}%`,
                              }}
                            />
                          </div>
                          <span className="technical-value text-xs text-stone">{dir.fileCount}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "skills" && (
                <div className="card-elevated overflow-hidden">
                  <div className="flex items-center gap-2 px-4 py-3 border-b border-stone/10">
                    <span className="technical-label flex-1">SKILL.md — {skill.name}</span>
                    <span className="technical-value text-xs">{(skill.skillMd.length / 1024).toFixed(1)} KB</span>
                  </div>
                  <pre className="p-6 overflow-x-auto max-h-[600px]">
                    <code className="font-mono text-sm leading-relaxed text-parchment whitespace-pre-wrap">
                      {skill.skillMd}
                    </code>
                  </pre>
                </div>
              )}

              {activeTab === "evidence" && (
                <div className="card-elevated overflow-hidden">
                  <div className="px-4 py-3 border-b border-stone/10">
                    <p className="technical-label">
                      {skill.references.length} FILE REFERENCE{skill.references.length === 1 ? "" : "S"}
                    </p>
                  </div>
                  <div className="divide-y divide-stone/10">
                    {skill.references.map((ref, i) => (
                      <div key={`${ref.file}-${i}`} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-2">
                        <code className="technical-value text-sm">{ref.file}</code>
                        <span className="ui-text-muted text-xs sm:ml-auto">{ref.purpose}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "coverage" && (
                <div className="space-y-6">
                  <div className="card-elevated p-6">
                    <p className="technical-label mb-3">WHAT COVERAGE MEASURES</p>
                    <p className="ui-text-muted text-sm leading-relaxed">
                      Coverage counts the files that were <strong className="text-parchment">individually fetched and inspected</strong> —
                      dependency manifests, configuration files, and documentation. All other files are classified
                      from the repository tree by path and extension (languages, entry points, routes, tests) but
                      their contents are not downloaded. A low percentage is expected for large repositories and
                      reflects depth of inspection, not analysis quality.
                    </p>
                  </div>

                  <div className="grid md:grid-cols-4 gap-6">
                    <div className="card-elevated p-6 text-center">
                      <p className="technical-label mb-2">COVERAGE</p>
                      <p className="technical-value text-4xl font-light text-copper">{analysis.coverage.coveragePercent}%</p>
                    </div>
                    <div className="card-elevated p-6 text-center">
                      <p className="technical-label mb-2">INSPECTED</p>
                      <p className="technical-value text-4xl font-light">{analysis.coverage.analyzedFiles}</p>
                    </div>
                    <div className="card-elevated p-6 text-center">
                      <p className="technical-label mb-2">BINARY SKIPPED</p>
                      <p className="technical-value text-4xl font-light">{analysis.coverage.skippedBinary}</p>
                    </div>
                    <div className="card-elevated p-6 text-center">
                      <p className="technical-label mb-2">TOO LARGE</p>
                      <p className="technical-value text-4xl font-light">{analysis.coverage.skippedLarge}</p>
                    </div>
                  </div>

                  {analysis.coverage.unsupportedFormats.length > 0 && (
                    <div className="card-elevated p-6">
                      <p className="technical-label mb-3">UNSUPPORTED FORMATS EXCLUDED</p>
                      <div className="flex flex-wrap gap-2">
                        {analysis.coverage.unsupportedFormats.map((ext) => (
                          <code key={ext} className="technical-value text-xs px-2 py-1 bg-stone/10 rounded">
                            {ext}
                          </code>
                        ))}
                      </div>
                    </div>
                  )}

                  {analysis.warnings.length > 0 && (
                    <div className="card-elevated p-6">
                      <p className="technical-label mb-3">ANALYSIS WARNINGS</p>
                      <ul className="space-y-2">
                        {analysis.warnings.map((w, i) => (
                          <li key={i} className="ui-text-muted text-sm flex items-start gap-2">
                            <span className="text-amber-400 mt-0.5">⚠</span>
                            {w}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="card-elevated p-6">
                    <p className="technical-label mb-3">LANGUAGE BREAKDOWN</p>
                    <div className="space-y-2">
                      {Object.entries(analysis.structure.languages)
                        .sort((a, b) => b[1] - a[1])
                        .slice(0, 10)
                        .map(([lang, count]) => (
                          <div key={lang} className="flex items-center gap-4">
                            <span className="technical-value text-sm w-32">{lang}</span>
                            <div className="flex-1 h-1.5 bg-stone/10 rounded overflow-hidden">
                              <div
                                className="h-full bg-copper/60"
                                style={{
                                  width: `${(count / Math.max(...Object.values(analysis.structure.languages))) * 100}%`,
                                }}
                              />
                            </div>
                            <span className="technical-value text-xs text-stone">{count}</span>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "validation" && (
                <div className="space-y-6">
                  <div className="grid md:grid-cols-4 gap-6">
                    <div className="card-elevated p-6 text-center">
                      <p className="technical-value text-4xl font-light text-copper">{validation.summary.passed}</p>
                      <p className="technical-label mt-1">PASSED</p>
                    </div>
                    <div className="card-elevated p-6 text-center">
                      <p className="technical-value text-4xl font-light text-amber-400">{validation.summary.warnings}</p>
                      <p className="technical-label mt-1">WARNINGS</p>
                    </div>
                    <div className="card-elevated p-6 text-center">
                      <p className="technical-value text-4xl font-light text-stone">{validation.summary.info}</p>
                      <p className="technical-label mt-1">INFO</p>
                    </div>
                    <div className="card-elevated p-6 text-center">
                      <p className="technical-value text-4xl font-light">{validation.summary.failed}</p>
                      <p className="technical-label mt-1">FAILED</p>
                    </div>
                  </div>

                  <div className="card-elevated overflow-hidden">
                    <div className="grid grid-cols-[1fr_auto_2fr] gap-4 border-b border-stone/10 px-6 py-3">
                      <div className="technical-label">CHECK</div>
                      <div className="technical-label">STATUS</div>
                      <div className="technical-label">DETAIL</div>
                    </div>
                    <div className="divide-y divide-stone/10">
                      {validation.checks.map((check, i) => (
                        <div key={i} className="grid grid-cols-[1fr_auto_2fr] gap-4 px-6 py-4 items-center">
                          <p className="technical-label">{check.name}</p>
                          <StatusBadge status={check.status} />
                          <p className="ui-text-muted text-sm">{check.detail}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <p className="ui-text-muted text-sm">
                    {validation.summary.failed > 0
                      ? "Validation failed — export is blocked until errors are resolved."
                      : validation.summary.warnings > 0
                      ? "Skill passed validation with warnings. Review them before deployment."
                      : "All validation checks passed."}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function AnalyzePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-obsidian flex items-center justify-center">
          <p className="technical-label">LOADING ANALYSIS WORKSPACE…</p>
        </div>
      }
    >
      <AnalyzePageContent />
    </Suspense>
  );
}