"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowLeft,
  ArrowUpRight,
  MessageCircle,
  Play,
  Search,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { buildWhatsAppLink } from "@/lib/constants";
import type {
  GenreShowcaseItem,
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
  genres: GenreShowcaseItem[];
  /** Empty / undefined shows the Genre Hub; specific slug opens that genre's focused gallery */
  initialCategory?: string;
  settings: StudioSettings;
}

type EventSubFilter = "all" | "signature" | "college" | "special";

function classifyEventVideo(project: ProjectRecord): EventSubFilter {
  const t = project.title.toLowerCase();
  if (project.isBestOfWorks) return "signature";
  if (t.includes("college event")) return "college";
  return "special";
}

export function PortfolioExplorer({
  region,
  projects,
  genres,
  initialCategory = "",
  settings,
}: PortfolioExplorerProps) {
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [eventSub, setEventSub] = useState<EventSubFilter>("all");
  const [query, setQuery] = useState("");
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  // Sync if URL query param changes via navigation
  useEffect(() => {
    setActiveCategory(initialCategory);
    setEventSub("all");
  }, [initialCategory]);

  const switchCategory = (slug: string) => {
    setActiveCategory(slug);
    setEventSub("all");
    setQuery("");
    const target = slug
      ? `/${region}/work?category=${encodeURIComponent(slug)}`
      : `/${region}/work`;
    router.replace(target, { scroll: true });
  };

  const isGenreHubMode = !activeCategory && !query.trim();
  const currentGenre = genres.find((g) => g.slug === activeCategory) || null;
  const bestCount = projects.filter((p) => p.isBestOfWorks).length;

  const baseGenreList = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      const catOk =
        !activeCategory || activeCategory === "all"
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

  // Sub-filter strictly for large Event Edits genre (18 videos → scannable!)
  const displayedVideos = useMemo(() => {
    if (activeCategory === "event-edits" && eventSub !== "all") {
      return baseGenreList.filter((p) => classifyEventVideo(p) === eventSub);
    }
    return baseGenreList;
  }, [activeCategory, baseGenreList, eventSub]);

  const eventSubCounts = useMemo(() => {
    if (activeCategory !== "event-edits") return null;
    const sig = baseGenreList.filter((p) => classifyEventVideo(p) === "signature").length;
    const col = baseGenreList.filter((p) => classifyEventVideo(p) === "college").length;
    const spc = baseGenreList.filter((p) => classifyEventVideo(p) === "special").length;
    return { all: baseGenreList.length, sig, col, spc };
  }, [activeCategory, baseGenreList]);

  // Adaptive aspect ratio layout: Portrait genres feel like Instagram Reels (2-col mobile!)
  const isPortraitGenre = currentGenre?.dominantRatio === "9:16";
  const isLandscapeGenre = currentGenre?.dominantRatio === "16:9";

  const gridClasses = isPortraitGenre
    ? "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4"
    : isLandscapeGenre
      ? "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-2"
      : "grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4";

  const relatedGenres = useMemo(() => {
    return genres.filter((g) => g.slug !== activeCategory).slice(0, 4);
  }, [genres, activeCategory]);

  const headerTitle = currentGenre
    ? currentGenre.displayName
    : activeCategory === "best"
      ? "Best of Works"
      : activeCategory === "all"
        ? "Full Archive"
        : query.trim()
          ? `Search: "${query.trim()}"`
          : "Explore By Genre";

  const headerSubtitle = currentGenre
    ? `${currentGenre.shortDescription}`
    : activeCategory === "best"
      ? "Our 5 signature cuts showcasing fast pacing, slow emotion, documentary, pre-wedding, and culinary craft."
      : activeCategory === "all"
        ? `All ${projects.length} real edits from our studio library — pick any genre tab above to narrow down.`
        : `Choose your exact project genre to see relevant work without scrolling through unrelated videos.`;

  return (
    <div className="min-h-screen bg-rk-black text-rk-white">
      <SiteHeader region={region} onStartProject={() => setEnquiryOpen(true)} />

      <main id="main-content" className="pt-24 pb-24 sm:pt-28">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          {/* Top Breadcrumb + Genre Header */}
          <div className="border-b border-rk-border pb-7 sm:pb-9">
            {activeCategory || query.trim() ? (
              <button
                type="button"
                onClick={() => switchCategory("")}
                className="mb-5 inline-flex items-center gap-2 slate-label text-rk-grey transition-colors hover:text-rk-yellow"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                All Genres
              </button>
            ) : null}

            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <p className="flex items-center gap-2 slate-label text-rk-yellow">
                  <span className="h-1.5 w-1.5 rec-dot rec-dot-pulse" aria-hidden="true" />
                  {currentGenre
                    ? `${currentGenre.projectCount} ${currentGenre.projectCount === 1 ? "Edit" : "Edits"} • ${currentGenre.dominantRatio === "9:16" ? "Vertical Reels" : currentGenre.dominantRatio === "16:9" ? "Widescreen" : "Mixed Formats"}`
                    : `${genres.length} Curated Genres • ${projects.length} Total Edits`}
                </p>
                <h1 className="mt-2.5 font-display text-[clamp(2.6rem,7vw,5.6rem)] leading-[0.9] font-bold text-rk-white">
                  {headerTitle}
                </h1>
                <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-rk-grey sm:text-base">
                  {headerSubtitle}
                </p>
                {currentGenre ? (
                  <p className="mt-1.5 font-mono text-[11px] tracking-[0.06em] text-rk-white/70">
                    <span className="text-rk-yellow uppercase">Ideal for: </span>
                    {currentGenre.idealFor}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                {currentGenre ? (
                  <a
                    href={buildWhatsAppLink(
                      `Hi RK Media Works! I explored your ${currentGenre.displayName} edits and want to discuss a project.`,
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#25D366] px-5 py-3 font-mono text-[11px] font-semibold tracking-[0.1em] text-[#071c0e] uppercase"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Book {currentGenre.displayName}
                  </a>
                ) : null}

                <div className="relative w-full sm:w-68">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-rk-grey"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search any edit..."
                    aria-label="Search portfolio videos"
                    className="w-full rounded-sm border border-rk-border-strong bg-rk-charcoal py-2.5 pr-4 pl-10 text-sm text-rk-white placeholder:text-rk-muted focus:border-rk-yellow focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Genre Switcher Pills */}
          <div className="sticky top-16 z-20 -mx-4 border-b border-rk-border/60 bg-rk-black/92 px-4 py-3 backdrop-blur-md sm:top-[72px] sm:mx-0 sm:px-0">
            <div
              role="tablist"
              aria-label="Switch portfolio genre"
              className="no-scrollbar flex gap-2 overflow-x-auto"
            >
              {[
                { slug: "", label: "All Genres" },
                { slug: "best", label: `Best (${bestCount})` },
                ...genres.map((g) => ({
                  slug: g.slug,
                  label: `${g.displayName} (${g.projectCount})`,
                })),
                { slug: "all", label: `All ${projects.length}` },
              ].map((tab) => {
                const isActive = activeCategory === tab.slug && !query.trim();
                return (
                  <button
                    key={tab.slug || "hub"}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => switchCategory(tab.slug)}
                    className={`relative shrink-0 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors sm:px-4 sm:py-2.5 sm:text-[11px] ${
                      isActive
                        ? "font-semibold text-rk-black"
                        : "border border-rk-border text-rk-white/80 hover:border-rk-yellow hover:text-rk-yellow"
                    }`}
                  >
                    {isActive ? (
                      <motion.span
                        layoutId="work-genre-pill"
                        transition={{ duration: 0.25, ease: CINEMA_EASE }}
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

          {/* ═══════════════════════════════════════════════════════
              MODE A: GENRE HUB (Default clean overview — NO 63-video wall)
          ═══════════════════════════════════════════════════════ */}
          {isGenreHubMode ? (
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {genres.map((genre, idx) => (
                <button
                  key={genre.id}
                  type="button"
                  onClick={() => switchCategory(genre.slug)}
                  className="group relative flex h-56 flex-col justify-end overflow-hidden rounded-sm border border-rk-border bg-rk-charcoal p-5 text-left transition-all hover:border-rk-yellow active:scale-[0.985] sm:h-64"
                >
                  <VideoPoster
                    src={genre.realCoverUrl}
                    fallbackSrc={genre.fallbackCoverUrl}
                    alt={`${genre.displayName} edits`}
                    className="absolute inset-0 h-full w-full object-cover opacity-65 brightness-105 transition-transform duration-700 group-hover:scale-105 group-hover:opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-rk-black via-rk-black/48 to-transparent" />
                  <span className="absolute top-3.5 right-3.5 rounded-full border border-rk-border-strong bg-rk-black/80 px-2.5 py-1 font-mono text-[10px] text-rk-yellow uppercase">
                    {genre.projectCount} {genre.projectCount === 1 ? "Edit" : "Edits"}
                  </span>
                  <div className="relative z-10 flex items-end justify-between gap-3">
                    <div>
                      <p className="font-mono text-[10px] tracking-[0.12em] text-rk-white/75 uppercase">
                        {String(idx + 1).padStart(2, "0")} •{" "}
                        {genre.dominantRatio === "9:16"
                          ? "Vertical Reels"
                          : genre.dominantRatio === "16:9"
                            ? "Widescreen"
                            : "Mixed"}
                      </p>
                      <h2 className="mt-1 font-display text-3xl leading-none font-bold text-rk-white group-hover:text-rk-yellow">
                        {genre.displayName}
                      </h2>
                      <p className="mt-1.5 line-clamp-2 text-xs text-rk-white/75">
                        {genre.shortDescription}
                      </p>
                    </div>
                    <ArrowUpRight className="h-5 w-5 shrink-0 text-rk-white transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-rk-yellow" />
                  </div>
                </button>
              ))}
            </div>
          ) : (
            /* ═══════════════════════════════════════════════════════
               MODE B: DEDICATED GENRE SHOWCASE (Adaptive 9:16 / 16:9 Grid)
            ═══════════════════════════════════════════════════════ */
            <>
              {/* Smart Sub-Tag Pills inside large Event Edits genre (18 videos) */}
              {eventSubCounts ? (
                <div className="mt-6 flex flex-wrap gap-2">
                  {[
                    { id: "all" as const, label: `All Events (${eventSubCounts.all})` },
                    { id: "signature" as const, label: `Signature (${eventSubCounts.sig})` },
                    { id: "college" as const, label: `College Aftermovies (${eventSubCounts.col})` },
                    { id: "special" as const, label: `Special Events (${eventSubCounts.spc})` },
                  ].map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setEventSub(sub.id)}
                      className={`rounded-full px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors ${
                        eventSub === sub.id
                          ? "bg-rk-white font-semibold text-rk-black"
                          : "border border-rk-border-strong text-rk-grey hover:border-rk-yellow hover:text-rk-yellow"
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              ) : null}

              {/* Adaptive Video Grid */}
              <div className={`mt-7 ${gridClasses}`}>
                {displayedVideos.map((project) => {
                  const isCardPortrait =
                    project.aspectRatio === "9:16" || project.aspectRatio === "4:5";
                  const thumbAspect = isPortraitGenre
                    ? "aspect-[9/16]"
                    : isLandscapeGenre
                      ? "aspect-video"
                      : isCardPortrait
                        ? "aspect-[4/5]"
                        : "aspect-video";

                  return (
                    <article
                      key={project.id}
                      onMouseEnter={() => setHoveredCardId(project.id)}
                      onMouseLeave={() => setHoveredCardId((cur) => (cur === project.id ? null : cur))}
                      className="group flex flex-col overflow-hidden rounded-sm border border-rk-border bg-rk-charcoal transition-all duration-300 hover:border-rk-yellow/75 active:scale-[0.985]"
                    >
                      {/* Clean Zero-Overlay Thumbnail + Desktop Hover-to-Play MP4 Preview */}
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        aria-label={`Play ${project.title}`}
                        className={`relative block w-full overflow-hidden bg-rk-black text-left ${thumbAspect}`}
                      >
                        {hoveredCardId === project.id && project.streamUrl ? (
                          <video
                            src={project.streamUrl}
                            poster={project.posterUrl}
                            muted
                            loop
                            playsInline
                            autoPlay
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <VideoPoster
                            src={project.posterUrl}
                            fallbackSrc={project.fallbackPosterUrl}
                            alt={project.title}
                            className="h-full w-full object-cover brightness-105 contrast-105 transition-transform duration-500 group-hover:scale-105"
                          />
                        )}
                      </button>
                      <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate font-mono text-[9px] tracking-[0.1em] text-rk-grey uppercase sm:text-[10px]">
                              {project.formatLabel}
                            </p>
                            <span className="shrink-0 font-mono text-[9px] text-rk-yellow uppercase">
                              {project.aspectRatio}
                            </span>
                          </div>
                          <h2 className="mt-1 line-clamp-2 font-display text-base leading-tight font-bold text-rk-white group-hover:text-rk-yellow sm:text-xl">
                            {project.title}
                          </h2>
                        </div>
                        <div className="mt-3 flex items-center justify-between border-t border-rk-border/60 pt-2.5">
                          <button
                            type="button"
                            onClick={() => setSelectedProject(project)}
                            className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold tracking-[0.1em] text-rk-yellow uppercase hover:text-rk-white"
                          >
                            <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                            Play
                          </button>
                          <Link
                            href={`/${region}/work/${project.slug}`}
                            className="inline-flex items-center gap-0.5 font-mono text-[10px] tracking-[0.08em] text-rk-grey uppercase hover:text-rk-yellow"
                          >
                            Page
                            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {displayedVideos.length === 0 ? (
                <div className="mt-8 rounded-sm border border-rk-border bg-rk-charcoal p-12 text-center">
                  <p className="font-display text-2xl text-rk-white">
                    No matching edits found
                  </p>
                  <button
                    type="button"
                    onClick={() => switchCategory("")}
                    className="mt-4 rounded-sm bg-rk-yellow px-5 py-2.5 font-mono text-xs font-semibold text-rk-black uppercase"
                  >
                    Browse All Genres
                  </button>
                </div>
              ) : null}

              {/* Explore Next Genre Strip */}
              <section className="mt-16 border-t border-rk-border pt-12">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl font-bold text-rk-white sm:text-3xl">
                    Explore Another Genre
                  </h2>
                  <button
                    type="button"
                    onClick={() => switchCategory("")}
                    className="slate-label text-rk-yellow hover:text-rk-white"
                  >
                    All {genres.length} Genres →
                  </button>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                  {relatedGenres.map((genre) => (
                    <button
                      key={genre.id}
                      type="button"
                      onClick={() => switchCategory(genre.slug)}
                      className="group relative flex h-36 flex-col justify-end overflow-hidden rounded-sm border border-rk-border bg-rk-charcoal p-4 text-left transition-all hover:border-rk-yellow active:scale-[0.985]"
                    >
                      <VideoPoster
                        src={genre.realCoverUrl}
                        fallbackSrc={genre.fallbackCoverUrl}
                        alt={genre.displayName}
                        className="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-500 group-hover:scale-105 group-hover:opacity-75"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-rk-black via-rk-black/45 to-transparent" />
                      <div className="relative z-10">
                        <p className="font-mono text-[9px] tracking-[0.1em] text-rk-yellow uppercase">
                          {genre.projectCount} Cuts
                        </p>
                        <p className="mt-0.5 font-display text-lg leading-tight font-bold text-rk-white group-hover:text-rk-yellow">
                          {genre.displayName}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      </main>

      <SiteFooter region={region} categories={genres} settings={settings} />
      <MobileBottomBar
        region={region}
        instagramUrl={settings.instagram}
        hidden={Boolean(selectedProject) || enquiryOpen}
      />

      <VideoLightboxDialog
        project={selectedProject}
        playlist={displayedVideos}
        region={region}
        onSelectProject={(p) => setSelectedProject(p)}
        onClose={() => setSelectedProject(null)}
      />
      <EnquiryModal
        open={enquiryOpen}
        region={region}
        categories={genres}
        defaultProjectType={currentGenre?.displayName}
        onClose={() => setEnquiryOpen(false)}
      />
    </div>
  );
}
