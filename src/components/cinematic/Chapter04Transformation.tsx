"use client";

import { useEffect, useRef } from "react";
import { VideoBackground } from "./VideoBackground";

export function Chapter04Transformation({ registerRef }: { registerRef?: (el: HTMLElement | null) => void }) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    registerRef?.(sectionRef.current);
    return () => registerRef?.(null);
  }, [registerRef]);

  const transformationStages = [
    { stage: "GITHUB REPOSITORY", description: "Raw source code, manifests, documentation" },
    { stage: "REPOSITORY ANALYSIS", description: "Structure, dependencies, conventions extracted" },
    { stage: "CAPABILITY EXTRACTION", description: "Reusable patterns identified and catalogued" },
    { stage: "SKILL GENERATION", description: "Structured skill documents authored" },
    { stage: "VALIDATION", description: "Evidence-checked, coverage measured" },
    { stage: "EXPORT", description: "Ready-to-use skill package delivered" },
  ];

  return (
    <section
      ref={sectionRef}
      data-chapter-id="transformation"
      id="transformation"
      className="relative min-h-screen flex items-center overflow-hidden"
      aria-labelledby="transformation-heading"
    >
      <VideoBackground
        src="/assets/transformation/transformation.mp4"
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
            linear-gradient(180deg, #11110F 0%, transparent 35%, #11110F 100%)
          `,
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 container-wide py-24">
        <p className="technical-label mb-6">
          CHAPTER 04 — TRANSFORMATION
        </p>

        <h2
          id="transformation-heading"
          className="editorial-heading text-4xl sm:text-5xl lg:text-6xl font-light leading-[1.1] mb-8"
        >
          From repository<br />
          <span className="text-copper-gradient">to capability.</span>
        </h2>

        <div className="grid md:grid-cols-6 gap-4 mb-16">
          {transformationStages.map((stage, index) => (
            <div
              key={stage.stage}
              className="relative card p-6 text-center"
            >
              <p className="technical-label mb-2">{stage.stage}</p>
              <p className="ui-text-muted text-sm">{stage.description}</p>
              {index < transformationStages.length - 1 && (
                <div className="absolute top-1/2 right-0 translate-y-[-50%] translate-x-[50%] hidden md:block">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-copper/40">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>

        <div>
          <div className="aspect-video rounded-lg overflow-hidden border border-stone/20 relative">
            <VideoBackground
              src="/assets/transformation/code-organization.mp4"
              playOnView
              loop
              muted
              className="w-full h-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-transparent" />
          </div>
        </div>

        <div className="mt-16">
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            <div className="card-elevated p-6 text-center">
              <p className="technical-label mb-1">REPOSITORIES PROCESSED</p>
              <p className="technical-value text-4xl font-light text-copper">1,247</p>
            </div>
            <div className="card-elevated p-6 text-center">
              <p className="technical-label mb-1">SKILLS GENERATED</p>
              <p className="technical-value text-4xl font-light">3,891</p>
            </div>
            <div className="card-elevated p-6 text-center">
              <p className="technical-label mb-1">VALIDATION RATE</p>
              <p className="technical-value text-4xl font-light text-copper">98.7%</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}