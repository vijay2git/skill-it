"use client";

import { useEffect, useRef, useState, useCallback } from "react";

interface ScrollObserverOptions {
  threshold?: number | number[];
  rootMargin?: string;
  triggerOnce?: boolean;
  onEnter?: () => void;
  onLeave?: () => void;
}

export function useScrollObserver(options: ScrollObserverOptions = {}) {
  const {
    threshold = 0.1,
    rootMargin = "0px",
    triggerOnce = false,
    onEnter,
    onLeave,
  } = options;

  const [isIntersecting, setIsIntersecting] = useState(false);
  const [hasTriggered, setHasTriggered] = useState(false);
  const elementRef = useRef<HTMLElement | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const setRef = useCallback((node: HTMLElement | null) => {
    elementRef.current = node;
  }, []);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    if (triggerOnce && hasTriggered) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const intersecting = entry.isIntersecting;

        setIsIntersecting(intersecting);

        if (intersecting) {
          onEnter?.();
          if (triggerOnce) {
            setHasTriggered(true);
          }
        } else {
          onLeave?.();
        }
      },
      { threshold, rootMargin }
    );

    observerRef.current.observe(element);

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [threshold, rootMargin, triggerOnce, hasTriggered, onEnter, onLeave]);

  return { ref: setRef, isIntersecting, hasTriggered };
}

export function useScrollPosition() {
  const [scrollY, setScrollY] = useState(0);
  const [scrollDirection, setScrollDirection] = useState<"up" | "down">("down");
  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  useEffect(() => {
    const handleScroll = () => {
      if (!ticking.current) {
        window.requestAnimationFrame(() => {
          const currentScrollY = window.scrollY;
          setScrollDirection(currentScrollY > lastScrollY.current ? "down" : "up");
          setScrollY(currentScrollY);
          lastScrollY.current = currentScrollY;
          ticking.current = false;
        });
        ticking.current = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return { scrollY, scrollDirection };
}

export function useParallax(speed: number = 0.5) {
  const { scrollY } = useScrollPosition();
  const elementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const updateTransform = () => {
      const rect = element.getBoundingClientRect();
      const elementTop = rect.top + window.scrollY;
      const elementHeight = rect.height;
      const viewportHeight = window.innerHeight;

      const scrollProgress = (scrollY + viewportHeight - elementTop) / (viewportHeight + elementHeight);

      if (scrollProgress >= 0 && scrollProgress <= 1) {
        const translateY = (scrollProgress - 0.5) * elementHeight * speed;
        element.style.transform = `translateY(${translateY}px)`;
      }
    };

    updateTransform();
    window.addEventListener("scroll", updateTransform, { passive: true });
    window.addEventListener("resize", updateTransform, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateTransform);
      window.removeEventListener("resize", updateTransform);
    };
  }, [scrollY, speed]);

  return elementRef;
}

export function useReducedMotion(): boolean {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);

    const handler = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
    };

    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  return reducedMotion;
}