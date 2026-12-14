"use client";

import { useEffect, useRef, useState, useCallback } from "react";

export function useChapterObserver(chapterIds: string[]) {
  const [activeChapter, setActiveChapter] = useState(chapterIds[0] ?? "");
  const sectionRefs = useRef(new Map<string, HTMLElement>());

  const registerChapterRef = useCallback(
    (id: string, el: HTMLElement | null) => {
      if (el) {
        sectionRefs.current.set(id, el);
      } else {
        sectionRefs.current.delete(id);
      }
    },
    []
  );

  useEffect(() => {
    const elements = Array.from(sectionRefs.current.values());
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // Pick the most visible entry crossing the middle band of the viewport
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          const id = (visible[0].target as HTMLElement).dataset.chapterId;
          if (id) setActiveChapter(id);
        }
      },
      { threshold: [0.25, 0.5], rootMargin: "-20% 0px -20% 0px" }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [chapterIds.join("|")]);

  return { activeChapter, registerChapterRef };
}
