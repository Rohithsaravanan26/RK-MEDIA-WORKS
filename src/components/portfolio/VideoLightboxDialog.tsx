"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MessageCircle,
  Monitor,
  Smartphone,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { buildWhatsAppLink } from "@/lib/constants";
import type { ProjectRecord, RegionCode } from "@/lib/types";

interface VideoLightboxDialogProps {
  project: ProjectRecord | null;
  playlist?: ProjectRecord[];
  region: RegionCode;
  onSelectProject?: (project: ProjectRecord) => void;
  onClose: () => void;
}

/**
 * Mobile-calibrated native <dialog> cinema player:
 * - Auto-detects 9:16 vertical Reels vs 16:9 widescreen edits.
 * - Includes manual Wide / Reel toggle so any Google Drive video fills the screen properly.
 * - Safe viewport height bounds (dvh) prevent clipping on mobile browsers.
 */
export function VideoLightboxDialog({
  project,
  playlist = [],
  region,
  onSelectProject,
  onClose,
}: VideoLightboxDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [viewMode, setViewMode] = useState<"wide" | "reel">("wide");

  useEffect(() => {
    if (project) {
      setViewMode(project.aspectRatio === "9:16" ? "reel" : "wide");
    }
  }, [project]);

  const currentIndex = project
    ? playlist.findIndex((item) => item.id === project.id)
    : -1;
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < playlist.length - 1;

  const goPrev = () => {
    if (hasPrev && onSelectProject) onSelectProject(playlist[currentIndex - 1]);
  };
  const goNext = () => {
    if (hasNext && onSelectProject) onSelectProject(playlist[currentIndex + 1]);
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (project) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };
    dialog.addEventListener("close", handleClose);

    // Light dismiss fallback when closedby is unsupported (Safari)
    let cleanupFallback: (() => void) | undefined;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      const onDown = (e: PointerEvent) => {
        pressedOutside = outside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && outside(e)) dialog.close();
      };
      dialog.addEventListener("pointerdown", onDown);
      dialog.addEventListener("pointerup", onUp);
      cleanupFallback = () => {
        dialog.removeEventListener("pointerdown", onDown);
        dialog.removeEventListener("pointerup", onUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      cleanupFallback?.();
    };
  }, [onClose]);

  const isDriveEmbed = Boolean(project?.driveFileId);
  const embedSrc = project?.driveFileId
    ? `https://drive.google.com/file/d/${project.driveFileId}/preview`
    : project?.videoUrl || "";

  const waMessage = project
    ? `Hi RK Media Works! I watched "${project.title}" (${project.driveFolderName}) on your website and I'd like a similar edit for my project.`
    : "";

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby="lightbox-project-title"
      className={
        viewMode === "reel"
          ? "w-[calc(100vw-16px)] max-w-[460px] text-rk-white"
          : "w-[calc(100vw-16px)] sm:w-[min(94vw,1120px)] text-rk-white"
      }
    >
      {project ? (
        <div className="flex max-h-[92dvh] flex-col overflow-hidden border border-rk-border-strong bg-rk-charcoal shadow-2xl">
          {/* Top Cinema Bar */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-rk-border px-3 py-2.5 sm:px-5 sm:py-3">
            <div className="flex min-w-0 items-center gap-2">
              <span className="h-2 w-2 shrink-0 rec-dot rec-dot-pulse" aria-hidden="true" />
              <span className="truncate font-mono text-[10px] tracking-[0.12em] text-rk-yellow uppercase sm:text-[11px]">
                {project.driveFolderName}
              </span>
              {currentIndex >= 0 && playlist.length > 1 ? (
                <span className="hidden shrink-0 font-mono text-[10px] text-rk-white/60 sm:inline">
                  ({currentIndex + 1}/{playlist.length})
                </span>
              ) : null}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {/* Wide / Reel Aspect Toggle */}
              <div
                className="inline-flex border border-rk-border bg-rk-black p-0.5"
                role="group"
                aria-label="Video player orientation"
              >
                <button
                  type="button"
                  onClick={() => setViewMode("wide")}
                  aria-pressed={viewMode === "wide"}
                  aria-label="Widescreen 16:9 mode"
                  className={`inline-flex h-7 w-7 items-center justify-center transition-colors ${
                    viewMode === "wide"
                      ? "bg-rk-yellow text-rk-black"
                      : "text-rk-grey hover:text-rk-white"
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("reel")}
                  aria-pressed={viewMode === "reel"}
                  aria-label="Vertical Reel 9:16 mode"
                  className={`inline-flex h-7 w-7 items-center justify-center transition-colors ${
                    viewMode === "reel"
                      ? "bg-rk-yellow text-rk-black"
                      : "text-rk-grey hover:text-rk-white"
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              {playlist.length > 1 && onSelectProject ? (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={!hasPrev}
                    onClick={goPrev}
                    aria-label="Previous video"
                    className="inline-flex h-8 w-8 items-center justify-center border border-rk-border text-rk-white transition-colors hover:border-rk-yellow hover:text-rk-yellow disabled:opacity-30"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={!hasNext}
                    onClick={goNext}
                    aria-label="Next video"
                    className="inline-flex h-8 w-8 items-center justify-center border border-rk-border text-rk-white transition-colors hover:border-rk-yellow hover:text-rk-yellow disabled:opacity-30"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              ) : null}
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Close video player"
                className="inline-flex h-8 w-8 items-center justify-center border border-rk-border text-rk-white transition-colors hover:border-rk-yellow hover:text-rk-yellow"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Responsive Calibrated Player Stage */}
          <div className="flex flex-1 items-center justify-center overflow-hidden bg-black">
            <div
              className={
                viewMode === "reel"
                  ? "relative mx-auto aspect-[9/16] h-[58dvh] max-h-[680px] w-full max-w-[390px] sm:h-[66dvh]"
                  : "relative aspect-video w-full max-h-[62dvh] sm:max-h-[70dvh]"
              }
            >
              {isDriveEmbed ? (
                <iframe
                  key={project.driveFileId}
                  src={embedSrc}
                  title={project.title}
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              ) : project.videoUrl ? (
                <video
                  key={project.videoUrl}
                  src={project.videoUrl}
                  poster={project.posterUrl}
                  controls
                  playsInline
                  autoPlay
                  className="h-full w-full object-contain"
                />
              ) : null}
            </div>
          </div>

          {/* Action Footer — Clean Mobile Stacking */}
          <div className="flex shrink-0 flex-col gap-3 border-t border-rk-border p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="min-w-0">
              <h1
                id="lightbox-project-title"
                className="truncate font-display text-xl font-bold text-rk-white sm:text-2xl"
              >
                {project.title}
              </h1>
              <p className="mt-0.5 text-[11px] text-rk-grey">
                Tap monitor / phone icon above to switch 16:9 or 9:16 fit.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
              <a
                href={buildWhatsAppLink(waMessage)}
                target="_blank"
                rel="noreferrer"
                className="col-span-2 inline-flex items-center justify-center gap-2 bg-[#25D366] px-4 py-2.5 font-mono text-[11px] font-semibold tracking-[0.1em] text-[#071c0e] uppercase"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                Order Similar Edit
              </a>
              {project.driveFileId ? (
                <a
                  href={`https://drive.google.com/file/d/${project.driveFileId}/view`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 border border-rk-border-strong px-3 py-2 font-mono text-[10px] tracking-[0.1em] text-rk-white/85 uppercase hover:border-rk-yellow hover:text-rk-yellow"
                >
                  Open HD
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              ) : null}
              <Link
                href={`/${region}/work/${project.slug}`}
                className="inline-flex items-center justify-center gap-1 bg-rk-yellow px-3 py-2 font-mono text-[10px] font-semibold tracking-[0.1em] text-rk-black uppercase hover:bg-rk-white"
              >
                Details
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
