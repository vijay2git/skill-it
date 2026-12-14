"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { useScrollPosition } from "@/hooks/useScrollObserver";

const chapters = [
  { id: "archive", label: "01 ARCHIVE" },
  { id: "raw-repository", label: "02 RAW REPOSITORY" },
  { id: "intelligence", label: "03 INTELLIGENCE" },
  { id: "transformation", label: "04 TRANSFORMATION" },
  { id: "validation", label: "05 VALIDATION" },
  { id: "result", label: "06 RESULT" },
  { id: "enter-archive", label: "07 ENTER" },
];

interface NavigationProps {
  activeChapter?: string;
  chapterIds?: string[];
}

export function Navigation({ activeChapter: externalActiveChapter, chapterIds }: NavigationProps) {
  const [internalActiveChapter, setInternalActiveChapter] = useState(0);
  const { scrollY, scrollDirection } = useScrollPosition();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    setIsScrolled(scrollY > 100);
  }, [scrollY]);

  const activeIndex = externalActiveChapter && chapterIds
    ? chapterIds.indexOf(externalActiveChapter)
    : internalActiveChapter;

  const scrollToChapter = (chapterId: string) => {
    const element = document.getElementById(chapterId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <nav
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          isScrolled ? "bg-obsidian/95 backdrop-blur border-b border-stone/10" : "bg-transparent"
        )}
        aria-label="Main navigation"
      >
        <div className="container-wide">
          <div className="flex items-center justify-between h-16 md:h-20">
            <a href="/" className="flex items-center gap-2" aria-label="SKILL-IT Home">
              <span className="editorial-heading text-xl font-light">SKILL-IT</span>
              <span className="technical-label text-xs text-copper hidden sm:inline">REPOSITORY ARCHIVE</span>
            </a>

            <div className="hidden xl:flex items-center gap-4 min-w-[0]">
              {chapters.map((chapter, index) => (
                <button
                  key={chapter.id}
                  onClick={() => scrollToChapter(chapter.id)}
                  className={cn(
                    "technical-label text-[10px] whitespace-nowrap transition-colors flex-shrink-0",
                    activeIndex === index ? "text-copper" : "text-stone hover:text-parchment"
                  )}
                  aria-current={activeIndex === index ? "location" : undefined}
                >
                  {chapter.label}
                </button>
              ))}
            </div>

            <a
              href="#enter-archive"
              className="hidden md:inline-flex btn btn-primary text-sm"
              onClick={(e) => {
                e.preventDefault();
                scrollToChapter("enter-archive");
              }}
            >
              Start Building
            </a>
          </div>
        </div>
      </nav>

      <div
        className="fixed right-6 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col items-end gap-3"
        aria-label="Chapter progress"
      >
        {chapters.map((chapter, index) => (
          <button
            key={chapter.id}
            onClick={() => scrollToChapter(chapter.id)}
            className="relative group"
            aria-label={chapter.label}
            aria-current={activeIndex === index ? "location" : undefined}
          >
            <div
              className={cn(
                "w-2 h-2 rounded-full transition-all duration-300",
                activeIndex === index
                  ? "bg-copper w-3"
                  : "bg-stone/30 hover:bg-copper/50"
              )}
            />
            <span
              className={cn(
                "absolute right-10 top-1/2 -translate-y-1/2 technical-label text-xs whitespace-nowrap opacity-0 invisible transition-all duration-200 group-hover:opacity-100 group-hover:visible",
                activeIndex === index ? "opacity-100 visible text-copper" : ""
              )}
            >
              {chapter.label}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}