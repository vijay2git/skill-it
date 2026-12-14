"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface VideoBackgroundProps {
  src: string;
  poster?: string;
  className?: string;
  playOnView?: boolean;
  loop?: boolean;
  muted?: boolean;
  autoPlay?: boolean;
  preload?: "none" | "metadata" | "auto";
}

export function VideoBackground({
  src,
  poster,
  className,
  playOnView = true,
  loop = true,
  muted = true,
  preload = "metadata",
}: VideoBackgroundProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (playOnView) {
      observerRef.current = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry.isIntersecting) {
            video.play().catch(() => {
              // Autoplay prevented
            });
          } else {
            video.pause();
          }
        },
        { rootMargin: "100px", threshold: 0.1 }
      );
      observerRef.current.observe(video);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [playOnView, src]);

  const handleError = () => {
    setHasError(true);
  };

  if (hasError) {
    if (poster) {
      return (
        <div
          className={cn("video-bg", className)}
          style={{
            backgroundImage: `url(${poster})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
          aria-hidden="true"
        />
      );
    }
    return null;
  }

  return (
    <video
      ref={videoRef}
      className={cn("video-bg", className)}
      src={src}
      poster={poster}
      loop={loop}
      muted={muted}
      playsInline
      preload={preload}
      onError={handleError}
      aria-hidden="true"
    />
  );
}