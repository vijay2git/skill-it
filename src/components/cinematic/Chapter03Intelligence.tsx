"use client";

import { useEffect, useRef } from "react";

export function Chapter03Intelligence({ registerRef }: { registerRef?: (el: HTMLElement | null) => void }) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    registerRef?.(sectionRef.current);
    return () => registerRef?.(null);
  }, [registerRef]);

  const analysisCapabilities = [
    { name: "DEPENDENCY MAPS", description: "Full transitive dependency resolution with version conflict detection" },
    { name: "ARCHITECTURE RELATIONSHIPS", description: "Module coupling, layer boundaries, circular dependency identification" },
    { name: "FILE CLASSIFICATIONS", description: "Source, test, config, documentation, asset — each tagged by role" },
    { name: "CAPABILITY EXTRACTION", description: "CLI commands, API endpoints, hooks, events, plugins, transformers" },
    { name: "EVIDENCE REFERENCES", description: "Every finding traced to specific file paths and line ranges" },
    { name: "CONFIDENCE & COVERAGE", description: "Quantified analysis completeness with explicit gaps reported" },
  ];

  return (
    <section
      ref={sectionRef}
      data-chapter-id="intelligence"
      id="intelligence"
      className="relative min-h-screen flex items-center overflow-hidden"
      aria-labelledby="intelligence-heading"
    >
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse at 30% 20%, rgba(183, 110, 61, 0.08) 0%, transparent 50%),
            radial-gradient(ellipse at 70% 80%, rgba(165, 161, 143, 0.04) 0%, transparent 50%),
            #11110F
          `,
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 container-wide py-24">
        <p className="technical-label mb-6">
          CHAPTER 03 — INTELLIGENCE
        </p>

        <h2
          id="intelligence-heading"
          className="editorial-heading text-4xl sm:text-5xl lg:text-6xl font-light leading-[1.1] mb-8"
        >
          Understand the system.<br />
          <span className="text-copper-gradient">Not just its files.</span>
        </h2>

        <p className="ui-text text-lg mb-16 max-w-2xl">
          The analysis engine identifies reusable patterns, conventions, tools, and capabilities
          from repository evidence. Every conclusion has a source.
        </p>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {analysisCapabilities.map((capability, index) => (
            <div
              key={capability.name}
              className="card p-6 hover:border-copper/30 transition-all duration-300"
            >
              <p className="technical-label mb-2">{capability.name}</p>
              <p className="ui-text-muted text-sm">{capability.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-20">
          <div className="card-elevated p-8 max-w-4xl">
            <p className="technical-label mb-4">ANALYSIS PIPELINE</p>
            <div className="grid md:grid-cols-5 gap-4 text-center">
              {[
                { num: "1", label: "CLONE", desc: "Shallow fetch" },
                { num: "2", label: "PARSE", desc: "AST analysis" },
                { num: "3", label: "INFER", desc: "Pattern match" },
                { num: "4", label: "EXTRACT", desc: "Capabilities" },
                { num: "5", label: "VALIDATE", desc: "Evidence check" },
              ].map((step) => (
                <div key={step.num} className="p-4">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-lg border border-copper/30 flex items-center justify-center">
                    <span className="technical-label text-xs">{step.num}</span>
                  </div>
                  <p className="technical-label">{step.label}</p>
                  <p className="ui-text-muted text-xs mt-1">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}