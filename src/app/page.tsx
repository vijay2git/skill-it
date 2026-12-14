"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Navigation } from "@/components/layout/Navigation";
import { Chapter01Archive } from "@/components/cinematic/Chapter01Archive";
import { Chapter02RawRepository } from "@/components/cinematic/Chapter02RawRepository";
import { Chapter03Intelligence } from "@/components/cinematic/Chapter03Intelligence";
import { Chapter04Transformation } from "@/components/cinematic/Chapter04Transformation";
import { Chapter05Validation } from "@/components/cinematic/Chapter05Validation";
import { Chapter06Result } from "@/components/cinematic/Chapter06Result";
import { Chapter07EnterArchive } from "@/components/cinematic/Chapter07EnterArchive";
import { useScrollObserver } from "@/hooks/useScrollObserver";

const chapterIds = [
  "archive",
  "raw-repository",
  "intelligence",
  "transformation",
  "validation",
  "result",
  "enter-archive",
];

export default function Home() {
  const [activeChapter, setActiveChapter] = useState(0);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const chapterRefs = useRef<Map<string, HTMLElement>>(new Map());

  const registerChapterRef = useCallback((id: string, element: HTMLElement | null) => {
    if (element) {
      chapterRefs.current.set(id, element);
    } else {
      chapterRefs.current.delete(id);
    }
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = chapterIds.indexOf(entry.target.id);
            if (index !== -1) {
              setActiveChapter(index);
            }
          }
        });
      },
      {
        rootMargin: "-20% 0px -60% 0px",
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
      }
    );

    chapterRefs.current.forEach((element) => {
      observer.observe(element);
    });

    observerRef.current = observer;

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-obsidian">
      <Navigation />

      <main className="relative pt-16 md:pt-20" id="main-content">
        <Chapter01Archive registerRef={(el) => registerChapterRef("archive", el)} />
        <Chapter02RawRepository registerRef={(el) => registerChapterRef("raw-repository", el)} />
        <Chapter03Intelligence registerRef={(el) => registerChapterRef("intelligence", el)} />
        <Chapter04Transformation registerRef={(el) => registerChapterRef("transformation", el)} />
        <Chapter05Validation registerRef={(el) => registerChapterRef("validation", el)} />
        <Chapter06Result registerRef={(el) => registerChapterRef("result", el)} />
        <Chapter07EnterArchive registerRef={(el) => registerChapterRef("enter-archive", el)} />
      </main>

      <footer className="relative border-t border-stone/10 py-8">
        <div className="container-wide">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="editorial-heading text-lg font-light">SKILL-IT</span>
              <span className="technical-label text-xs text-copper">REPOSITORY ARCHIVE</span>
            </div>
            <p className="ui-text-muted text-sm">
              Repositories in. Agent skills out.
            </p>
            <div className="flex items-center gap-6">
              <a href="#" className="technical-label hover:text-copper transition-colors">Documentation</a>
              <a href="#" className="technical-label hover:text-copper transition-colors">API Reference</a>
              <a href="#" className="technical-label hover:text-copper transition-colors">GitHub</a>
            </div>
          </div>
        </div>
      </footer>

      <style jsx global>{`
        .reveal-on-scroll {
          opacity: 0;
          transform: translateY(40px);
          transition: opacity 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94), transform 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }
        .reveal-on-scroll.is-visible {
          opacity: 1;
          transform: translateY(0);
        }
        .reveal-on-scroll.stagger-1 { transition-delay: 0.1s; }
        .reveal-on-scroll.stagger-2 { transition-delay: 0.2s; }
        .reveal-on-scroll.stagger-3 { transition-delay: 0.3s; }
        .reveal-on-scroll.stagger-4 { transition-delay: 0.4s; }
        .reveal-on-scroll.stagger-5 { transition-delay: 0.5s; }

        @media (prefers-reduced-motion: reduce) {
          .reveal-on-scroll {
            opacity: 1;
            transform: none;
            transition: none;
          }
        }
      `}</style>
    </div>
  );
}