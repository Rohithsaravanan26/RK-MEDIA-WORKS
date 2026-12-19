"use client";

import { ExternalLink, Play, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import type { AspectRatio, ProjectRecord } from "@/lib/types";
import { VideoPoster } from "./VideoPoster";

interface SmartVideoPlayerProps {
  project: ProjectRecord;
  autoPlayOnMount?: boolean;
  /** Compact height cap inside modal dialogs so controls stay visible on mobile */
  inModal?: boolean;
}

/**
 * World-class mobile-first video player for Google Drive portfolio items:
 * 1. Automatically calibrates container to TRUE portrait (9:16) vs landscape (16:9)
 *    using both measured catalog metadata AND live `<video>` videoWidth/videoHeight.
 * 2. Uses clean native HTML5 `<video playsInline controls>` instead of Google Drive's
 *    bloated desktop iframe pills that cover faces on mobile screens.
 * 3. Instant crisp poster-first load (zero black screen, zero Drive UI blocking LCP).
 * 4. Seamless fallback to Google Drive's embedded player if a browser cannot decode a codec.
 */
export function SmartVideoPlayer({
  project,
  autoPlayOnMount = false,
  inModal = false,
}: SmartVideoPlayerProps) {
  const [started, setStarted] = useState(autoPlayOnMount);
  const [engine, setEngine] = useState<"native" | "drive">("native");
  const [detectedRatio, setDetectedRatio] = useState<AspectRatio>(project.aspectRatio);
  const [codecFallbackNotice, setCodecFallbackNotice] = useState(false);

  // Reset state cleanly whenever user switches videos
  useEffect(() => {
    setDetectedRatio(project.aspectRatio);
    setEngine("native");
    setCodecFallbackNotice(false);
    setStarted(autoPlayOnMount);
  }, [project.id, project.aspectRatio, autoPlayOnMount]);

  const isPortrait = detectedRatio === "9:16" || detectedRatio === "4:5";
  const isSquare = detectedRatio === "1:1";

  const directStreamUrl = project.driveFileId
    ? `https://drive.usercontent.google.com/download?id=${project.driveFileId}&export=download&confirm=t`
    : project.videoUrl || "";

  const drivePreviewUrl = project.driveFileId
    ? `https://drive.google.com/file/d/${project.driveFileId}/preview`
    : "";

  const frameClasses = isPortrait
    ? inModal
      ? "relative mx-auto aspect-[9/16] h-[58dvh] max-h-[640px] w-auto max-w-full"
      : "relative mx-auto aspect-[9/16] max-h-[72dvh] w-full max-w-[360px] sm:max-w-[380px]"
    : isSquare
      ? inModal
        ? "relative mx-auto aspect-square h-[52dvh] max-h-[540px] w-auto max-w-full"
        : "relative mx-auto aspect-square w-full max-w-[440px]"
      : inModal
        ? "relative mx-auto aspect-video w-full max-h-[60dvh]"
        : "relative mx-auto aspect-video w-full";

  return (
    <div className="flex w-full flex-col bg-black">
      {/* Auto-calibrated Video Frame */}
      <div className="flex w-full items-center justify-center bg-black px-0 py-0 sm:py-2">
        <div className={`${frameClasses} overflow-hidden bg-rk-black`}>
          {!started ? (
            <button
              type="button"
              onClick={() => setStarted(true)}
              aria-label={`Play ${project.title}`}
              className="group relative block h-full w-full cursor-pointer text-left focus-visible:outline-offset-[-3px]"
            >
              <VideoPoster
                src={project.posterUrl}
                fallbackSrc={project.fallbackPosterUrl}
                alt={project.title}
                loading="eager"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-black/25" />

              {/* Clean Orientation Pill */}
              <span className="absolute top-3 left-3 rounded-full bg-black/70 px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-rk-yellow uppercase backdrop-blur-sm">
                {isPortrait ? "9:16 Reel" : isSquare ? "1:1 Square" : "16:9 Wide"}
              </span>

              {/* Sleek Centered Play Trigger */}
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-rk-yellow bg-black/70 text-rk-yellow shadow-2xl backdrop-blur-sm transition-transform duration-300 group-hover:scale-110 sm:h-18 sm:w-18">
                  <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />
                </span>
              </span>
            </button>
          ) : engine === "native" && directStreamUrl ? (
            <video
              key={directStreamUrl}
              src={directStreamUrl}
              poster={project.posterUrl}
              controls
              playsInline
              autoPlay
              preload="metadata"
              onLoadedMetadata={(e) => {
                const { videoWidth, videoHeight } = e.currentTarget;
                if (videoWidth > 0 && videoHeight > 0) {
                  const r = videoWidth / videoHeight;
                  if (r < 0.72) setDetectedRatio("9:16");
                  else if (r < 0.92) setDetectedRatio("4:5");
                  else if (r < 1.15) setDetectedRatio("1:1");
                  else setDetectedRatio("16:9");
                }
              }}
              onError={() => {
                // Automatic graceful fallback if browser lacks codec (e.g. HEVC/ProRes MOV)
                setCodecFallbackNotice(true);
                setEngine("drive");
              }}
              className="h-full w-full bg-black object-contain"
            />
          ) : drivePreviewUrl ? (
            <iframe
              key={drivePreviewUrl}
              src={drivePreviewUrl}
              title={project.title}
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0 bg-black"
            />
          ) : null}
        </div>
      </div>

      {/* Subtle Utility Strip — Never covers the video */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rk-border/70 bg-rk-black px-3.5 py-2 text-[10px] font-mono text-rk-grey uppercase sm:px-4">
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-rk-yellow" aria-hidden="true" />
          Auto-fit: {isPortrait ? "Portrait (9:16)" : isSquare ? "Square (1:1)" : "Landscape (16:9)"}
        </span>

        <div className="flex items-center gap-3">
          {started && project.driveFileId ? (
            <button
              type="button"
              onClick={() =>
                setEngine((prev) => (prev === "native" ? "drive" : "native"))
              }
              className="inline-flex items-center gap-1 text-rk-white/75 transition-colors hover:text-rk-yellow"
            >
              <RefreshCw className="h-3 w-3" aria-hidden="true" />
              {engine === "native" ? "Drive Player" : "Clean Player"}
            </button>
          ) : null}
          {project.driveFileId ? (
            <a
              href={`https://drive.google.com/file/d/${project.driveFileId}/view`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-rk-yellow hover:text-rk-white"
            >
              Full HD
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </div>

      {codecFallbackNotice ? (
        <p className="border-t border-rk-border/60 bg-rk-charcoal px-4 py-1.5 text-center text-[11px] text-rk-grey">
          Switched to Google Drive stream for full codec compatibility on this browser.
        </p>
      ) : null}
    </div>
  );
}
