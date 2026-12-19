"use client";

import Link from "next/link";
import { ArrowLeft, ExternalLink, MessageCircle, Monitor, Smartphone } from "lucide-react";
import { useState } from "react";
import { buildWhatsAppLink } from "@/lib/constants";
import type {
  CategoryRecord,
  ProjectRecord,
  RegionCode,
  StudioSettings,
} from "@/lib/types";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { EnquiryModal } from "@/components/enquiry/EnquiryModal";
import { VideoPoster } from "@/components/portfolio/VideoPoster";

interface ProjectDetailClientProps {
  region: RegionCode;
  project: ProjectRecord;
  related: ProjectRecord[];
  categories: CategoryRecord[];
  settings: StudioSettings;
}

export function ProjectDetailClient({
  region,
  project,
  related,
  categories,
  settings,
}: ProjectDetailClientProps) {
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"wide" | "reel">(
    project.aspectRatio === "9:16" ? "reel" : "wide",
  );

  const waMessage = `Hi RK Media Works! I watched "${project.title}" (${project.driveFolderName}) on your website and I'd love a similar edit.`;

  return (
    <div className="min-h-screen bg-rk-black text-rk-white">
      <SiteHeader region={region} onStartProject={() => setEnquiryOpen(true)} />

      <main id="main-content" className="pt-28 pb-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <Link
            href={`/${region}/work`}
            className="inline-flex items-center gap-2 slate-label text-rk-grey transition-colors hover:text-rk-yellow"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to All Works
          </Link>

          <div className="mt-8 border-b border-rk-border pb-8">
            <p className="flex items-center gap-2 slate-label text-rk-yellow">
              <span className="h-1.5 w-1.5 rec-dot rec-dot-pulse" aria-hidden="true" />
              {project.driveFolderName} • {project.formatLabel}
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.6rem,6vw,5.4rem)] font-bold text-rk-white">
              {project.title}
            </h1>
          </div>

          {/* Live Playable Google Drive Player — Calibrated for 16:9 & 9:16 */}
          <div className="mt-8 overflow-hidden border border-rk-border-strong bg-black shadow-2xl sm:mt-10">
            <div className="flex items-center justify-between border-b border-rk-border bg-rk-charcoal px-4 py-2.5">
              <span className="slate-label text-rk-grey">
                Player Format
              </span>
              <div className="inline-flex border border-rk-border bg-rk-black p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode("wide")}
                  aria-pressed={viewMode === "wide"}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-[10px] uppercase ${
                    viewMode === "wide"
                      ? "bg-rk-yellow font-semibold text-rk-black"
                      : "text-rk-grey hover:text-rk-white"
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                  16:9 Wide
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("reel")}
                  aria-pressed={viewMode === "reel"}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-[10px] uppercase ${
                    viewMode === "reel"
                      ? "bg-rk-yellow font-semibold text-rk-black"
                      : "text-rk-grey hover:text-rk-white"
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                  9:16 Reel
                </button>
              </div>
            </div>
            <div className="flex items-center justify-center bg-black">
              <div
                className={
                  viewMode === "reel"
                    ? "relative mx-auto aspect-[9/16] h-[64dvh] max-h-[680px] w-full max-w-[390px]"
                    : "relative aspect-video w-full"
                }
              >
                {project.driveFileId ? (
                  <iframe
                    src={`https://drive.google.com/file/d/${project.driveFileId}/preview`}
                    title={project.title}
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                ) : project.videoUrl ? (
                  <video
                    src={project.videoUrl}
                    poster={project.posterUrl}
                    controls
                    playsInline
                    className="h-full w-full bg-black object-contain"
                  />
                ) : null}
              </div>
            </div>
          </div>

          {/* Metadata & Direct Conversion */}
          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <h2 className="slate-label text-rk-yellow">About This Edit</h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-rk-white/85">
                {project.description}
              </p>
              {project.driveFileId ? (
                <a
                  href={`https://drive.google.com/file/d/${project.driveFileId}/view`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-flex items-center gap-2 border border-rk-border-strong px-4 py-2.5 font-mono text-[11px] tracking-[0.12em] text-rk-white uppercase hover:border-rk-yellow hover:text-rk-yellow"
                >
                  Open Full HD in Drive
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : null}
            </div>
            <aside className="border border-rk-border bg-rk-charcoal p-6 lg:col-span-4">
              <dl className="space-y-4 text-sm">
                <div className="flex justify-between border-b border-rk-border pb-3">
                  <dt className="slate-label text-rk-grey">Folder</dt>
                  <dd className="text-rk-white">{project.driveFolderName}</dd>
                </div>
                <div className="flex justify-between border-b border-rk-border pb-3">
                  <dt className="slate-label text-rk-grey">Style</dt>
                  <dd className="text-rk-yellow">{project.formatLabel}</dd>
                </div>
                <div className="flex justify-between pb-1">
                  <dt className="slate-label text-rk-grey">Starting Rate</dt>
                  <dd className="font-mono text-xs text-rk-white">
                    {region === "india" ? "₹1,500" : "$75 / $90"}
                  </dd>
                </div>
              </dl>
              <a
                href={buildWhatsAppLink(waMessage)}
                target="_blank"
                rel="noreferrer"
                className="mt-6 flex w-full items-center justify-center gap-2 bg-[#25D366] py-3.5 font-mono text-xs font-semibold tracking-[0.12em] text-[#071c0e] uppercase"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Order Similar on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setEnquiryOpen(true)}
                className="mt-2.5 flex w-full items-center justify-center border border-rk-border-strong py-3 font-mono text-[11px] tracking-[0.12em] text-rk-white uppercase hover:border-rk-yellow hover:text-rk-yellow"
              >
                Send Project Brief
              </button>
            </aside>
          </div>

          {/* Related Work */}
          {related.length > 0 ? (
            <section className="mt-20 border-t border-rk-border pt-14">
              <h2 className="font-display text-3xl font-bold text-rk-white">
                More From {project.driveFolderName}
              </h2>
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((item) => (
                  <Link
                    key={item.id}
                    href={`/${region}/work/${item.slug}`}
                    className="group overflow-hidden border border-rk-border bg-rk-charcoal transition-colors hover:border-rk-yellow"
                  >
                    <div className="relative aspect-video w-full overflow-hidden bg-rk-black">
                      <VideoPoster
                        src={item.posterUrl}
                        fallbackSrc={item.fallbackPosterUrl}
                        alt={item.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-4">
                      <p className="slate-label text-rk-grey">
                        {item.formatLabel}
                      </p>
                      <h3 className="mt-1 truncate font-display text-xl font-bold text-rk-white group-hover:text-rk-yellow">
                        {item.title}
                      </h3>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </main>

      <SiteFooter region={region} categories={categories} settings={settings} />
      <EnquiryModal
        open={enquiryOpen}
        region={region}
        categories={categories}
        defaultProjectType={project.driveFolderName}
        onClose={() => setEnquiryOpen(false)}
      />
    </div>
  );
}
