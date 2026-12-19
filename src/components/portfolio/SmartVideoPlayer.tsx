"use client";

import {
  ExternalLink,
  Maximize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { AspectRatio, ProjectRecord } from "@/lib/types";
import { VideoPoster } from "./VideoPoster";

interface SmartVideoPlayerProps {
  project: ProjectRecord;
  /** True inside lightbox modal so vertical height stays strictly inside the viewport */
  inModal?: boolean;
  /** Auto-start playback when supported natively (MP4 / YouTube / desktop iframe) */
  autoPlayOnMount?: boolean;
}

/**
 * Production mobile-first video player designed to NEVER cover video faces with controls:
 * 1. Native MP4 (`streamUrl` — Cloudinary / CDN):
 *    Custom ultra-minimal bottom-only RK controls (thin yellow progress bar, play/pause,
 *    mute, fullscreen). Auto-hides while playing; tap anywhere to toggle.
 * 2. YouTube Unlisted (`youtubeId`):
 *    Native mobile-calibrated `youtube-nocookie.com` embed (`playsinline=1`).
 * 3. Google Drive-only `.MOV` (`driveFileId` without MP4 yet):
 *    - Mobile (<768px): NEVER embeds Google Drive's bloated desktop iframe pills inside
 *      a narrow card. Shows the crisp unobstructed poster frame (true 9:16 or 16:9 ratio)
 *      with a clean Play button that opens Drive's native full-screen player where
 *      controls sit cleanly along the bottom edge.
 *    - Desktop (>=768px): Plays smoothly inline via Drive's embed (where width >= 640px
 *      keeps Google's toolbar properly proportioned) plus a Fullscreen HD link.
 */
export function SmartVideoPlayer({
  project,
  inModal = false,
  autoPlayOnMount = false,
}: SmartVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [detectedRatio, setDetectedRatio] = useState<AspectRatio>(project.aspectRatio);
  const [startedInline, setStartedInline] = useState(autoPlayOnMount);
  const [isMobileViewport, setIsMobileViewport] = useState(false);

  // Custom minimal MP4 player state
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [controlsVisible, setControlsVisible] = useState(true);
  const hideTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobileViewport(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    setDetectedRatio(project.aspectRatio);
    setPlaying(false);
    setProgress(0);
    setControlsVisible(true);
    setStartedInline(autoPlayOnMount);
  }, [project.id, project.aspectRatio, autoPlayOnMount]);

  const scheduleHideControls = () => {
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    setControlsVisible(true);
    hideTimerRef.current = window.setTimeout(() => {
      setControlsVisible(false);
    }, 2200);
  };

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, []);

  const isPortrait = detectedRatio === "9:16" || detectedRatio === "4:5";
  const isSquare = detectedRatio === "1:1";

  const frameClass = isPortrait
    ? inModal
      ? "relative mx-auto aspect-[9/16] h-full max-h-[calc(100dvh-140px)] w-auto max-w-full"
      : "relative mx-auto aspect-[9/16] max-h-[64dvh] w-full max-w-[360px] sm:max-w-[380px]"
    : isSquare
      ? inModal
        ? "relative mx-auto aspect-square max-h-[calc(100dvh-150px)] w-full max-w-[520px]"
        : "relative mx-auto aspect-square w-full max-w-[420px]"
      : inModal
        ? "relative mx-auto aspect-video w-full max-h-[calc(100dvh-150px)]"
        : "relative mx-auto aspect-video w-full";

  const driveViewUrl = project.driveFileId
    ? `https://drive.google.com/file/d/${project.driveFileId}/view`
    : "";
  const drivePreviewUrl = project.driveFileId
    ? `https://drive.google.com/file/d/${project.driveFileId}/preview`
    : "";

  const hasNativeMp4 = Boolean(project.streamUrl);
  const hasYouTube = Boolean(project.youtubeId);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      void v.play();
      scheduleHideControls();
    } else {
      v.pause();
      setControlsVisible(true);
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const enterFullscreen = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.requestFullscreen) {
      void v.requestFullscreen();
    } else if ("webkitEnterFullscreen" in v) {
      (v as HTMLVideoElement & { webkitEnterFullscreen: () => void }).webkitEnterFullscreen();
    }
  };

  return (
    <div className="flex w-full items-center justify-center bg-black">
      <div className={`${frameClass} overflow-hidden bg-rk-black`}>
        {/* ───────── CASE 1: Native Faststart MP4 (Zero Drive UI) ───────── */}
        {hasNativeMp4 ? (
          <div
            className="relative h-full w-full select-none bg-black"
            onClick={togglePlay}
            onPointerMove={() => playing && scheduleHideControls()}
          >
            <video
              ref={videoRef}
              key={project.streamUrl}
              src={project.streamUrl || undefined}
              poster={project.posterUrl}
              playsInline
              preload="metadata"
              autoPlay={autoPlayOnMount}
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
              onPlay={() => {
                setPlaying(true);
                scheduleHideControls();
              }}
              onPause={() => {
                setPlaying(false);
                setControlsVisible(true);
              }}
              onTimeUpdate={(e) => {
                const v = e.currentTarget;
                if (v.duration > 0) setProgress((v.currentTime / v.duration) * 100);
              }}
              className="h-full w-full object-contain"
            />

            {/* Minimal Center Play icon ONLY when paused */}
            {!playing ? (
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/20">
                <span className="flex h-15 w-15 items-center justify-center rounded-full border-2 border-rk-yellow bg-black/65 text-rk-yellow backdrop-blur-sm">
                  <Play className="ml-1 h-6 w-6 fill-current" aria-hidden="true" />
                </span>
              </span>
            ) : null}

            {/* Slim Bottom-Only Controls Bar (auto-hides during playback) */}
            <div
              onClick={(e) => e.stopPropagation()}
              className={`absolute right-0 bottom-0 left-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-3 pt-6 pb-2.5 transition-opacity duration-250 ${
                controlsVisible || !playing ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              {/* Thin Signature Yellow Progress Bar */}
              <div className="mb-2 h-[3px] w-full overflow-hidden rounded-full bg-white/25">
                <div
                  className="h-full bg-rk-yellow transition-[width] duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-white">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={playing ? "Pause video" : "Play video"}
                    className="p-1 hover:text-rk-yellow"
                  >
                    {playing ? (
                      <Pause className="h-4 w-4 fill-current" />
                    ) : (
                      <Play className="h-4 w-4 fill-current" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={muted ? "Unmute video" : "Mute video"}
                    className="p-1 hover:text-rk-yellow"
                  >
                    {muted ? (
                      <VolumeX className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={enterFullscreen}
                  aria-label="Enter fullscreen"
                  className="p-1 hover:text-rk-yellow"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ) : hasYouTube ? (
          /* ───────── CASE 2: YouTube / Shorts Native Mobile Embed ───────── */
          <iframe
            key={project.youtubeId}
            src={`https://www.youtube-nocookie.com/embed/${project.youtubeId}?playsinline=1&rel=0&modestbranding=1`}
            title={project.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            className="h-full w-full border-0 bg-black"
          />
        ) : !isMobileViewport && startedInline && drivePreviewUrl ? (
          /* ───────── CASE 3A: Desktop Inline Google Drive Embed (width >= 768px) ───────── */
          <iframe
            key={drivePreviewUrl}
            src={drivePreviewUrl}
            title={project.title}
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0 bg-black"
          />
        ) : (
          /* ───────── CASE 3B: Unobstructed Poster + Full-Screen Safe Launch ───────── */
          <div className="group relative h-full w-full bg-rk-black">
            <VideoPoster
              src={project.posterUrl}
              fallbackSrc={project.fallbackPosterUrl}
              alt={project.title}
              loading="eager"
              className="h-full w-full object-cover brightness-105 contrast-105 transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/25" />

            {/* Mobile: Clean direct full-screen launch — NEVER renders cramped Drive overlay pills */}
            {isMobileViewport && driveViewUrl ? (
              <a
                href={driveViewUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`Watch ${project.title} in full screen`}
                className="absolute inset-0 flex flex-col items-center justify-center gap-3 active:scale-[0.98]"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-rk-yellow bg-black/70 text-rk-yellow shadow-2xl backdrop-blur-sm">
                  <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/75 px-3.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.12em] text-rk-white uppercase backdrop-blur-sm">
                  <ExternalLink className="h-3 w-3 text-rk-yellow" aria-hidden="true" />
                  Tap to Play Fullscreen HD
                </span>
              </a>
            ) : (
              /* Desktop: Click to load inline Drive player */
              <button
                type="button"
                onClick={() => setStartedInline(true)}
                aria-label={`Play ${project.title}`}
                className="absolute inset-0 flex flex-col items-center justify-center gap-3 cursor-pointer"
              >
                <span className="flex h-18 w-18 items-center justify-center rounded-full border-2 border-rk-yellow bg-black/70 text-rk-yellow shadow-2xl backdrop-blur-sm transition-transform duration-300 group-hover:scale-110">
                  <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />
                </span>
                <span className="rounded-full bg-black/75 px-3.5 py-1 font-mono text-[10px] tracking-[0.12em] text-rk-white/90 uppercase backdrop-blur-sm">
                  {isPortrait ? "9:16 Reel" : "16:9 Wide"} • Play Now
                </span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
