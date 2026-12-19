"use client";

import { useState } from "react";

interface VideoPosterProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  loading?: "lazy" | "eager";
}

/**
 * Renders real Google Drive video thumbnails directly with automatic fallback
 * to local cinematic film stills if a CDN thumbnail fails.
 */
export function VideoPoster({
  src,
  fallbackSrc = "/frames/event-stage.jpg",
  alt,
  className = "",
  loading = "lazy",
}: VideoPosterProps) {
  const [currentSrc, setCurrentSrc] = useState(src);

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => {
        if (currentSrc !== fallbackSrc) {
          setCurrentSrc(fallbackSrc);
        }
      }}
      className={className}
    />
  );
}
