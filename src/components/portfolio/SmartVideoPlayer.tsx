"use client";

import { ExternalLink, Play } from "lucide-react";
import type { ProjectRecord } from "@/lib/types";
import { InlineCinemaPlayer } from "./InlineCinemaPlayer";
import { VideoPoster } from "./VideoPoster";

interface SmartVideoPlayerProps {
  project: ProjectRecord;
  inModal?: boolean;
  autoPlayOnMount?: boolean;
  onSwipePrev?: () => void;
  onSwipeNext?: () => void;
}

/**
 * Unified video player router:
 * - Any video with a faststart MP4 `streamUrl` plays 100% natively INSIDE the website
 *   via `InlineCinemaPlayer` (zero overlay controls — all controls sit strictly BELOW
 *   the video frame).
 * - Archive items without a transcoded MP4 yet render a crisp, non-overlay poster card
 *   with a clean bottom HD action bar (never a broken cramped Drive iframe).
 */
export function SmartVideoPlayer({
  project,
  inModal = false,
  autoPlayOnMount = false,
  onSwipePrev,
  onSwipeNext,
}: SmartVideoPlayerProps) {
  // 1. Native faststart MP4 (zero overlays, plays directly inside the website!)
  if (project.streamUrl) {
    return (
      <InlineCinemaPlayer
        project={project}
        inModal={inModal}
        autoPlayOnMount={autoPlayOnMount}
        onSwipePrev={onSwipePrev}
        onSwipeNext={onSwipeNext}
      />
    );
  }

  // 2. YouTube Unlisted embed if configured
  if (project.youtubeId) {
    const isPortrait =
      project.aspectRatio === "9:16" || project.aspectRatio === "4:5";
    return (
      <div className="flex w-full items-center justify-center bg-black">
        <div
          className={
            isPortrait
              ? "relative aspect-[9/16] max-h-[54dvh] w-auto max-w-full"
              : "relative aspect-video w-full max-h-[54dvh]"
          }
        >
          <iframe
            key={project.youtubeId}
            src={`https://www.youtube-nocookie.com/embed/${project.youtubeId}?playsinline=1&rel=0&modestbranding=1`}
            title={project.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            className="h-full w-full border-0"
          />
        </div>
      </div>
    );
  }

  // 3. Archive fallback for videos awaiting Phase 2 CDN transcode — strict zero-overlay bar below!
  const isPortrait =
    project.aspectRatio === "9:16" || project.aspectRatio === "4:5";
  const driveViewUrl = project.driveFileId
    ? `https://drive.google.com/file/d/${project.driveFileId}/view`
    : "#";

  return (
    <div className="flex h-full min-h-0 w-full flex-col bg-black">
      <div
        className={
          inModal
            ? "relative flex flex-1 min-h-0 w-full items-center justify-center overflow-hidden bg-black"
            : "relative flex h-[48dvh] max-h-[420px] min-h-[250px] w-full items-center justify-center overflow-hidden bg-black sm:h-[440px]"
        }
      >
        <div
          className={
            isPortrait
              ? "relative aspect-[9/16] h-full w-auto max-w-full overflow-hidden bg-rk-black"
              : "relative aspect-video w-full max-h-full overflow-hidden bg-rk-black"
          }
        >
          <VideoPoster
            key={project.id}
            src={project.posterUrl}
            fallbackSrc={project.fallbackPosterUrl}
            alt={project.title}
            loading="eager"
            className="h-full w-full object-cover brightness-105 contrast-105"
          />
        </div>
      </div>

      {/* External bottom action bar (NEVER overlays the video poster) */}
      <div className="flex items-center justify-between gap-3 border-t border-rk-border bg-[#141414] px-4 py-3">
        <span className="font-mono text-[10px] tracking-[0.1em] text-rk-grey uppercase">
          Archive HD Master • {project.aspectRatio}
        </span>
        <a
          href={driveViewUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-sm bg-rk-yellow px-4 py-2 font-mono text-[10px] font-bold tracking-[0.08em] text-rk-black uppercase"
        >
          <Play className="h-3 w-3 fill-current" aria-hidden="true" />
          Watch HD
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
