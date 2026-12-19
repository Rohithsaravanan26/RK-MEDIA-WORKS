"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { RegionCode } from "@/lib/types";
import { CINEMA_EASE } from "@/components/motion/CinemaReveal";

interface SiteHeaderProps {
  region: RegionCode;
  onStartProject?: () => void;
}

export function SiteHeader({ region, onStartProject }: SiteHeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const otherRegion: RegionCode = region === "india" ? "global" : "india";
  const switchedPath = pathname?.startsWith(`/${region}`)
    ? pathname.replace(`/${region}`, `/${otherRegion}`)
    : `/${otherRegion}`;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const navItems = [
    { label: "Work", href: `/${region}/work` },
    { label: "Approach", href: `/${region}#approach` },
    { label: "Services", href: `/${region}#services` },
    { label: "Pricing", href: `/${region}#pricing` },
  ];

  return (
    <>
      <header
        className={`fixed top-0 right-0 left-0 z-40 transition-colors duration-300 ${
          scrolled
            ? "border-b border-rk-border bg-rk-black/88 backdrop-blur-md"
            : "bg-gradient-to-b from-rk-black/80 via-rk-black/35 to-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:h-[72px] sm:px-8 lg:px-12">
          {/* Authentic Brand Mark */}
          <Link
            href={`/${region}`}
            className="group flex items-center gap-3 focus-visible:outline-offset-4"
            aria-label="RK Media Works Home"
          >
            <span className="relative block h-10 w-10 shrink-0 overflow-hidden rounded-[2px] ring-1 ring-rk-border-strong transition-transform duration-300 group-hover:scale-105">
              <Image
                src="/brand/rk-logo.jpg"
                alt="RK Media Works"
                fill
                sizes="40px"
                priority
                className="object-cover"
              />
            </span>
            <div className="hidden flex-col sm:flex">
              <span className="font-display text-lg font-bold leading-none tracking-tight text-rk-white">
                RK Media Works
              </span>
              <span className="mt-1 flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-rk-grey uppercase">
                <span className="h-1.5 w-1.5 rec-dot rec-dot-pulse" aria-hidden="true" />
                {region === "india" ? "IN / INR" : "GLOBAL / USD"}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
            {navItems.map((item) => {
              const isActive =
                item.href === `/${region}/work` && pathname?.includes("/work");
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`relative slate-label transition-colors duration-200 hover:text-rk-yellow ${
                    isActive ? "text-rk-yellow" : "text-rk-white/85"
                  }`}
                >
                  {item.label}
                  {isActive ? (
                    <span className="absolute right-0 -bottom-2 left-0 h-[2px] bg-rk-yellow" />
                  ) : null}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <Link
              href={switchedPath}
              className="hidden items-center gap-1.5 rounded-full border border-rk-border px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-rk-white/80 uppercase transition-colors hover:border-rk-yellow hover:text-rk-yellow sm:inline-flex"
              aria-label={`Switch region to ${otherRegion === "india" ? "India (INR)" : "Global (USD)"}`}
            >
              <span className={region === "india" ? "text-rk-yellow" : "text-rk-grey"}>
                IN
              </span>
              <span className="text-rk-border-strong">/</span>
              <span className={region === "global" ? "text-rk-yellow" : "text-rk-grey"}>
                USD
              </span>
            </Link>

            {onStartProject ? (
              <button
                type="button"
                onClick={onStartProject}
                className="hidden items-center gap-2 bg-rk-yellow px-4 py-2.5 font-mono text-[11px] font-semibold tracking-[0.12em] text-rk-black uppercase transition-transform duration-200 hover:-translate-y-0.5 sm:inline-flex"
              >
                Start a Project
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <Link
                href={`/${region}#contact`}
                className="hidden items-center gap-2 bg-rk-yellow px-4 py-2.5 font-mono text-[11px] font-semibold tracking-[0.12em] text-rk-black uppercase transition-transform duration-200 hover:-translate-y-0.5 sm:inline-flex"
              >
                Start a Project
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="mobile-cinema-nav"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex h-10 w-10 items-center justify-center border border-rk-border text-rk-white transition-colors hover:border-rk-yellow hover:text-rk-yellow md:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Mobile Editorial Drawer */}
      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            id="mobile-cinema-nav"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: CINEMA_EASE }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-rk-black px-6 pt-6 pb-10 md:hidden"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="relative block h-10 w-10 overflow-hidden rounded-[2px] ring-1 ring-rk-yellow/50">
                  <Image
                    src="/brand/rk-logo.jpg"
                    alt="RK Media Works"
                    fill
                    sizes="40px"
                    className="object-cover"
                  />
                </span>
                <span className="font-display text-xl font-bold text-rk-white">
                  RK Media Works
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-10 w-10 items-center justify-center border border-rk-border text-rk-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Mobile" className="my-auto flex flex-col gap-5">
              {navItems.map((item, idx) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * idx, duration: 0.35, ease: CINEMA_EASE }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="group flex items-baseline gap-4 font-display text-5xl font-bold text-rk-white transition-colors hover:text-rk-yellow"
                  >
                    <span className="font-mono text-xs text-rk-grey group-hover:text-rk-yellow">
                      0{idx + 1}
                    </span>
                    {item.label}
                  </Link>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.22, duration: 0.35, ease: CINEMA_EASE }}
              >
                <Link
                  href="/admin"
                  onClick={() => setMenuOpen(false)}
                  className="slate-label mt-4 inline-block text-rk-grey hover:text-rk-yellow"
                >
                  Studio Admin →
                </Link>
              </motion.div>
            </nav>

            <div className="flex flex-col gap-4 border-t border-rk-border pt-6">
              <div className="flex items-center justify-between">
                <span className="slate-label text-rk-grey">Region & Currency</span>
                <Link
                  href={switchedPath}
                  onClick={() => setMenuOpen(false)}
                  className="border border-rk-border px-3 py-1.5 font-mono text-xs text-rk-yellow uppercase"
                >
                  Switch to {otherRegion === "india" ? "India (INR)" : "Global (USD)"}
                </Link>
              </div>
              {onStartProject ? (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onStartProject();
                  }}
                  className="flex w-full items-center justify-center gap-2 bg-rk-yellow py-4 font-mono text-xs font-semibold tracking-[0.14em] text-rk-black uppercase"
                >
                  Start a Project
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              ) : (
                <Link
                  href={`/${region}#contact`}
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-2 bg-rk-yellow py-4 font-mono text-xs font-semibold tracking-[0.14em] text-rk-black uppercase"
                >
                  Start a Project
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
