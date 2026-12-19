"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, Play, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type {
  CategoryRecord,
  ProjectRecord,
  RegionCode,
  StudioSettings,
} from "@/lib/types";
import { MobileBottomBar } from "@/components/layout/MobileBottomBar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { CINEMA_EASE } from "@/components/motion/CinemaReveal";
import { EnquiryModal } from "@/components/enquiry/EnquiryModal";
import { VideoLightboxDialog } from "@/components/portfolio/VideoLightboxDialog";
import { VideoPoster } from "@/components/portfolio/VideoPoster";

interface PortfolioExplorerProps {
  region: RegionCode;
  projects: ProjectRecord[];
  categories: Array<CategoryRecord & { projectCount: number }>;
  initialCategory?: string;
  settings: StudioSettings;
}

export function PortfolioExplorer({
  region,
  projects,
  categories,
  initialCategory = "all",
  settings,
}: PortfolioExplorerProps) {
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [query, setQuery] = useState("");
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      const catOk =
        activeCategory === "all"
          ? true
          : activeCategory === "best"
            ? p.isBestOfWorks
            : p.categorySlug === activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.driveFolderName.toLowerCase().includes(q) ||
        p.formatLabel.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, projects, query]);

  return (
    <div className="min-h-screen bg-rk-black text-rk-white">
      <SiteHeader region={region} onStartProject={() => setEnquiryOpen(true)} />

      <main id="main-content" className="pt-28 pb-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 border-b border-rk-border pb-10 lg:flex-row lg:items-end">
            <div>
              <p className="flex items-center gap-2 slate-label text-rk-yellow">
                <span className="h-1.5 w-1.5 rec-dot rec-dot-pulse" aria-hidden="true" />
                Live Archive • {projects.length} Playable Works
              </p>
              <h1 className="mt-3 font-display text-[clamp(3rem,7vw,6.2rem)] font-bold text-rk-white">
                Our Work
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-rk-grey sm:text-base">
                Every edit below plays directly inside the browser from our Google Drive
                portfolio library. Use ← / → keys inside the player to browse seamlessly.
              </p>
            </div>
            <div className="relative w-full lg:w-80">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-rk-grey"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search any video..."
                aria-label="Search portfolio videos"
                className="w-full border border-rk-border-strong bg-rk-charcoal py-3 pr-4 pl-10 text-sm text-rk-white placeholder:text-rk-muted focus:border-rk-yellow focus:outline-none"
              />
            </div>
          </div>

          {/* Sticky Filter Pills — smooth edge-to-edge swipe on mobile */}
          <div className="sticky top-16 z-20 -mx-5 mt-6 border-b border-rk-border/60 bg-rk-black/92 px-5 py-3 backdrop-blur-md sm:top-[72px] sm:mx-0 sm:px-0">
            <div
              role="tablist"
              aria-label="Filter portfolio by category"
              className="no-scrollbar flex gap-2 overflow-x-auto"
            >
            {[
              { slug: "all", label: `All (${projects.length})` },
              {
                slug: "best",
                label: `Best of Works (${projects.filter((p) => p.isBestOfWorks).length})`,
              },
              ...categories.map((c) => ({
                slug: c.slug,
                label: `${c.displayName} (${c.projectCount})`,
              })),
            ].map((tab) => {
              const isActive = activeCategory === tab.slug;
              return (
                <button
                  key={tab.slug}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(tab.slug)}
                  className={`relative shrink-0 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors ${
                    isActive
                      ? "font-semibold text-rk-black"
                      : "border border-rk-border text-rk-white/80 hover:border-rk-yellow hover:text-rk-yellow"
                  }`}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="active-filter-pill"
                      transition={{ duration: 0.28, ease: CINEMA_EASE }}
                      className="absolute inset-0 bg-rk-yellow"
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
            </div>
          </div>

          {/* Grid */}
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((project) => (
              <article
                key={project.id}
                className="group flex flex-col overflow-hidden border border-rk-border bg-rk-charcoal transition-all duration-300 hover:-translate-y-1 hover:border-rk-yellow/75"
              >
                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  className="relative block aspect-video w-full overflow-hidden bg-rk-black text-left"
                >
                  <VideoPoster
                    src={project.posterUrl}
                    fallbackSrc={project.fallbackPosterUrl}
                    alt={project.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-rk-black/80 via-transparent to-transparent" />
                  <span className="absolute top-2.5 left-2.5 border border-rk-border-strong bg-rk-black/75 px-2 py-0.5 font-mono text-[9px] tracking-[0.12em] text-rk-yellow uppercase">
                    {project.formatLabel}
                  </span>
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-rk-yellow/80 bg-rk-black/70 text-rk-yellow transition-transform group-hover:scale-110">
                      <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
                    </span>
                  </span>
                </button>
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <p className="truncate slate-label text-rk-grey">
                      {project.driveFolderName}
                    </p>
                    <h2 className="mt-1 truncate font-display text-xl font-bold text-rk-white group-hover:text-rk-yellow">
                      {project.title}
                    </h2>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-rk-border/70 pt-3">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      className="slate-label text-rk-yellow hover:text-rk-white"
                    >
                      Play Video
                    </button>
                    <Link
                      href={`/${region}/work/${project.slug}`}
                      className="inline-flex items-center gap-1 slate-label text-rk-grey hover:text-rk-yellow"
                    >
                      Details
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </main>

      <SiteFooter region={region} categories={categories} settings={settings} />
      <MobileBottomBar
        region={region}
        instagramUrl={settings.instagram}
        hidden={Boolean(selectedProject) || enquiryOpen}
      />

      <VideoLightboxDialog
        project={selectedProject}
        playlist={filtered}
        region={region}
        onSelectProject={(p) => setSelectedProject(p)}
        onClose={() => setSelectedProject(null)}
      />
      <EnquiryModal
        open={enquiryOpen}
        region={region}
        categories={categories}
        onClose={() => setEnquiryOpen(false)}
      />
    </div>
  );
}
