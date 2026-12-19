"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, ChevronDown, MessageCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { buildWhatsAppLink } from "@/lib/constants";
import type { GenreShowcaseItem, IntentGroup, RegionCode } from "@/lib/types";
import { CINEMA_EASE, CinemaReveal } from "@/components/motion/CinemaReveal";
import { VideoPoster } from "@/components/portfolio/VideoPoster";

interface GenreDirectorySectionProps {
  region: RegionCode;
  genres: GenreShowcaseItem[];
  totalWorksCount: number;
}

type IntentFilter = "all" | IntentGroup;

const INTENT_TABS: Array<{ id: IntentFilter; label: string }> = [
  { id: "all", label: "All Crafts" },
  { id: "weddings", label: "Weddings & Couples" },
  { id: "brands", label: "Creators & Brands" },
  { id: "events", label: "Events & Stories" },
];

/**
 * Award-winning film-studio Category & Preview Directory:
 * - Guided Client Intent Bar ("What are you making?") filters genres effortlessly.
 * - Desktop (lg+): Minimalist Editorial Index (sibling focus-dimming) + Sticky Right
 *   Live Video Monitor that smoothly plays muted looping MP4 previews on hover/focus.
 * - Mobile (<lg): Touch-first Expandable Accordion Slate (first row pre-expanded) with
 *   true-ratio bounded preview, "Ideal for:" guide, and direct Explore / WhatsApp CTAs.
 */
export function GenreDirectorySection({
  region,
  genres,
  totalWorksCount,
}: GenreDirectorySectionProps) {
  const [intent, setIntent] = useState<IntentFilter>("all");
  const [activeSlug, setActiveSlug] = useState<string>(genres[0]?.slug || "");
  const [expandedMobileSlug, setExpandedMobileSlug] = useState<string>(
    genres[0]?.slug || "",
  );
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const visibleGenres = useMemo(() => {
    if (intent === "all") return genres;
    return genres.filter((g) => g.intentGroup === intent);
  }, [genres, intent]);

  // Keep active desktop & mobile selections valid whenever intent changes
  useEffect(() => {
    if (!visibleGenres.some((g) => g.slug === activeSlug) && visibleGenres[0]) {
      setActiveSlug(visibleGenres[0].slug);
    }
    if (
      expandedMobileSlug &&
      !visibleGenres.some((g) => g.slug === expandedMobileSlug) &&
      visibleGenres[0]
    ) {
      setExpandedMobileSlug(visibleGenres[0].slug);
    }
  }, [visibleGenres, activeSlug, expandedMobileSlug]);

  const activeGenre =
    visibleGenres.find((g) => g.slug === activeSlug) || visibleGenres[0] || genres[0];

  const startingPriceLabel = region === "india" ? "Starts at ₹1,500" : "Starts at $75";

  return (
    <section
      id="genres"
      className="scroll-mt-16 border-t border-rk-border bg-rk-black px-5 py-16 sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Header + Guided Intent Filter */}
        <CinemaReveal className="flex flex-col justify-between gap-6 border-b border-rk-border pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="flex items-center gap-2 slate-label text-rk-yellow">
              <span className="h-1.5 w-1.5 rec-dot" aria-hidden="true" />
              02 / Studio Directory • {genres.length} Disciplines
            </p>
            <h2 className="mt-2.5 font-display text-[clamp(2.5rem,5.8vw,4.8rem)] leading-[0.89] font-bold text-rk-white">
              Explore By Craft
            </h2>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-rk-grey sm:text-base">
              What are you making? Select your goal below to preview real motion cuts
              and jump straight into the edits built for you.
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 lg:items-end">
            <span className="font-mono text-[10px] tracking-[0.14em] text-rk-grey uppercase">
              Guide My Search
            </span>
            <div
              role="tablist"
              aria-label="Filter disciplines by project type"
              className="no-scrollbar -mx-5 flex max-w-[100vw] gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0"
            >
              {INTENT_TABS.map((tab) => {
                const selected = intent === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setIntent(tab.id)}
                    className={`relative shrink-0 rounded-full px-4 py-2 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors sm:text-[11px] ${
                      selected
                        ? "font-semibold text-rk-black"
                        : "border border-rk-border-strong text-rk-white/80 hover:border-rk-yellow hover:text-rk-yellow"
                    }`}
                  >
                    {selected ? (
                      <motion.span
                        layoutId="genre-intent-pill"
                        transition={{ duration: 0.25, ease: CINEMA_EASE }}
                        className="absolute inset-0 rounded-full bg-rk-yellow"
                        aria-hidden="true"
                      />
                    ) : null}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </CinemaReveal>

        {/* ═══════════════════════════════════════════════════════════════
            DESKTOP (lg+): Split-Screen Editorial Index + Sticky Live Monitor
        ═══════════════════════════════════════════════════════════════ */}
        <div className="mt-8 hidden gap-12 lg:grid lg:grid-cols-12">
          {/* Left: Minimalist Film-Slate Index */}
          <div className="lg:col-span-7">
            <div className="divide-y divide-rk-border border-b border-rk-border">
              {visibleGenres.map((genre, idx) => {
                const isActive = genre.slug === activeGenre?.slug;
                return (
                  <Link
                    key={genre.id}
                    href={`/${region}/work?category=${genre.slug}`}
                    onMouseEnter={() => setActiveSlug(genre.slug)}
                    onFocus={() => setActiveSlug(genre.slug)}
                    className={`group relative flex items-center justify-between gap-6 py-5 pr-3 pl-5 transition-all duration-200 ${
                      isActive ? "opacity-100" : "opacity-45 hover:opacity-100"
                    }`}
                  >
                    {/* Crisp 3px Yellow Active Rail */}
                    <span
                      aria-hidden="true"
                      className={`absolute top-2 bottom-2 left-0 w-[3px] rounded-full transition-all duration-250 ${
                        isActive ? "bg-rk-yellow opacity-100" : "bg-transparent opacity-0"
                      }`}
                    />

                    <div className="flex min-w-0 items-baseline gap-5">
                      <span
                        className={`font-mono text-xs tabular-nums transition-colors ${
                          isActive ? "text-rk-yellow" : "text-rk-grey"
                        }`}
                      >
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <h3
                          className={`font-display text-4xl leading-none font-bold tracking-tight transition-colors xl:text-[2.75rem] ${
                            isActive ? "text-rk-yellow" : "text-rk-white"
                          }`}
                        >
                          {genre.displayName}
                        </h3>
                        <p className="mt-1.5 truncate text-xs text-rk-grey">
                          {genre.idealFor}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-4">
                      <span className="font-mono text-[11px] tracking-[0.12em] text-rk-white/75 uppercase">
                        {String(genre.projectCount).padStart(2, "0")}{" "}
                        {genre.projectCount === 1 ? "Cut" : "Cuts"}
                      </span>
                      <ArrowUpRight
                        className={`h-5 w-5 transition-transform duration-200 ${
                          isActive
                            ? "translate-x-0.5 -translate-y-0.5 text-rk-yellow"
                            : "text-rk-grey"
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="mt-7 flex items-center justify-between">
              <p className="font-mono text-[11px] tracking-[0.12em] text-rk-grey uppercase">
                Hover or Tab to preview live motion • Click to open genre
              </p>
              <Link
                href={`/${region}/work?category=all`}
                className="group inline-flex items-center gap-1.5 slate-label text-rk-white/85 transition-colors hover:text-rk-yellow"
              >
                Full Archive ({totalWorksCount})
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </div>

          {/* Right: Sticky Live Video Monitor */}
          {activeGenre ? (
            <div className="lg:col-span-5">
              <div className="sticky top-24 overflow-hidden rounded-sm border border-rk-border-strong bg-rk-charcoal shadow-2xl">
                {/* Monitor Top Bar */}
                <div className="flex h-10 items-center justify-between border-b border-rk-border bg-rk-black px-4">
                  <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.12em] text-rk-yellow uppercase">
                    <span className="h-1.5 w-1.5 rec-dot rec-dot-pulse" aria-hidden="true" />
                    Live Preview
                  </span>
                  <span className="font-mono text-[10px] text-rk-grey uppercase">
                    {activeGenre.dominantRatio === "9:16"
                      ? "9:16 Vertical"
                      : activeGenre.dominantRatio === "16:9"
                        ? "16:9 Widescreen"
                        : "Mixed Ratios"}{" "}
                    • {activeGenre.projectCount} Cuts
                  </span>
                </div>

                {/* Unobstructed Auto-Looping Muted MP4 Canvas */}
                <div className="relative flex h-[390px] w-full items-center justify-center overflow-hidden bg-black">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeGenre.slug}
                      initial={{ opacity: 0, scale: 0.985 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.985 }}
                      transition={{ duration: 0.22, ease: CINEMA_EASE }}
                      className="relative flex h-full w-full items-center justify-center"
                    >
                      {/* Ambient blurred backdrop */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-30"
                      >
                        <VideoPoster
                          src={activeGenre.realCoverUrl}
                          fallbackSrc={activeGenre.fallbackCoverUrl}
                          alt=""
                          className="h-full w-full scale-115 object-cover blur-2xl"
                        />
                      </div>

                      <div
                        className={
                          activeGenre.dominantRatio === "16:9"
                            ? "relative z-10 aspect-video w-full overflow-hidden bg-black"
                            : "relative z-10 aspect-[9/16] h-full w-auto max-w-full overflow-hidden bg-black"
                        }
                      >
                        {!reducedMotion && activeGenre.previewStreamUrl ? (
                          <video
                            key={activeGenre.previewStreamUrl}
                            src={activeGenre.previewStreamUrl}
                            poster={activeGenre.realCoverUrl}
                            muted
                            loop
                            playsInline
                            autoPlay
                            preload="metadata"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <VideoPoster
                            key={activeGenre.realCoverUrl}
                            src={activeGenre.realCoverUrl}
                            fallbackSrc={activeGenre.fallbackCoverUrl}
                            alt={activeGenre.displayName}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Guided Context Footer */}
                <div className="border-t border-rk-border bg-rk-black p-5">
                  <h3 className="font-display text-3xl leading-none font-bold text-rk-white">
                    {activeGenre.displayName}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-rk-grey">
                    <span className="font-mono text-[10px] tracking-[0.1em] text-rk-yellow uppercase">
                      Ideal for:{" "}
                    </span>
                    {activeGenre.idealFor}
                  </p>
                  <p className="mt-1 font-mono text-[10px] tracking-[0.1em] text-rk-white/70 uppercase">
                    {startingPriceLabel} • Custom bundles available
                  </p>

                  <div className="mt-4 flex items-center gap-2.5">
                    <Link
                      href={`/${region}/work?category=${activeGenre.slug}`}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm bg-rk-yellow py-3 font-mono text-[11px] font-bold tracking-[0.1em] text-rk-black uppercase transition-colors hover:bg-rk-white"
                    >
                      Explore {activeGenre.projectCount} Cuts
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <a
                      href={buildWhatsAppLink(
                        `Hi RK Media Works! I previewed ${activeGenre.displayName} edits on your website and want to discuss a project.`,
                      )}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Chat on WhatsApp about ${activeGenre.displayName}`}
                      className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-sm bg-[#25D366] text-[#071c0e] transition-transform hover:scale-105"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* ═══════════════════════════════════════════════════════════════
            MOBILE & TABLET (< lg): Smooth Expandable Accordion Slate
        ═══════════════════════════════════════════════════════════════ */}
        <div className="mt-6 divide-y divide-rk-border border-b border-rk-border lg:hidden">
          {visibleGenres.map((genre, idx) => {
            const isOpen = expandedMobileSlug === genre.slug;
            return (
              <div key={genre.id} className="relative">
                <span
                  aria-hidden="true"
                  className={`absolute top-2 bottom-2 left-0 w-[3px] rounded-full transition-colors ${
                    isOpen ? "bg-rk-yellow" : "bg-transparent"
                  }`}
                />
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setExpandedMobileSlug(isOpen ? "" : genre.slug)}
                  className="flex min-h-[68px] w-full items-center justify-between gap-3 py-4 pr-1 pl-3.5 text-left active:scale-[0.99]"
                >
                  <div className="flex min-w-0 items-baseline gap-3.5">
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        isOpen ? "text-rk-yellow" : "text-rk-grey"
                      }`}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <h3
                        className={`font-display text-2xl leading-none font-bold sm:text-3xl ${
                          isOpen ? "text-rk-yellow" : "text-rk-white"
                        }`}
                      >
                        {genre.displayName}
                      </h3>
                      <p className="mt-1 truncate text-[11px] text-rk-grey">
                        {genre.projectCount} {genre.projectCount === 1 ? "cut" : "cuts"} •{" "}
                        {genre.dominantRatio === "9:16"
                          ? "Vertical Reels"
                          : genre.dominantRatio === "16:9"
                            ? "Widescreen"
                            : "Mixed"}
                      </p>
                    </div>
                  </div>

                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-rk-grey transition-transform duration-300 ${
                      isOpen ? "rotate-180 text-rk-yellow" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: CINEMA_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="pb-5 pl-3.5">
                        {/* Bounded Zero-Overlay Preview Frame */}
                        <div className="relative flex h-[280px] w-full items-center justify-center overflow-hidden rounded-sm border border-rk-border bg-black sm:h-[340px]">
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 opacity-28"
                          >
                            <VideoPoster
                              src={genre.realCoverUrl}
                              fallbackSrc={genre.fallbackCoverUrl}
                              alt=""
                              className="h-full w-full scale-115 object-cover blur-2xl"
                            />
                          </div>
                          <div
                            className={
                              genre.dominantRatio === "16:9"
                                ? "relative z-10 aspect-video w-full overflow-hidden bg-black"
                                : "relative z-10 aspect-[9/16] h-full w-auto max-w-full overflow-hidden bg-black"
                            }
                          >
                            {!reducedMotion && genre.previewStreamUrl ? (
                              <video
                                key={genre.previewStreamUrl}
                                src={genre.previewStreamUrl}
                                poster={genre.realCoverUrl}
                                muted
                                loop
                                playsInline
                                autoPlay
                                preload="metadata"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <VideoPoster
                                src={genre.realCoverUrl}
                                fallbackSrc={genre.fallbackCoverUrl}
                                alt={genre.displayName}
                                className="h-full w-full object-cover"
                              />
                            )}
                          </div>
                        </div>

                        <p className="mt-3 text-xs leading-relaxed text-rk-grey">
                          <span className="font-mono text-[10px] tracking-[0.1em] text-rk-yellow uppercase">
                            Ideal for:{" "}
                          </span>
                          {genre.idealFor}
                        </p>

                        <div className="mt-3.5 flex items-center gap-2">
                          <Link
                            href={`/${region}/work?category=${genre.slug}`}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-sm bg-rk-yellow py-3 font-mono text-[11px] font-bold tracking-[0.08em] text-rk-black uppercase active:scale-[0.98]"
                          >
                            Explore {genre.projectCount} Cuts
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                          <a
                            href={buildWhatsAppLink(
                              `Hi RK Media Works! I'm interested in your ${genre.displayName} edits.`,
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex h-[42px] items-center justify-center gap-1.5 rounded-sm bg-[#25D366] px-4 font-mono text-[10px] font-bold text-[#071c0e] uppercase active:scale-[0.98]"
                          >
                            <MessageCircle className="h-4 w-4" aria-hidden="true" />
                            Book
                          </a>
                        </div>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}

          <div className="pt-6 text-center">
            <Link
              href={`/${region}/work?category=all`}
              className="inline-flex items-center gap-1.5 slate-label text-rk-yellow"
            >
              Browse Complete Archive ({totalWorksCount}) →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
