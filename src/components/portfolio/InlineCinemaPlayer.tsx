"use client";

import {
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { AspectRatio, ProjectRecord } from "@/lib/types";
import { VideoPoster } from "./VideoPoster";

interface InlineCinemaPlayerProps {
  project: ProjectRecord;
  /** Keep player strictly bounded inside modal sheets */
  inModal?: boolean;
  /** Auto-start playback when mounted (e.g., from a user click opening a modal) */
  autoPlayOnMount?: boolean;
  /** Optional swipe handlers on the video stage */
  onSwipePrev?: () => void;
  onSwipeNext?: () => void;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

/**
 * STRICT ZERO-OVERLAY INLINE VIDEO PLAYER
 *
 * Architectural guarantees:
 * 1. Native browser `controls` are NEVER enabled on `<video>`.
 * 2. ZERO buttons, icons, scrims, or text are overlaid on top of the video frame.
 * 3. ALL playback controls live in a separate sibling bar STRICTLY BELOW the video box.
 * 4. Video stays strictly contained inside its bounded box (`object-contain`, `max-h`)
 *    with ambient blurred backdrop — never crops faces, never floods the screen, CLS = 0.
 */
export function InlineCinemaPlayer({
  project,
  inModal = false,
  autoPlayOnMount = false,
  onSwipePrev,
  onSwipeNext,
}: InlineCinemaPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const [detectedRatio, setDetectedRatio] = useState<AspectRatio>(project.aspectRatio);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isBuffering, setIsBuffering] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Reset cleanly whenever user switches videos
  useEffect(() => {
    setDetectedRatio(project.aspectRatio);
    setPlaying(false);
    setEnded(false);
    setCurrentTime(0);
    setDuration(0);
    setIsBuffering(false);
    setHasError(false);

    const v = videoRef.current;
    if (v) {
      v.currentTime = 0;
      if (autoPlayOnMount) {
        const playPromise = v.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {
            // Autoplay blocked by mobile policy — user taps Play in the bottom bar
            setPlaying(false);
          });
        }
      }
    }
  }, [project.id, project.aspectRatio, autoPlayOnMount]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v || hasError) return;
    if (ended) {
      v.currentTime = 0;
      setEnded(false);
    }
    if (v.paused) {
      const p = v.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => setPlaying(false));
      }
    } else {
      v.pause();
    }
  };

  const handleReplay = () => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    setEnded(false);
    void v.play();
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = videoRef.current;
    const nextTime = Number(e.target.value);
    if (!v || !Number.isFinite(nextTime)) return;
    v.currentTime = nextTime;
    setCurrentTime(nextTime);
    if (ended && nextTime < duration) setEnded(false);
  };

  const enterFullscreen = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.requestFullscreen) {
      void v.requestFullscreen();
    } else if ("webkitEnterFullscreen" in v) {
      (
        v as HTMLVideoElement & { webkitEnterFullscreen: () => void }
      ).webkitEnterFullscreen();
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0) onSwipeNext?.();
      else onSwipePrev?.();
    }
  };

  const isPortrait = detectedRatio === "9:16" || detectedRatio === "4:5";
  const isSquare = detectedRatio === "1:1";
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  // Bounded stage height — prevents video from ever flooding mobile viewport
  const stageClass = inModal
    ? "relative flex w-full flex-1 min-h-0 items-center justify-center overflow-hidden bg-black"
    : "relative flex h-[48dvh] max-h-[440px] min-h-[260px] w-full items-center justify-center overflow-hidden bg-black sm:h-[460px] sm:max-h-none lg:h-[500px]";

  const mediaBoxClass = isPortrait
    ? "relative z-10 aspect-[9/16] h-full w-auto max-w-full overflow-hidden bg-black"
    : isSquare
      ? "relative z-10 aspect-square h-full w-auto max-w-full overflow-hidden bg-black"
      : "relative z-10 aspect-video w-full max-h-full overflow-hidden bg-black";

  return (
    <div className="flex h-full w-full flex-col bg-black">
      {/* ═══════════ 1. PURE UNOBSTRUCTED VIDEO STAGE (ZERO OVERLAYS) ═══════════ */}
      <div
        className={stageClass}
        onTouchStart={onSwipePrev || onSwipeNext ? handleTouchStart : undefined}
        onTouchEnd={onSwipePrev || onSwipeNext ? handleTouchEnd : undefined}
      >
        {/* Soft ambient backdrop behind side pillars for portrait clips */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden opacity-28"
        >
          <VideoPoster
            key={`amb-${project.id}`}
            src={project.posterUrl}
            fallbackSrc={project.fallbackPosterUrl}
            alt=""
            className="h-full w-full scale-115 object-cover blur-2xl"
          />
        </div>

        {/* Bounded exact-aspect video frame — tap frame to play/pause */}
        <div className={mediaBoxClass}>
          <video
            ref={videoRef}
            key={project.streamUrl || project.id}
            src={project.streamUrl || undefined}
            poster={project.posterUrl}
            playsInline
            preload="metadata"
            onClick={togglePlay}
            onLoadedMetadata={(e) => {
              const v = e.currentTarget;
              setDuration(v.duration || 0);
              if (v.videoWidth > 0 && v.videoHeight > 0) {
                const r = v.videoWidth / v.videoHeight;
                if (r < 0.72) setDetectedRatio("9:16");
                else if (r < 0.92) setDetectedRatio("4:5");
                else if (r < 1.15) setDetectedRatio("1:1");
                else setDetectedRatio("16:9");
              }
            }}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onPlay={() => {
              setPlaying(true);
              setEnded(false);
            }}
            onPause={() => setPlaying(false)}
            onEnded={() => {
              setPlaying(false);
              setEnded(true);
            }}
            onWaiting={() => setIsBuffering(true)}
            onCanPlay={() => setIsBuffering(false)}
            onPlaying={() => setIsBuffering(false)}
            onError={() => {
              setHasError(true);
              setIsBuffering(false);
              setPlaying(false);
            }}
            className="h-full w-full cursor-pointer bg-black object-contain"
          />
        </div>
      </div>

      {/* ═══════════ 2. DEDICATED EXTERNAL CONTROL BAR (STRICTLY BELOW VIDEO) ═══════════ */}
      <div className="shrink-0 border-t border-rk-border bg-[#141414] px-3.5 pt-2.5 pb-3 sm:px-5">
        {/* Full-width touch-friendly seek scrubber (32px hit target, crisp 4px track) */}
        <div className="relative flex h-6 items-center">
          <div className="h-[4px] w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full bg-rk-yellow"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={Math.min(currentTime, duration || 100)}
            onChange={handleSeek}
            aria-label="Seek video position"
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </div>

        {/* Control Buttons Row */}
        <div className="mt-1 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? "Pause video" : "Play video"}
              className="inline-flex h-9 items-center gap-1.5 rounded-sm bg-rk-yellow px-3.5 font-mono text-[11px] font-bold tracking-[0.06em] text-rk-black uppercase transition-transform active:scale-95"
            >
              {playing ? (
                <>
                  <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>{ended ? "Replay" : "Play"}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "Unmute video" : "Mute video"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-rk-border-strong bg-rk-black text-rk-white transition-colors hover:border-rk-yellow hover:text-rk-yellow active:scale-95"
            >
              {muted ? (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <span className="font-mono text-[11px] tabular-nums text-rk-white/80">
              {formatTime(currentTime)}
              <span className="text-rk-muted"> / {formatTime(duration)}</span>
            </span>

            {isBuffering && !hasError ? (
              <span className="font-mono text-[10px] text-rk-yellow uppercase">
                Loading…
              </span>
            ) : null}
            {hasError ? (
              <span className="font-mono text-[10px] text-rk-red uppercase">
                Retry
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleReplay}
              aria-label="Restart video"
              className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-rk-border bg-rk-black text-rk-grey transition-colors hover:border-rk-yellow hover:text-rk-yellow active:scale-95"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={enterFullscreen}
              aria-label="Enter fullscreen"
              className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-rk-border-strong bg-rk-black text-rk-white transition-colors hover:border-rk-yellow hover:text-rk-yellow active:scale-95"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
