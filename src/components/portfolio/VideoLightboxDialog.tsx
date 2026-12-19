"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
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
 * Full-viewport cinema sheet on mobile (`100dvw × 100dvh`, zero wasted outer borders)
 * and proportioned theater modal on desktop (`sm+`).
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
          ? "cinema-sheet w-full max-w-full bg-black text-rk-white sm:w-[min(92vw,460px)] sm:bg-transparent"
          : "cinema-sheet w-full max-w-full bg-black text-rk-white sm:w-[min(94vw,1080px)] sm:bg-transparent"
      }
    >
      {project ? (
        <div
          className="flex h-[100dvh] w-full flex-col bg-black sm:h-auto sm:max-h-[92dvh] sm:overflow-hidden sm:rounded-sm sm:border sm:border-rk-border-strong sm:bg-rk-charcoal sm:shadow-2xl"
          style={{
            paddingTop: "env(safe-area-inset-top)",
            paddingBottom: "env(safe-area-inset-bottom)",
          }}
        >
          {/* Slim Top Header (48px) */}
          <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-rk-border/70 px-4">
            <div className="flex min-w-0 items-center gap-2">
              <span className="h-2 w-2 shrink-0 rec-dot rec-dot-pulse" aria-hidden="true" />
              <span className="truncate font-mono text-[10px] tracking-[0.12em] text-rk-yellow uppercase">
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
                    className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-rk-border text-rk-white disabled:opacity-30"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={!hasNext}
                    onClick={goNext}
                    aria-label="Next video"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-rk-border text-rk-white disabled:opacity-30"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              ) : null}
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Close video player"
                className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-rk-border text-rk-white hover:border-rk-yellow hover:text-rk-yellow"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* 100% Unobstructed Video Canvas + External Bottom Control Bar */}
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-black">
            <SmartVideoPlayer project={project} inModal autoPlayOnMount />
          </div>

          {/* Clean 2-Row Footer — ZERO clipping on narrow 460px portrait modals */}
          <div className="flex shrink-0 flex-col gap-3 border-t border-rk-border/70 bg-rk-black px-4 py-3.5 sm:bg-rk-charcoal sm:px-5 sm:py-4">
            <div className="min-w-0">
              <h1
                id="lightbox-project-title"
                className="line-clamp-2 font-display text-xl leading-tight font-bold text-rk-white sm:text-2xl"
              >
                {project.title}
              </h1>
              <p className="mt-0.5 font-mono text-[10px] tracking-[0.1em] text-rk-grey uppercase">
                {project.formatLabel} • {project.aspectRatio}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={buildWhatsAppLink(waMessage)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-sm bg-[#25D366] px-3 py-2.5 font-mono text-[11px] font-semibold tracking-[0.06em] text-[#071c0e] uppercase"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">Order Similar</span>
              </a>
              {project.driveFileId ? (
                <a
                  href={`https://drive.google.com/file/d/${project.driveFileId}/view`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open Full HD in Google Drive"
                  className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-sm border border-rk-border-strong text-rk-white/85 hover:border-rk-yellow hover:text-rk-yellow"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : null}
              <Link
                href={`/${region}/work/${project.slug}`}
                className="inline-flex shrink-0 items-center justify-center gap-1 rounded-sm bg-rk-yellow px-3.5 py-2.5 font-mono text-[10px] font-semibold tracking-[0.08em] text-rk-black uppercase"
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
