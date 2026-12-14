// Skill generation from real analysis results
// Every claim in the generated skill is backed by evidence from the analysis
// No fabricated content

import { AnalysisResult } from "./analyzer";

export interface GeneratedSkill {
  name: string;
  description: string;
  skillMd: string;
  manifest: SkillManifest;
  references: SkillReference[];
  warnings: string[];
}

// Escape a string for use as a YAML double-quoted scalar. JSON double-quoted
// strings are valid YAML double-quoted scalars, so we reuse that escaping and
// just ensure the result is wrapped in double quotes.
function yamlString(value: string): string {
  return JSON.stringify(value);
}

export interface SkillManifest {
  name: string;
  version: string;
  description: string;
  source: {
    repository: string;
    branch: string;
    subdirectory?: string;
    analyzedAt: string;
  };
  capabilities: string[];
  technologies: string[];
  evidenceCount: number;
  userRequirements?: string;
}

export interface SkillReference {
  file: string;
  purpose: string;
}

export interface ValidationError {
  code: string;
  severity: "error" | "warning" | "info";
  message: string;
}

export interface ValidationReport {
  valid: boolean;
  checks: {
    name: string;
    status: "pass" | "warn" | "fail" | "info";
    detail: string;
  }[];
  summary: {
    passed: number;
    warnings: number;
    info: number;
    failed: number;
  };
}

export function generateSkill(analysis: AnalysisResult, requirements?: string): GeneratedSkill {
  const { repo, info, structure, techStack, capabilities, coverage, warnings } = analysis;

  // Reference a real documentation file for the docs section. LICENSE is a legal
  // file, not onboarding documentation — never present it as the starting doc.
  const readmeFile = structure.docFiles.find((f) => /(^|\/)README/i.test(f))
    ?? structure.docFiles.find((f) => /CONTRIBUTING|ARCHITECTURE|DEVELOPMENT|INSTALL|CHANGELOG/i.test(f));

  const skillName = `${repo.repo}`.toLowerCase().replace(/[^a-z0-9-]/g, "-");

  const techList = techStack.map((t) => t.name);
  const langList = Object.keys(structure.languages);

  // Requirements-aware filtering: rank capabilities that match user needs first.
  // Requirements never override evidence — they only reorder/selection.
  let relevantCapabilities = capabilities;
  let unmetRequirements: string[] = [];

  if (requirements?.trim()) {
    const reqText = requirements.toLowerCase();
    const keywords = reqText.split(/[^a-z0-9]+/).filter(Boolean);

    const scored = capabilities.map((cap) => {
      const text = `${cap.name} ${cap.description}`.toLowerCase();
      let score = 0;
      for (const kw of keywords) {
        if (text.includes(kw)) score++;
      }
      return { cap, score };
    });

    const relevant = scored.filter((s) => s.score >= 2);
    const other = scored.filter((s) => s.score < 2);

    if (relevant.length > 0) {
      relevantCapabilities = [
        ...relevant.map((s) => s.cap),
        ...other.map((s) => s.cap),
      ];
      unmetRequirements = [];
    } else {
      // Requirements were stated but no capabilities matched — record this explicitly
      unmetRequirements = [requirements];
    }
  }

  const capabilitiesSection = relevantCapabilities.length
    ? relevantCapabilities
        .map((c) => {
          // Descriptions already embed file lists for path-based capabilities
          // (entry-points, testing) — repeating the evidence list duplicates them.
          const descHasPaths = c.evidence.some((e) => c.description.includes(e));
          const evidenceLine =
            descHasPaths || c.evidence.length === 0
              ? ""
              : `\n  - Evidence: ${c.evidence.slice(0, 10).join(", ")}${c.evidence.length > 10 ? ` (+${c.evidence.length - 10} more)` : ""}`;
          return `- **${c.name}**: ${c.description}${evidenceLine}`;
        })
        .join("\n")
    : "- No specific capabilities were extractable from repository evidence.";

  const techSection = techStack.length
    ? techStack.map((t) => `- ${t.name}${t.version ? ` (${t.version})` : ""} — ${t.category}, confidence: ${t.confidence}`).join("\n")
    : `- Primary language: ${info.language ?? "unknown"}`;

  // Context flags derived from capabilities (which already encode evidence)
  const capNames = new Set(capabilities.map((c) => c.name));
  const hasTests = capNames.has("testing") || capabilities.some((c) => c.name.includes("test"));
  const hasCI = capNames.has("ci-cd");
  const hasDocker = capNames.has("containerization") || capabilities.some((c) => c.name === "containerization" || c.description.toLowerCase().includes("docker"));
  const exampleEvidence = new Set<string>();
  for (const cap of capabilities) {
    for (const e of cap.evidence) {
      // Only code/doc files are usable as usage references — manifests found
      // under examples/ directories are dependency declarations, not examples.
      if (/example/i.test(e) && !/\.(toml|txt|json|lock|ya?ml)$/i.test(e)) exampleEvidence.add(e);
    }
  }
  const exampleFiles = Array.from(exampleEvidence);

  const languageSection = langList.length
    ? langList.map((l) => `- ${l}: ${structure.languages[l]} files`).join("\n")
    : "- No language files detected";

  const limitations: string[] = [];
  // Binary exclusion is already reported via analysis warnings (which are
  // appended below) — adding it here duplicates the same fact.
  if (coverage.skippedLarge > 0) {
    limitations.push(`- ${coverage.skippedLarge} files exceeded the size limit and were not inspected`);
  }
  if (coverage.coveragePercent < 50) {
    limitations.push(`- Analysis coverage is ${coverage.coveragePercent}% — most files were not individually inspected`);
  }
  if (analysis.manifests.length === 0) {
    limitations.push("- No dependency manifests were found or parsed");
  }
  for (const w of warnings) {
    limitations.push(`- ${w}`);
  }
  if (unmetRequirements.length > 0) {
    unmetRequirements.forEach((r) => {
      limitations.push(`- Requested capability \"${r}\" was not supported by repository evidence.`);
    });
  }

  const requirementsSection = requirements?.trim()
    ? `\n\n## User Requirements (provided, not repository-derived)\n${requirements.trim()}`
    : "";

  const description = info.description ?? `Agent skill generated from the ${repo.owner}/${repo.repo} repository.`;

  const cleanDescription = description.replace(/\s+/g, " ").trim() || `Agent skill for ${repo.owner}/${repo.repo}`;

  const skillMd = `---
name: ${yamlString(skillName)}
description: ${yamlString(cleanDescription)}
version: 1.0.0
source:
  repository: ${yamlString(`${repo.owner}/${repo.repo}`)}
  branch: ${yamlString(repo.branch)}
${repo.subdirectory ? `  subdirectory: ${yamlString(repo.subdirectory)}` : ""}
  analyzedAt: ${new Date().toISOString()}
capabilities:
${relevantCapabilities.map((c) => `  - ${yamlString(c.name)}`).join("\n") || "  - none"}
technologies:
${techList.map((t) => `  - ${yamlString(t)}`).join("\n") || "  - none"}
---

# SKILL: ${skillName}

## Source
- **Repository**: ${repo.owner}/${repo.repo}
- **Branch**: ${repo.branch}
- **Generated**: ${new Date().toISOString()}
- **Analysis coverage**: ${coverage.coveragePercent}% (${coverage.analyzedFiles}/${coverage.totalFiles} files)
${repo.subdirectory ? `- **Analyzed subdirectory**: ${repo.subdirectory}` : ""}${requirementsSection}

## Description
${description}

## When to activate this skill
Use this skill when working with the ${repo.owner}/${repo.repo} codebase — for example when adding features, fixing bugs,${hasTests ? " writing or updating tests," : ""} or integrating with ${techList.slice(0, 4).join(", ") || info.language || "the project's" } patterns. Do not use it for unrelated repositories.

${hasTests ? (() => {
  const testingCap = capabilities.find((c) => c.name === "testing");
  const convMatch = testingCap?.description.match(/, ([^)]+)\)$/);
  const convention = convMatch?.[1] ?? "the repository's existing test layout";
  return `## Test guidance\nTest files were detected in this repository. This project uses ${convention} — follow that layout for new tests and mirror existing test naming.\n`;
})() : ""}
${hasCI ? "## CI/CD\nGitHub Actions workflows are present under `.github/workflows/`. Check workflow definitions before assuming how builds and tests run.\n" : ""}
${hasDocker ? "## Containerisation\nDocker configuration is present. Review the Dockerfile/compose files before changing runtime or deployment behaviour.\n" : ""}
${exampleFiles.length > 0 ? `## Examples available\nExample files detected (use as usage references):\n${exampleFiles.slice(0, 8).map((n) => `- \`${n}\``).join("\n")}\n` : ""}
${readmeFile ? `## Documentation\nStart with \`${readmeFile}\` and the manifest files listed below before changing behaviour.\n` : ""}

## Repository Overview
- Primary language: ${info.language ?? "not detected"}
- License: ${info.license ?? "not specified"}
- Topics: ${info.topics.length ? info.topics.join(", ") : "none"}

## Detected Technologies
${techSection}

## Languages
${languageSection}

## Capabilities
${capabilitiesSection}

## Repository Structure
Top-level directories by file count:
${structure.topDirectories.slice(0, 6).map((d) => `- \`${d.path}/\` (${d.fileCount} files)`).join("\n") || "- (no subdirectories)"}

## Manifests Analyzed
${analysis.manifests.length ? analysis.manifests.map((m) => `- \`${m.path}\`${m.name ? ` — ${m.name}` : ""}${m.version ? ` v${m.version}` : ""}`).join("\n") : "- None found"}

## Limitations
${limitations.length ? limitations.join("\n") : "- No specific limitations recorded during analysis."}

## Evidence
All information in this skill was derived from actual inspection of the repository.
Coverage definition: ${coverage.totalFiles} files in the tree were classified by path and extension;
${coverage.analyzedFiles} files (dependency manifests, configuration, documentation) were individually
fetched and inspected. Source files were classified but their contents were not read — structural
claims (entry points, routes, tests) come from file paths and manifests, not source code review.
`;

  const manifest: SkillManifest = {
    name: skillName,
    version: "1.0.0",
    description: info.description ?? `Agent skill for ${repo.owner}/${repo.repo}`,
    source: {
      repository: `${repo.owner}/${repo.repo}`,
      branch: repo.branch,
      subdirectory: repo.subdirectory ?? undefined,
      analyzedAt: new Date().toISOString(),
    },
    capabilities: relevantCapabilities.map((c) => c.name),
    technologies: techList,
    evidenceCount: coverage.analyzedFiles,
    userRequirements: requirements?.trim() ?? undefined,
  };

  const references: SkillReference[] = [
    ...analysis.manifests.map((m) => ({
      file: m.path,
      purpose: "Dependency manifest — source of technology and capability detection",
    })),
    ...structure.configFiles.slice(0, 15).map((f) => ({
      file: f,
      purpose: "Configuration file — informs tooling and build setup",
    })),
    ...structure.docFiles.slice(0, 10).map((f) => ({
      file: f,
      purpose: "Documentation — informs usage and onboarding context",
    })),
  ];

  return {
    name: skillName,
    description: manifest.description,
    skillMd,
    manifest,
    references,
    warnings,
  };
}

export function validateSkill(skill: GeneratedSkill): ValidationReport {
  const checks: ValidationReport["checks"] = [];

  // Required content checks
  checks.push({
    name: "SKILL.md present",
    status: skill.skillMd.length > 100 ? "pass" : "fail",
    detail: `${skill.skillMd.length} characters generated`,
  });

  // Claude Desktop requires SKILL.md to start with --- YAML frontmatter
  // containing name and description. This is the exact failure rejected
  // by Claude's skill uploader, so it must be a hard check.
  const hasFrontmatter =
    skill.skillMd.startsWith("---") &&
    /^---\r?\n/.test(skill.skillMd) &&
    !skill.skillMd.startsWith("﻿");
  const fmMatch = skill.skillMd.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const fmBlock = fmMatch?.[1] ?? "";
  const hasFmName = /^name:\s*\S+/m.test(fmBlock);
  const hasFmDescription = /^description:\s*\S+/m.test(fmBlock);
  checks.push({
    name: "YAML frontmatter present",
    status: hasFrontmatter && fmMatch ? "pass" : "fail",
    detail: hasFrontmatter
      ? fmMatch
        ? "Frontmatter block found at start of SKILL.md"
        : "Opening --- found but closing --- missing"
      : "SKILL.md does not start with --- YAML delimiter",
  });
  checks.push({
    name: "Frontmatter name",
    status: hasFmName ? "pass" : "fail",
    detail: hasFmName ? "name field present in frontmatter" : "name field missing from frontmatter",
  });
  checks.push({
    name: "Frontmatter description",
    status: hasFmDescription ? "pass" : "fail",
    detail: hasFmDescription
      ? "description field present in frontmatter"
      : "description field missing from frontmatter",
  });

  checks.push({
    name: "Manifest valid",
    status: skill.manifest.name && skill.manifest.version ? "pass" : "fail",
    detail: `name: ${skill.manifest.name}, version: ${skill.manifest.version}`,
  });

  checks.push({
    name: "Source repository recorded",
    status: skill.manifest.source.repository ? "pass" : "fail",
    detail: skill.manifest.source.repository,
  });

  checks.push({
    name: "Evidence references",
    status:
      skill.references.length > 0
        ? "pass"
        : "warn",
    detail: `${skill.references.length} file reference${skill.references.length === 1 ? "" : "s"} traced`,
  });

  checks.push({
    name: "Capabilities documented",
    status: skill.manifest.capabilities.length > 0 ? "pass" : "warn",
    detail:
      skill.manifest.capabilities.length > 0
        ? `${skill.manifest.capabilities.length} capabilities extracted`
        : "No capabilities were extractable from repository evidence",
  });

  checks.push({
    name: "Analysis coverage",
    status:
      skill.manifest.evidenceCount > 0
        ? skill.manifest.evidenceCount >= 5
          ? "pass"
          : "warn"
        : "fail",
    detail: `${skill.manifest.evidenceCount} files individually inspected`,
  });

  checks.push({
    name: "Limitations declared",
    status: skill.skillMd.includes("## Limitations") ? "pass" : "fail",
    detail: skill.skillMd.includes("No specific limitations recorded")
      ? "No limitations found during analysis"
      : "Limitations section present with recorded gaps",
  });

  for (const w of skill.warnings) {
    checks.push({
      name: "Analysis warning",
      status: "warn",
      detail: w,
    });
  }

  const summary = {
    passed: checks.filter((c) => c.status === "pass").length,
    warnings: checks.filter((c) => c.status === "warn").length,
    info: checks.filter((c) => c.status === "info").length,
    failed: checks.filter((c) => c.status === "fail").length,
  };

  return {
    valid: summary.failed === 0,
    checks,
    summary,
  };
}