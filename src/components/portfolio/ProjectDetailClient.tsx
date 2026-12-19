"use client";

import Link from "next/link";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { useState } from "react";
import { buildWhatsAppLink } from "@/lib/constants";
import type {
  CategoryRecord,
  ProjectRecord,
  RegionCode,
  StudioSettings,
} from "@/lib/types";
import { MobileBottomBar } from "@/components/layout/MobileBottomBar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { EnquiryModal } from "@/components/enquiry/EnquiryModal";
import { SmartVideoPlayer } from "@/components/portfolio/SmartVideoPlayer";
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

  const waMessage = `Hi RK Media Works! I watched "${project.title}" (${project.driveFolderName}) on your website and I'd love a similar edit.`;

  return (
    <div className="min-h-screen bg-rk-black text-rk-white">
      <SiteHeader region={region} onStartProject={() => setEnquiryOpen(true)} />

      <main id="main-content" className="pt-24 pb-24 sm:pt-28">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <Link
            href={`/${region}/work`}
            className="inline-flex items-center gap-2 slate-label text-rk-grey transition-colors hover:text-rk-yellow"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to All Works
          </Link>

          <div className="mt-6 border-b border-rk-border pb-6 sm:mt-8 sm:pb-8">
            <p className="flex items-center gap-2 slate-label text-rk-yellow">
              <span className="h-1.5 w-1.5 rec-dot rec-dot-pulse" aria-hidden="true" />
              {project.driveFolderName} • {project.formatLabel}
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.3rem,6vw,5.2rem)] leading-[0.92] font-bold text-rk-white">
              {project.title}
            </h1>
          </div>

          {/* Smart Auto-Calibrated Video Player */}
          <div className="mt-6 overflow-hidden rounded-sm border border-rk-border-strong bg-black shadow-2xl sm:mt-10">
            <SmartVideoPlayer project={project} />
          </div>

          {/* Metadata & Direct Conversion */}
          <div className="mt-8 grid gap-8 lg:mt-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <h2 className="slate-label text-rk-yellow">About This Edit</h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-rk-white/85 sm:text-base">
                {project.description}
              </p>
            </div>
            <aside className="rounded-sm border border-rk-border bg-rk-charcoal p-5 sm:p-6 lg:col-span-4">
              <dl className="space-y-3.5 text-sm">
                <div className="flex justify-between border-b border-rk-border pb-3">
                  <dt className="slate-label text-rk-grey">Folder</dt>
                  <dd className="text-rk-white">{project.driveFolderName}</dd>
                </div>
                <div className="flex justify-between border-b border-rk-border pb-3">
                  <dt className="slate-label text-rk-grey">Style</dt>
                  <dd className="text-rk-yellow">{project.formatLabel}</dd>
                </div>
                <div className="flex justify-between pb-1">
                  <dt className="slate-label text-rk-grey">Format</dt>
                  <dd className="font-mono text-xs text-rk-white">
                    {project.aspectRatio}
                  </dd>
                </div>
              </dl>
              <a
                href={buildWhatsAppLink(waMessage)}
                target="_blank"
                rel="noreferrer"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-sm bg-[#25D366] py-3.5 font-mono text-xs font-semibold tracking-[0.1em] text-[#071c0e] uppercase"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Order Similar on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setEnquiryOpen(true)}
                className="mt-2.5 flex w-full items-center justify-center rounded-sm border border-rk-border-strong py-3 font-mono text-[11px] tracking-[0.12em] text-rk-white uppercase hover:border-rk-yellow hover:text-rk-yellow"
              >
                Send Project Brief
              </button>
            </aside>
          </div>

          {/* Related Work */}
          {related.length > 0 ? (
            <section className="mt-16 border-t border-rk-border pt-12 sm:mt-20 sm:pt-14">
              <h2 className="font-display text-3xl font-bold text-rk-white">
                More From {project.driveFolderName}
              </h2>
              <div className="mt-6 grid gap-5 sm:mt-8 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((item) => (
                  <Link
                    key={item.id}
                    href={`/${region}/work/${item.slug}`}
                    className="group overflow-hidden rounded-sm border border-rk-border bg-rk-charcoal transition-colors hover:border-rk-yellow"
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
                      <h3 className="mt-1 font-display text-xl font-bold text-rk-white group-hover:text-rk-yellow">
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
      <MobileBottomBar
        region={region}
        instagramUrl={settings.instagram}
        hidden={enquiryOpen}
      />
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
