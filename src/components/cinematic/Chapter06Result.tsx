"use client";

import { useEffect, useRef } from "react";
import { VideoBackground } from "./VideoBackground";

export function Chapter06Result({ registerRef }: { registerRef?: (el: HTMLElement | null) => void }) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    registerRef?.(sectionRef.current);
    return () => registerRef?.(null);
  }, [registerRef]);

  const skillPackageContents = [
    { name: "SKILL.md", description: "Primary skill definition with capabilities, tools, and usage" },
    { name: "manifest.json", description: "Machine-readable skill metadata and dependencies" },
    { name: "references/", description: "Repository evidence mapping for each capability" },
    { name: "examples/", description: "Usage patterns and integration samples" },
    { name: "tools/", description: "Tool descriptions with schemas and invocation patterns" },
    { name: "limitations.md", description: "Known gaps, unsupported formats, extraction boundaries" },
  ];

  const sampleSkillMd = `# SKILL: repository-analyzer

## Description
Analyzes GitHub repositories to extract structure, dependencies, conventions, and reusable capabilities for AI agent integration.

## Capabilities
- **repository-clone**: Shallow clone with sparse checkout support
- **manifest-parse**: package.json, Cargo.toml, go.mod, pyproject.toml, pom.xml
- **ast-analysis**: TypeScript, Python, Go, Rust, Java parsers
- **capability-extract**: CLI commands, API endpoints, hooks, events
- **evidence-map**: File-to-capability traceability matrix

## Tools
- \`clone_repository(url, branch?, subdir?)\` → RepositoryHandle
- \`parse_manifests(handle)\` → ManifestData
- \`analyze_ast(handle, patterns)\` → ASTFindings
- \`extract_capabilities(findings)\` → Capability[]
- \`validate_skill(skill)\` → ValidationReport
- \`export_package(skill, format)\` → SkillPackage

## Evidence
All capabilities traced to source files in \`references/\` directory.

## Limitations
- Dynamic imports require runtime analysis
- Binary assets excluded
- Private repo access needs authentication
- Monorepo subdirectory detection heuristic`;

  return (
    <section
      ref={sectionRef}
      data-chapter-id="result"
      id="result"
      className="relative min-h-screen flex items-center overflow-hidden"
      aria-labelledby="result-heading"
    >
      <VideoBackground
        src="/assets/finale/skill-package.mp4"
        playOnView
        loop
        muted
        className="opacity-50"
      />

      <div
        className="absolute inset-0 video-overlay"
        style={{
          background: `
            radial-gradient(ellipse at center, transparent 0%, #11110F 80%),
            linear-gradient(180deg, #11110F 0%, transparent 40%, #11110F 100%)
          `,
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 container-wide py-24">
        <p className="technical-label mb-6">
          CHAPTER 06 — THE RESULT
        </p>

        <h2
          id="result-heading"
          className="editorial-heading text-4xl sm:text-5xl lg:text-6xl font-light leading-[1.1] mb-8"
        >
          Your next agent skill<br />
          <span className="text-copper-gradient">starts here.</span>
        </h2>

        <div className="grid lg:grid-cols-2 gap-16">
          <div>
            <p className="ui-text text-lg mb-8 max-w-xl">
              The generated skill package is a tangible, structured deliverable — not text dumped into a folder.
              Every file serves a purpose. Every capability has evidence.
            </p>

            <div className="space-y-3">
              {skillPackageContents.map((item) => (
                <div
                  key={item.name}
                  className="flex items-start gap-4 p-4 card hover:border-copper/30 transition-all duration-300"
                >
                  <code className="technical-value flex-shrink-0 px-3 py-1 bg-stone/10 rounded">{item.name}</code>
                  <p className="ui-text-muted text-sm mt-0.5">{item.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="card-elevated overflow-hidden">
              <div className="flex items-center gap-2 px-4 py-3 border-b border-stone/20">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/60" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/60" />
                  <div className="w-3 h-3 rounded-full bg-green-500/60" />
                </div>
                <span className="technical-label ml-4 flex-1 text-center">SKILL.md</span>
                <span className="technical-value text-xs">3.2 KB</span>
              </div>
              <pre className="p-6 overflow-x-auto max-h-[500px]">
                <code className="technical-value text-sm leading-relaxed">{sampleSkillMd}</code>
              </pre>
            </div>
          </div>
        </div>

        <div className="mt-20">
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <div className="card-elevated p-6 text-center">
              <p className="technical-label mb-1">SKILLS IN PACKAGE</p>
              <p className="technical-value text-4xl font-light text-copper">1</p>
            </div>
            <div className="card-elevated p-6 text-center">
              <p className="technical-label mb-1">CAPABILITIES</p>
              <p className="technical-value text-4xl font-light">5</p>
            </div>
            <div className="card-elevated p-6 text-center">
              <p className="technical-label mb-1">EVIDENCE REFS</p>
              <p className="technical-value text-4xl font-light text-copper">23</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}