"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  X,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { buildWhatsAppLink } from "@/lib/constants";
import type { ProjectRecord, RegionCode } from "@/lib/types";
import { SmartVideoPlayer } from "./SmartVideoPlayer";

interface VideoLightboxDialogProps {
  project: ProjectRecord | null;
  playlist?: ProjectRecord[];
  region: RegionCode;
  onSelectProject?: (project: ProjectRecord) => void;
  onClose: () => void;
}

/**
 * Mobile-calibrated native <dialog> lightbox powered by SmartVideoPlayer:
 * - Automatically adapts container to TRUE portrait (9:16) or landscape (16:9).
 * - Clean native video controls (no bloated Drive overlay pills).
 * - Comfortable mobile margins and safe viewport height (dvh).
 */
export function VideoLightboxDialog({
  project,
  playlist = [],
  region,
  onSelectProject,
  onClose,
}: VideoLightboxDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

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

  const isPortrait =
    project?.aspectRatio === "9:16" || project?.aspectRatio === "4:5";

  const waMessage = project
    ? `Hi RK Media Works! I watched "${project.title}" (${project.driveFolderName}) on your website and I'd like a similar edit for my project.`
    : "";

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby="lightbox-project-title"
      className={
        isPortrait
          ? "w-[calc(100vw-20px)] max-w-[460px] text-rk-white"
          : "w-[calc(100vw-20px)] sm:w-[min(94vw,1080px)] text-rk-white"
      }
    >
      {project ? (
        <div className="flex max-h-[92dvh] flex-col overflow-hidden rounded-sm border border-rk-border-strong bg-rk-charcoal shadow-2xl">
          {/* Top Bar */}
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-rk-border px-4 py-3 sm:px-5">
            <div className="flex min-w-0 items-center gap-2">
              <span className="h-2 w-2 shrink-0 rec-dot rec-dot-pulse" aria-hidden="true" />
              <span className="truncate font-mono text-[10px] tracking-[0.12em] text-rk-yellow uppercase sm:text-[11px]">
                {project.driveFolderName}
              </span>
              {currentIndex >= 0 && playlist.length > 1 ? (
                <span className="shrink-0 font-mono text-[10px] text-rk-grey">
                  {currentIndex + 1}/{playlist.length}
                </span>
              ) : null}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {playlist.length > 1 && onSelectProject ? (
                <>
                  <button
                    type="button"
                    disabled={!hasPrev}
                    onClick={goPrev}
                    aria-label="Previous video"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-rk-border text-rk-white transition-colors hover:border-rk-yellow hover:text-rk-yellow disabled:opacity-30"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={!hasNext}
                    onClick={goNext}
                    aria-label="Next video"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-rk-border text-rk-white transition-colors hover:border-rk-yellow hover:text-rk-yellow disabled:opacity-30"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              ) : null}
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Close video player"
                className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-rk-border text-rk-white transition-colors hover:border-rk-yellow hover:text-rk-yellow"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Clean Auto-Calibrated Player */}
          <SmartVideoPlayer project={project} autoPlayOnMount inModal />

          {/* Spacious Mobile-Friendly Footer */}
          <div className="flex shrink-0 flex-col gap-3 border-t border-rk-border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="min-w-0">
              <h1
                id="lightbox-project-title"
                className="font-display text-xl leading-tight font-bold text-rk-white sm:text-2xl"
              >
                {project.title}
              </h1>
              <p className="mt-0.5 text-[11px] text-rk-grey">
                {project.formatLabel} • Tap Full HD for native Drive view
              </p>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={buildWhatsAppLink(waMessage)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm bg-[#25D366] px-4 py-2.5 font-mono text-[11px] font-semibold tracking-[0.08em] text-[#071c0e] uppercase sm:flex-none"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                Order Similar
              </a>
              <Link
                href={`/${region}/work/${project.slug}`}
                className="inline-flex items-center justify-center gap-1 rounded-sm bg-rk-yellow px-3.5 py-2.5 font-mono text-[10px] font-semibold tracking-[0.08em] text-rk-black uppercase hover:bg-rk-white"
              >
                Page
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
