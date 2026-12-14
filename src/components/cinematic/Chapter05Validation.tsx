"use client";

import { useEffect, useRef } from "react";

export function Chapter05Validation({ registerRef }: { registerRef?: (el: HTMLElement | null) => void }) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    registerRef?.(sectionRef.current);
    return () => registerRef?.(null);
  }, [registerRef]);

  const validationChecks = [
    { name: "REQUIRED FILES", status: "pass", detail: "SKILL.md, manifest.json, references/ present" },
    { name: "METADATA VALIDATION", status: "pass", detail: "Schema v1.2 compliant, all required fields" },
    { name: "STRUCTURE CHECKS", status: "pass", detail: "File hierarchy matches specification" },
    { name: "EVIDENCE TRACEABILITY", status: "warn", detail: "3 capabilities lack direct file references" },
    { name: "COVERAGE INDICATORS", status: "pass", detail: "87% repository surface analyzed" },
    { name: "MISSING INFORMATION", status: "warn", detail: "2 undocumented CLI flags detected" },
    { name: "UNSUPPORTED FORMATS", status: "info", detail: "4 binary assets excluded from analysis" },
    { name: "EXTRACTION LIMITATIONS", status: "info", detail: "Dynamic imports not fully resolved" },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pass": return "text-copper";
      case "warn": return "text-amber-400";
      case "info": return "text-stone";
      default: return "text-stone";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pass":
        return (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-copper">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        );
      case "warn":
        return (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-amber-400">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        );
      case "info":
        return (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-stone">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <section
      ref={sectionRef}
      data-chapter-id="validation"
      id="validation"
      className="relative min-h-screen flex items-center overflow-hidden"
      aria-labelledby="validation-heading"
    >
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse at 50% 50%, rgba(183, 110, 61, 0.05) 0%, transparent 70%),
            #11110F
          `,
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 container-wide py-24">
        <p className="technical-label mb-6">
          CHAPTER 05 — VALIDATION
        </p>

        <h2
          id="validation-heading"
          className="editorial-heading text-4xl sm:text-5xl lg:text-6xl font-light leading-[1.1] mb-8"
        >
          Generated with evidence.<br />
          <span className="text-copper-gradient">Checked before export.</span>
        </h2>

        <p className="ui-text text-lg mb-16 max-w-2xl">
          Every generated skill passes through a rigorous validation pipeline. No fake success states.
          All validation states reflect actual backend output.
        </p>

        <div className="card-elevated overflow-hidden">
          <div className="grid grid-cols-4 border-b border-stone/20 px-6 py-4">
            <div className="technical-label">CHECK</div>
            <div className="technical-label">STATUS</div>
            <div className="technical-label">DETAIL</div>
            <div className="technical-label text-right">CODE</div>
          </div>
          <div className="divide-y divide-stone/10">
            {validationChecks.map((check, index) => (
              <div
                key={check.name}
                className="grid grid-cols-4 px-6 py-4 hover:bg-stone/5 transition-colors"
              >
                <div className="flex items-center">
                  <p className="technical-label">{check.name}</p>
                </div>
                <div className="flex items-center">
                  {getStatusIcon(check.status)}
                  <span className={`ml-2 technical-label ${getStatusColor(check.status)}`}>{check.status.toUpperCase()}</span>
                </div>
                <div className="flex items-center">
                  <p className="ui-text-muted text-sm">{check.detail}</p>
                </div>
                <div className="flex items-center justify-end">
                  <code className="technical-value text-xs">VAL-{String(index + 1).padStart(3, "0")}</code>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16">
          <div className="card-elevated p-8 max-w-3xl">
            <p className="technical-label mb-4">VALIDATION SUMMARY</p>
            <div className="grid md:grid-cols-4 gap-6 text-center">
              <div>
                <p className="technical-value text-3xl font-light text-copper">5</p>
                <p className="technical-label mt-1">PASSED</p>
              </div>
              <div>
                <p className="technical-value text-3xl font-light text-amber-400">2</p>
                <p className="technical-label mt-1">WARNINGS</p>
              </div>
              <div>
                <p className="technical-value text-3xl font-light text-stone">2</p>
                <p className="technical-label mt-1">INFO</p>
              </div>
              <div>
                <p className="technical-value text-3xl font-light">0</p>
                <p className="technical-label mt-1">FAILED</p>
              </div>
            </div>
            <p className="ui-text-muted text-sm mt-6 text-center">
              Skills with warnings are exportable. Review warnings before deployment.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}