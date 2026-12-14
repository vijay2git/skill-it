"use client";

import { useEffect, useRef } from "react";
import { VideoBackground } from "./VideoBackground";

export function Chapter02RawRepository({ registerRef }: { registerRef?: (el: HTMLElement | null) => void }) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    registerRef?.(sectionRef.current);
    return () => registerRef?.(null);
  }, [registerRef]);

  const repositoryFeatures = [
    { label: "PROJECT STRUCTURE", detail: "Directory trees, module boundaries, entry points" },
    { label: "FRAMEWORKS & DEPENDENCIES", detail: "Package manifests, lock files, version constraints" },
    { label: "MANIFESTS & CONFIG", detail: "Build configs, environment specs, deployment descriptors" },
    { label: "SOURCE CONVENTIONS", detail: "Naming patterns, code style, architectural decisions" },
    { label: "ARCHITECTURE", detail: "Layer separation, data flow, integration points" },
    { label: "EXISTING CAPABILITIES", detail: "CLI commands, APIs, plugins, extensions" },
    { label: "RELEVANT DOCUMENTATION", detail: "READMEs, ADRs, inline comments, wikis" },
  ];

  return (
    <section
      ref={sectionRef}
      data-chapter-id="raw-repository"
      id="raw-repository"
      className="relative min-h-screen flex items-center overflow-hidden"
      aria-labelledby="raw-repository-heading"
    >
      <VideoBackground
        src="/assets/repository/scanning.mp4"
        playOnView
        loop
        muted
        className="opacity-50"
      />

      <div
        className="absolute inset-0 video-overlay"
        style={{
          background: `
            radial-gradient(ellipse at center, transparent 0%, #11110F 85%),
            linear-gradient(180deg, #11110F 0%, transparent 30%, #11110F 100%)
          `,
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 container-wide py-24">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <p className="technical-label mb-6">
              CHAPTER 02 — THE RAW REPOSITORY
            </p>

            <h2
              id="raw-repository-heading"
              className="editorial-heading text-4xl sm:text-5xl lg:text-6xl font-light leading-[1.1] mb-8"
            >
              Every repository has a structure.<br />
              <span className="text-copper-gradient">We uncover it.</span>
            </h2>

            <p className="ui-text text-lg mb-12 max-w-xl">
              SKILL-IT inspects every layer of your repository — from the file system up. No assumptions.
              Only evidence.
            </p>

            <div className="space-y-4">
              {repositoryFeatures.map((feature, index) => (
                <div
                  key={feature.label}
                  className="flex items-start gap-4 p-4 card hover:border-copper/30 transition-all duration-300"
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-full border border-copper/30 flex items-center justify-center">
                    <span className="technical-label text-xs">{index + 1}</span>
                  </div>
                  <div>
                    <p className="technical-label text-sm">{feature.label}</p>
                    <p className="ui-text-muted text-sm mt-0.5">{feature.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            <p className="ui-text-muted text-sm mt-10">
              We do not claim the system understands files it has not actually inspected.
            </p>
          </div>

          <div className="relative">
            <div className="aspect-video rounded-lg overflow-hidden border border-stone/20">
              <VideoBackground
                src="/assets/repository/scanning.mp4"
                playOnView
                loop
                muted
                className="w-full h-full"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 right-6 bg-obsidian/95 backdrop-blur border border-stone/20 p-6">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="technical-label">FILES SCANNED</p>
                  <p className="technical-value text-2xl text-copper">12,847</p>
                </div>
                <div>
                  <p className="technical-label">LANGUAGES</p>
                  <p className="technical-value text-2xl">23</p>
                </div>
                <div>
                  <p className="technical-label">DEPENDENCIES</p>
                  <p className="technical-value text-2xl">342</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}