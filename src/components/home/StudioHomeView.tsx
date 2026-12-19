"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Film,
  Instagram,
  MessageCircle,
  Pause,
  Play,
  Search,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  CREATIVE_PILLARS,
  INSTAGRAM_URL,
  WHATSAPP_BASE_URL,
  WORKFLOW_STEPS,
  buildWhatsAppLink,
  formatCurrency,
} from "@/lib/constants";
import type {
  CategoryRecord,
  PricingPackage,
  ProjectRecord,
  RegionCode,
  StudioSettings,
} from "@/lib/types";
import { MobileBottomBar } from "@/components/layout/MobileBottomBar";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { BrandIntro } from "@/components/motion/BrandIntro";
import {
  CINEMA_EASE,
  CinemaReveal,
  ScrollProgressBar,
  SlateLineReveal,
} from "@/components/motion/CinemaReveal";
import { EnquiryModal } from "@/components/enquiry/EnquiryModal";
import { PricingCalculator } from "@/components/pricing/PricingCalculator";
import { SmartVideoPlayer } from "@/components/portfolio/SmartVideoPlayer";
import { VideoLightboxDialog } from "@/components/portfolio/VideoLightboxDialog";
import { VideoPoster } from "@/components/portfolio/VideoPoster";

interface StudioHomeViewProps {
  region: RegionCode;
  bestOfWorks: ProjectRecord[];
  allProjects: ProjectRecord[];
  categories: Array<CategoryRecord & { projectCount: number }>;
  pricing: PricingPackage[];
  settings: StudioSettings;
}

const HERO_FRAMES = [
  {
    src: "/frames/event-stage.jpg",
    label: "FAST PACED EVENTS • AFTERMOVIES",
    alt: "Volumetric amber and crimson concert stage lighting",
  },
  {
    src: "/frames/wedding-cinema.jpg",
    label: "WEDDING & PRE-WEDDING CINEMA",
    alt: "Warm tungsten heritage wedding film frame",
  },
  {
    src: "/frames/real-estate.jpg",
    label: "REAL ESTATE • ARCHITECTURAL EDITS",
    alt: "Twilight minimalist architectural villa frame",
  },
  {
    src: "/frames/motion-ai.jpg",
    label: "MOTION GRAPHICS & AI EDITS",
    alt: "Sculptural dark metallic ribbons and golden light refraction",
  },
];

export function StudioHomeView({
  region,
  bestOfWorks,
  allProjects,
  categories,
  pricing,
  settings,
}: StudioHomeViewProps) {
  const [heroIdx, setHeroIdx] = useState(0);
  const [reelPaused, setReelPaused] = useState(false);

  // Interactive Homepage Screening Theater (Best of Works)
  const [theaterIdx, setTheaterIdx] = useState(0);
  const theaterPlayerRef = useRef<HTMLDivElement>(null);
  const activeTheaterWork = bestOfWorks[theaterIdx] || bestOfWorks[0] || allProjects[0];

  // Preload all 5 featured thumbnails so switching cuts is instantaneous (0ms flash)
  useEffect(() => {
    for (const item of bestOfWorks) {
      if (!item.posterUrl) continue;
      const img = new window.Image();
      img.referrerPolicy = "no-referrer";
      img.src = item.posterUrl;
    }
  }, [bestOfWorks]);

  const selectFeaturedCut = (idx: number, shouldScrollMobile = false) => {
    const safeIdx = (idx + bestOfWorks.length) % bestOfWorks.length;
    setTheaterIdx(safeIdx);
    if (shouldScrollMobile && typeof window !== "undefined" && window.innerWidth < 1024) {
      theaterPlayerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Interactive All-Works Showcase Explorer
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(12);

  // Lightbox player with full Prev/Next playlist queue
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [defaultProjectType, setDefaultProjectType] = useState<string | undefined>(
    undefined,
  );

  // Subtle hero background cycle (respects Pause toggle + prefers-reduced-motion)
  useEffect(() => {
    if (reelPaused) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const id = window.setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % HERO_FRAMES.length);
    }, 5200);
    return () => window.clearInterval(id);
  }, [reelPaused]);

  const filteredWorks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allProjects.filter((p) => {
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
  }, [allProjects, activeCategory, searchQuery]);

  const displayedWorks = filteredWorks.slice(0, visibleCount);

  const openEnquiry = (type?: string) => {
    setDefaultProjectType(type);
    setEnquiryOpen(true);
  };

  return (
    <div className="relative min-h-screen bg-rk-black text-rk-white">
      <BrandIntro />
      <ScrollProgressBar />
      <SiteHeader region={region} onStartProject={() => openEnquiry()} />

      <main id="main-content">
        {/* ═══════════════════════════════════════════════════════
            SECTION 01 — INTERACTIVE CINEMATIC HERO
        ═══════════════════════════════════════════════════════ */}
        <section className="relative flex min-h-[96svh] flex-col justify-end overflow-hidden bg-rk-black pt-24 pb-12 sm:pb-16 lg:pb-18">
          <div className="absolute inset-0">
            <AnimatePresence mode="sync">
              <motion.div
                key={HERO_FRAMES[heroIdx].src}
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 0.56, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.05, ease: CINEMA_EASE }}
                className="absolute inset-0"
              >
                <Image
                  src={HERO_FRAMES[heroIdx].src}
                  alt={HERO_FRAMES[heroIdx].alt}
                  fill
                  sizes="100vw"
                  priority={heroIdx === 0}
                  className="object-cover"
                />
              </motion.div>
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-t from-rk-black via-rk-black/52 to-rk-black/38" />
            <div className="absolute inset-0 bg-gradient-to-r from-rk-black/90 via-rk-black/35 to-transparent" />
          </div>

          <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
            {/* Live Stats + REC Badge */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: CINEMA_EASE }}
              className="mb-5 flex flex-wrap items-center gap-3"
            >
              <span className="inline-flex items-center gap-2 border border-rk-border-strong bg-rk-black/75 px-3 py-1.5 backdrop-blur-sm">
                <span className="h-2 w-2 rec-dot rec-dot-pulse" aria-hidden="true" />
                <span className="slate-label text-rk-white">
                  {allProjects.length} REAL EDITS • READY TO PLAY
                </span>
              </span>
              <span className="slate-label text-rk-yellow">
                {HERO_FRAMES[heroIdx].label}
              </span>
            </motion.div>

            <h1 className="max-w-5xl font-display text-[clamp(3.25rem,10vw,8.5rem)] font-bold leading-[0.87] tracking-[-0.025em] text-rk-white">
              <SlateLineReveal delay={0.06}>EVERY FRAME</SlateLineReveal>
              <SlateLineReveal delay={0.14}>
                HAS A <span className="text-rk-yellow">FEELING.</span>
              </SlateLineReveal>
            </h1>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24, ease: CINEMA_EASE }}
              className="mt-7 flex flex-col justify-between gap-7 border-t border-rk-border/80 pt-6 lg:flex-row lg:items-end"
            >
              <div className="max-w-xl">
                <p className="font-mono text-xs tracking-[0.14em] text-rk-yellow uppercase">
                  {region === "india"
                    ? "Edits starting at ₹1,500 • Fast & Retention Combos"
                    : "Basic Edits $75 • Fast & Retention Edits $90"}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-rk-white/80 sm:text-base">
                  Watch all {allProjects.length} real projects from our Google Drive archive
                  directly below — no downloading, no jumping away. Weddings, pre-weddings,
                  events, real estate, creator reels, and AI edits.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                <a
                  href="#theater"
                  className="col-span-2 inline-flex items-center justify-center gap-2 bg-rk-yellow px-6 py-3.5 font-mono text-[11px] font-semibold tracking-[0.13em] text-rk-black uppercase transition-transform hover:-translate-y-0.5 sm:col-span-1"
                >
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  Watch Showreel
                </a>
                <a
                  href={WHATSAPP_BASE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-[#25D366] px-4 py-3.5 font-mono text-[11px] font-semibold tracking-[0.1em] text-[#071c0e] uppercase transition-transform hover:-translate-y-0.5 sm:px-5"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
                <div className="flex items-center gap-2">
                  <a
                    href={settings.instagram || INSTAGRAM_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-2 border border-rk-border-strong bg-rk-black/65 px-3 py-3.5 font-mono text-[11px] tracking-[0.1em] text-rk-white uppercase backdrop-blur-sm transition-colors hover:border-rk-yellow hover:text-rk-yellow sm:flex-none sm:px-4"
                  >
                    <Instagram className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">Instagram</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setReelPaused((p) => !p)}
                    aria-label={
                      reelPaused
                        ? "Play background showreel cycle"
                        : "Pause background showreel cycle"
                    }
                    className="inline-flex h-[46px] w-[46px] shrink-0 items-center justify-center border border-rk-border-strong bg-rk-black/65 text-rk-white/85 transition-colors hover:border-rk-yellow hover:text-rk-yellow"
                  >
                    {reelPaused ? (
                      <Play className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Pause className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
            SECTION 02 — LIVE SCREENING THEATER (BEST OF WORKS)
        ═══════════════════════════════════════════════════════ */}
        <section
          id="theater"
          className="border-t border-rk-border bg-rk-charcoal py-14 sm:px-8 sm:py-22 lg:px-12"
        >
          <div className="mx-auto max-w-[1440px]">
            <CinemaReveal className="flex flex-col justify-between gap-3 px-5 pb-7 sm:px-0 sm:pb-9 md:flex-row md:items-end">
              <div>
                <p className="flex items-center gap-2 slate-label text-rk-yellow">
                  <Film className="h-3.5 w-3.5" aria-hidden="true" />
                  01 / Screening Room • BEST OF WORKS
                </p>
                <h2 className="mt-2 font-display text-[clamp(2.2rem,5.5vw,4.5rem)] leading-[0.9] font-bold text-rk-white">
                  Press Play &amp; Feel The Cut
                </h2>
              </div>
              <p className="max-w-sm text-xs leading-relaxed text-rk-grey sm:text-sm">
                Pick any featured cut to preview cleanly in its true 9:16 or 16:9 ratio.
              </p>
            </CinemaReveal>

            {activeTheaterWork ? (
              <div className="grid gap-8 lg:grid-cols-12 lg:gap-7">
                {/* Clean Edge-to-Edge Screening Player on Mobile */}
                <div
                  ref={theaterPlayerRef}
                  className="min-w-0 scroll-mt-16 lg:col-span-8"
                >
                  <div className="overflow-hidden border-y border-rk-border-strong bg-black sm:rounded-sm sm:border sm:shadow-2xl">
                    {/* Slim 1-Line Header (38px) */}
                    <div className="flex h-10 items-center justify-between gap-3 border-b border-rk-border/70 bg-rk-black px-4 sm:px-5">
                      <span className="flex min-w-0 items-center gap-2 font-mono text-[10px] tracking-[0.12em] text-rk-yellow uppercase">
                        <span className="h-1.5 w-1.5 shrink-0 rec-dot rec-dot-pulse" aria-hidden="true" />
                        <span className="truncate">
                          {activeTheaterWork.formatLabel}
                        </span>
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-rk-grey uppercase">
                        {activeTheaterWork.aspectRatio} • 0{theaterIdx + 1}/0{bestOfWorks.length}
                      </span>
                    </div>

                    <SmartVideoPlayer
                      project={activeTheaterWork}
                      onSwipePrev={() => selectFeaturedCut(theaterIdx - 1)}
                      onSwipeNext={() => selectFeaturedCut(theaterIdx + 1)}
                    />

                    {/* Subtle Swipe / Progress Dot Indicator */}
                    <div className="flex items-center justify-center gap-2 border-t border-rk-border/50 bg-rk-black py-2.5">
                      {bestOfWorks.map((item, idx) => {
                        const isDotActive = idx === theaterIdx;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => selectFeaturedCut(idx)}
                            aria-label={`Select cut ${idx + 1}: ${item.title}`}
                            className={`h-1.5 rounded-full transition-all duration-300 ${
                              isDotActive
                                ? "w-6 bg-rk-yellow"
                                : "w-1.5 bg-rk-border-strong hover:bg-rk-grey"
                            }`}
                          />
                        );
                      })}
                      <span className="ml-2 font-mono text-[9px] tracking-[0.1em] text-rk-muted uppercase sm:hidden">
                        Swipe
                      </span>
                    </div>

                    {/* Clean 1-Row Footer: Title + Compact WhatsApp CTA */}
                    <div className="flex items-center justify-between gap-3 border-t border-rk-border/70 bg-rk-black px-4 py-3.5 sm:px-5 sm:py-4">
                      <h3 className="min-w-0 font-display text-xl leading-tight font-bold text-rk-white sm:text-3xl">
                        {activeTheaterWork.title}
                      </h3>
                      <a
                        href={buildWhatsAppLink(
                          `Hi RK Media Works! I watched "${activeTheaterWork.title}" in your screening room and want a similar edit.`,
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-sm bg-[#25D366] px-3.5 py-2.5 font-mono text-[10px] font-bold tracking-[0.06em] text-[#071c0e] uppercase transition-transform active:scale-[0.97] sm:px-5 sm:py-3 sm:text-[11px]"
                      >
                        <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="hidden sm:inline">Book This Style</span>
                        <span className="sm:hidden">Book</span>
                      </a>
                    </div>
                  </div>
                </div>

                {/* Breathable Editorial Playlist Rows (Zero Nested Borders, Zero Truncation) */}
                <div className="min-w-0 px-5 sm:px-0 lg:col-span-4">
                  <p className="slate-label border-b border-rk-border pb-3 text-rk-grey">
                    Featured Cuts ({bestOfWorks.length})
                  </p>
                  <div className="divide-y divide-rk-border border-b border-rk-border">
                    {bestOfWorks.map((item, idx) => {
                      const isPlaying = item.id === activeTheaterWork.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => selectFeaturedCut(idx, true)}
                          className={`group relative flex min-h-[76px] w-full items-center gap-3.5 py-3 pr-2 pl-3.5 text-left transition-all active:scale-[0.985] ${
                            isPlaying
                              ? "bg-rk-black/70"
                              : "hover:bg-rk-black/35"
                          }`}
                        >
                          {/* Crisp 3px Signature Yellow Active Bar */}
                          <span
                            aria-hidden="true"
                            className={`absolute top-2 bottom-2 left-0 w-[3px] rounded-full transition-colors ${
                              isPlaying ? "bg-rk-yellow" : "bg-transparent"
                            }`}
                          />
                          <div className="relative h-14 w-22 shrink-0 overflow-hidden rounded-[2px] bg-rk-black sm:h-15 sm:w-24">
                            <VideoPoster
                              src={item.posterUrl}
                              fallbackSrc={item.fallbackPosterUrl}
                              alt={item.title}
                              className="h-full w-full object-cover brightness-105 contrast-105 transition-transform duration-500 group-hover:scale-105"
                            />
                            {isPlaying ? (
                              <span className="absolute inset-0 flex items-center justify-center bg-black/40">
                                <span className="h-2.5 w-2.5 rec-dot rec-dot-pulse" />
                              </span>
                            ) : null}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p
                              className={`font-mono text-[10px] tracking-[0.1em] uppercase ${
                                isPlaying ? "text-rk-yellow" : "text-rk-grey"
                              }`}
                            >
                              0{idx + 1} • {item.aspectRatio} • {item.formatLabel}
                            </p>
                            <p className="mt-1 font-display text-lg leading-tight font-bold text-rk-white group-hover:text-rk-yellow">
                              {item.title}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
            SECTION 03 — ALL 63 REAL WORKS (Interactive Filter + Search)
        ═══════════════════════════════════════════════════════ */}
        <section
          id="all-works"
          className="border-t border-rk-border bg-rk-black px-5 py-20 sm:px-8 sm:py-24 lg:px-12"
        >
          <div className="mx-auto max-w-[1440px]">
            <div className="flex flex-col justify-between gap-6 border-b border-rk-border pb-8 lg:flex-row lg:items-end">
              <div>
                <p className="slate-label text-rk-yellow">
                  02 / Complete Portfolio Library • {allProjects.length} Real Edits
                </p>
                <h2 className="mt-2.5 font-display text-[clamp(2.5rem,6vw,4.8rem)] font-bold text-rk-white">
                  Explore Every Work
                </h2>
              </div>

              {/* Instant Search Input */}
              <div className="relative w-full lg:w-80">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-rk-grey"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setVisibleCount(12);
                  }}
                  placeholder="Search wedding, event, AI, real estate..."
                  aria-label="Search portfolio videos"
                  className="w-full border border-rk-border-strong bg-rk-charcoal py-3 pr-4 pl-10 text-sm text-rk-white placeholder:text-rk-muted focus:border-rk-yellow focus:outline-none"
                />
              </div>
            </div>

            {/* Sticky Category Filter Tabs — smooth edge-to-edge swipe while roaming all 63 works */}
            <div className="sticky top-16 z-20 -mx-5 mt-5 border-b border-rk-border/60 bg-rk-black/92 px-5 py-3 backdrop-blur-md sm:top-[72px] sm:mx-0 sm:px-0">
              <div
                role="tablist"
                aria-label="Filter all portfolio works by category"
                className="no-scrollbar flex gap-2 overflow-x-auto"
              >
              {[
                { slug: "all", label: `All Works (${allProjects.length})` },
                { slug: "best", label: `Best of Works (${bestOfWorks.length})` },
                ...categories.map((c) => ({
                  slug: c.slug,
                  label: `${c.displayName} (${c.projectCount})`,
                })),
              ].map((tab) => {
                const active = activeCategory === tab.slug;
                return (
                  <button
                    key={tab.slug}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setActiveCategory(tab.slug);
                      setVisibleCount(12);
                    }}
                    className={`relative shrink-0 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors ${
                      active
                        ? "font-semibold text-rk-black"
                        : "border border-rk-border text-rk-white/80 hover:border-rk-yellow hover:text-rk-yellow"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="home-work-filter-pill"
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

            {/* Real Playable Video Thumbnail Grid */}
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {displayedWorks.map((project) => (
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
                    <div className="absolute inset-0 bg-gradient-to-t from-rk-black/80 via-transparent to-rk-black/20" />
                    <span className="absolute top-2.5 left-2.5 border border-rk-border-strong bg-rk-black/75 px-2 py-0.5 font-mono text-[9px] tracking-[0.12em] text-rk-yellow uppercase">
                      {project.formatLabel}
                    </span>
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-rk-yellow/80 bg-rk-black/70 text-rk-yellow shadow-lg transition-transform duration-300 group-hover:scale-110">
                        <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
                      </span>
                    </span>
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <p className="truncate font-mono text-[10px] tracking-[0.12em] text-rk-grey uppercase">
                        {project.driveFolderName}
                      </p>
                      <h3 className="mt-1 truncate font-display text-xl font-bold text-rk-white group-hover:text-rk-yellow">
                        {project.title}
                      </h3>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-rk-border/70 pt-3">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="font-mono text-[10px] font-semibold tracking-[0.12em] text-rk-yellow uppercase hover:text-rk-white"
                      >
                        Play Video
                      </button>
                      <Link
                        href={`/${region}/work/${project.slug}`}
                        className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.1em] text-rk-grey uppercase hover:text-rk-yellow"
                      >
                        Page
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {displayedWorks.length === 0 ? (
              <div className="mt-8 border border-rk-border bg-rk-charcoal p-12 text-center">
                <p className="font-display text-2xl text-rk-white">
                  No matching edits found
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setActiveCategory("all");
                  }}
                  className="mt-4 bg-rk-yellow px-5 py-2.5 font-mono text-xs font-semibold text-rk-black uppercase"
                >
                  Reset Filters
                </button>
              </div>
            ) : null}

            {/* Load More / Show All */}
            {filteredWorks.length > visibleCount ? (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + 12)}
                  className="border border-rk-yellow bg-rk-yellow/10 px-7 py-3.5 font-mono text-xs font-semibold tracking-[0.14em] text-rk-yellow uppercase transition-colors hover:bg-rk-yellow hover:text-rk-black"
                >
                  Load More ({filteredWorks.length - visibleCount} remaining)
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleCount(filteredWorks.length)}
                  className="border border-rk-border-strong px-6 py-3.5 font-mono text-xs tracking-[0.12em] text-rk-white/80 uppercase hover:border-rk-yellow hover:text-rk-yellow"
                >
                  Show All {filteredWorks.length}
                </button>
              </div>
            ) : null}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
            SECTION 04 — COMPETITIVE STRATEGIC PRICING + CALCULATOR
        ═══════════════════════════════════════════════════════ */}
        <section
          id="pricing"
          className="border-t border-rk-border bg-rk-charcoal px-5 py-20 sm:px-8 sm:py-28 lg:px-12"
        >
          <div className="mx-auto max-w-[1440px]">
            <CinemaReveal className="flex flex-col justify-between gap-6 pb-12 md:flex-row md:items-end">
              <div>
                <p className="flex items-center gap-2 slate-label text-rk-yellow">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  03 / Competitive Pricing &amp; Combo Packs •{" "}
                  {region === "india" ? "India (INR)" : "US & Global (USD)"}
                </p>
                <h2 className="mt-2.5 font-display text-[clamp(2.5rem,5.5vw,4.8rem)] font-bold text-rk-white">
                  {region === "india"
                    ? "Starts At ₹1,500. Save More In Combos."
                    : "$75 Basic • $90 Fast & Retention."}
                </h2>
              </div>

              <div className="inline-flex border border-rk-border-strong bg-rk-black p-1">
                <Link
                  href="/india#pricing"
                  className={`px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
                    region === "india"
                      ? "bg-rk-yellow font-semibold text-rk-black"
                      : "text-rk-grey hover:text-rk-white"
                  }`}
                >
                  India • ₹ INR
                </Link>
                <Link
                  href="/global#pricing"
                  className={`px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
                    region === "global"
                      ? "bg-rk-yellow font-semibold text-rk-black"
                      : "text-rk-grey hover:text-rk-white"
                  }`}
                >
                  US / Global • $ USD
                </Link>
              </div>
            </CinemaReveal>

            {/* 5 Strategic Packages Grid */}
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {pricing.map((pkg, idx) => (
                <CinemaReveal key={pkg.id} delay={idx * 0.04}>
                  <div
                    className={`flex h-full flex-col justify-between border p-6 sm:p-7 transition-colors ${
                      pkg.isPopular
                        ? "border-rk-yellow bg-rk-black shadow-[0_0_40px_rgba(255,208,0,0.08)]"
                        : "border-rk-border bg-rk-black/75 hover:border-rk-border-strong"
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.12em] uppercase ${
                            pkg.isPopular
                              ? "bg-rk-yellow text-rk-black"
                              : "border border-rk-border-strong text-rk-yellow"
                          }`}
                        >
                          {pkg.badgeLabel || "Package"}
                        </span>
                        {pkg.savingsLabel ? (
                          <span className="bg-rk-red px-2 py-0.5 font-mono text-[10px] font-semibold text-white uppercase">
                            {pkg.savingsLabel}
                          </span>
                        ) : null}
                      </div>

                      <h3 className="mt-4 font-display text-3xl font-bold text-rk-white">
                        {pkg.name}
                      </h3>
                      <p className="mt-1.5 text-xs text-rk-grey">{pkg.subtitle}</p>

                      <div className="mt-5 border-y border-rk-border py-4">
                        <span className="font-display text-5xl font-bold text-rk-white">
                          {formatCurrency(pkg.priceAmount, pkg.currency)}
                        </span>
                        <span className="ml-2 font-mono text-xs text-rk-grey uppercase">
                          {pkg.billingLabel}
                        </span>
                        {pkg.perEditLabel ? (
                          <p className="mt-1.5 font-mono text-[11px] text-rk-yellow">
                            {pkg.perEditLabel}
                          </p>
                        ) : null}
                      </div>

                      <ul className="mt-5 space-y-2.5">
                        {pkg.deliverables.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-sm text-rk-white/85"
                          >
                            <Check
                              className="mt-0.5 h-4 w-4 shrink-0 text-rk-yellow"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-7 space-y-2.5 border-t border-rk-border/70 pt-5">
                      <p className="flex justify-between font-mono text-[10px] text-rk-grey uppercase">
                        <span>{pkg.revisions}</span>
                        <span>{pkg.turnaround}</span>
                      </p>
                      <a
                        href={buildWhatsAppLink(
                          `Hi RK Media Works! I'm interested in the "${pkg.name}" package (${formatCurrency(pkg.priceAmount, pkg.currency)} ${pkg.billingLabel}).`,
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className={`flex w-full items-center justify-center gap-2 py-3 font-mono text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors ${
                          pkg.isPopular
                            ? "bg-rk-yellow text-rk-black hover:bg-rk-white"
                            : "border border-rk-yellow/70 text-rk-yellow hover:bg-rk-yellow hover:text-rk-black"
                        }`}
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        Book on WhatsApp
                      </a>
                    </div>
                  </div>
                </CinemaReveal>
              ))}
            </div>

            {/* Interactive Volume Discount Quote Builder */}
            <PricingCalculator region={region} />
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
            SECTION 05 — CREATIVE APPROACH & WORKFLOW
        ═══════════════════════════════════════════════════════ */}
        <section
          id="approach"
          className="border-t border-rk-border bg-rk-black px-5 py-20 sm:px-8 sm:py-24 lg:px-12"
        >
          <div className="mx-auto max-w-[1440px]">
            <div className="grid gap-10 lg:grid-cols-12">
              <CinemaReveal className="lg:col-span-5">
                <p className="slate-label text-rk-yellow">04 / Why Creators Choose Us</p>
                <h2 className="mt-3 font-display text-[clamp(2.5rem,5.2vw,4.4rem)] font-bold leading-[0.9] text-rk-white">
                  Built For Attention, Pacing &amp; <span className="text-rk-yellow">Impact.</span>
                </h2>
                <p className="mt-5 max-w-md text-sm leading-relaxed text-rk-grey">
                  Every edit combines emotional storytelling with modern retention
                  structure — delivered fast with clear communication on WhatsApp.
                </p>
              </CinemaReveal>

              <div className="grid gap-px bg-rk-border sm:grid-cols-2 lg:col-span-7">
                {CREATIVE_PILLARS.map((pillar) => (
                  <div key={pillar.index} className="bg-rk-black p-7">
                    <span className="font-mono text-xs text-rk-yellow">
                      {pillar.index}
                    </span>
                    <h3 className="mt-3 font-display text-3xl font-bold text-rk-white">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm text-rk-grey">{pillar.copy}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-16 grid gap-6 border-t border-rk-border pt-12 md:grid-cols-5">
              {WORKFLOW_STEPS.map((item) => (
                <div key={item.step} className="border-t-2 border-rk-border pt-5 hover:border-rk-yellow transition-colors">
                  <span className="font-mono text-xs text-rk-yellow">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-bold text-rk-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-rk-grey sm:text-sm">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════
            SECTION 06 — FINAL CONVERSION
        ═══════════════════════════════════════════════════════ */}
        <section
          id="contact"
          className="border-t border-rk-border bg-rk-charcoal px-5 py-24 sm:px-8 lg:px-12"
        >
          <div className="mx-auto max-w-[1440px]">
            <p className="flex items-center gap-2 slate-label text-rk-yellow">
              <span className="h-2 w-2 rec-dot rec-dot-pulse" aria-hidden="true" />
              Let&apos;s Edit Your Next Hit
            </p>
            <h2 className="mt-4 max-w-5xl font-display text-[clamp(2.8rem,8vw,7rem)] font-bold leading-[0.88] text-rk-white">
              READY TO TURN YOUR FOOTAGE INTO{" "}
              <span className="text-rk-yellow">SOMETHING UNFORGETTABLE?</span>
            </h2>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a
                href={WHATSAPP_BASE_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2.5 bg-[#25D366] px-7 py-4 font-mono text-xs font-semibold tracking-[0.12em] text-[#071c0e] uppercase transition-transform hover:-translate-y-0.5"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Chat on WhatsApp
              </a>
              <a
                href={settings.instagram || INSTAGRAM_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2.5 border border-rk-border-strong px-6 py-4 font-mono text-xs tracking-[0.12em] text-rk-white uppercase transition-colors hover:border-rk-yellow hover:text-rk-yellow"
              >
                <Instagram className="h-4 w-4" aria-hidden="true" />
                DM @rk.media.works
              </a>
              <button
                type="button"
                onClick={() => openEnquiry()}
                className="inline-flex items-center gap-2 bg-rk-yellow px-6 py-4 font-mono text-xs font-semibold tracking-[0.12em] text-rk-black uppercase transition-colors hover:bg-rk-white"
              >
                Submit Project Brief
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter region={region} categories={categories} settings={settings} />

      {/* Mobile Sticky Bottom Dock — Zero Floating Button Overlap */}
      <MobileBottomBar
        region={region}
        instagramUrl={settings.instagram}
        hidden={Boolean(selectedProject) || enquiryOpen}
      />

      {/* Subtle Desktop-Only WhatsApp Pill */}
      {!selectedProject && !enquiryOpen ? (
        <div className="fixed right-6 bottom-6 z-30 hidden items-center gap-2 md:flex">
          <a
            href={settings.instagram || INSTAGRAM_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="Follow RK Media Works on Instagram"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-rk-border-strong bg-rk-black/90 text-rk-white shadow-xl backdrop-blur-md transition-all hover:scale-105 hover:border-rk-yellow hover:text-rk-yellow"
          >
            <Instagram className="h-5 w-5" aria-hidden="true" />
          </a>
          <a
            href={WHATSAPP_BASE_URL}
            target="_blank"
            rel="noreferrer"
            aria-label="Chat with RK Media Works on WhatsApp"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[#25D366] px-4 font-mono text-[11px] font-bold text-[#071c0e] uppercase shadow-xl transition-transform hover:scale-105"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            WhatsApp
          </a>
        </div>
      ) : null}

      <VideoLightboxDialog
        project={selectedProject}
        playlist={filteredWorks}
        region={region}
        onSelectProject={(p) => setSelectedProject(p)}
        onClose={() => setSelectedProject(null)}
      />

      <EnquiryModal
        open={enquiryOpen}
        region={region}
        categories={categories}
        defaultProjectType={defaultProjectType}
        onClose={() => setEnquiryOpen(false)}
      />
    </div>
  );
}
