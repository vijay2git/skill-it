"use client";

import { useEffect, useRef } from "react";
import { VideoBackground } from "./VideoBackground";

export function Chapter01Archive({ registerRef }: { registerRef?: (el: HTMLElement | null) => void }) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    registerRef?.(sectionRef.current);
    return () => registerRef?.(null);
  }, [registerRef]);

  return (
    <section
      ref={sectionRef}
      data-chapter-id="archive"
      id="archive"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      aria-labelledby="archive-heading"
    >
      <VideoBackground
        src="/assets/hero/hero-archive.mp4"
        playOnView
        loop
        muted
        className="opacity-60"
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

      <div className="relative z-10 container-narrow text-center py-20">
        <p className="technical-label mb-6">
          CHAPTER 01 — THE ARCHIVE
        </p>

        <h1
          id="archive-heading"
          className="editorial-heading text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-light leading-[1.05] mb-8"
        >
          Your repositories.<br />
          <span className="text-copper-gradient">Their next evolution.</span>
        </h1>

        <p className="ui-text text-lg sm:text-xl lg:text-2xl max-w-3xl mx-auto mb-12 text-balance">
          Turn any GitHub repository into structured, reusable skills for AI coding agents.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <a href="#enter-archive" className="btn btn-primary btn-lg w-full sm:w-auto focus-ring">
            Enter the Archive
          </a>
          <a href="#raw-repository" className="btn btn-secondary btn-lg w-full sm:w-auto focus-ring">
            Explore the Process
          </a>
        </div>

        <div className="mt-16">
          <div className="flex items-center justify-center gap-8 text-xs flex-wrap">
            <div className="flex items-center gap-2">
              <span className="technical-label">VERSION</span>
              <span className="technical-value">1.0.0</span>
            </div>
            <div className="w-px h-4 bg-stone/30" />
            <div className="flex items-center gap-2">
              <span className="technical-label">STATUS</span>
              <span className="technical-value text-copper">ACTIVE</span>
            </div>
            <div className="w-px h-4 bg-stone/30" />
            <div className="flex items-center gap-2">
              <span className="technical-label">ARCHIVE</span>
              <span className="technical-value">ONLINE</span>
            </div>
          </div>
        </div>
      </div>

      <div className="scroll-indicator" aria-hidden="true">
        <span>SCROLL</span>
      </div>
    </section>
  );
}