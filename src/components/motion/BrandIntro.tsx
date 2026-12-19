"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { CINEMA_EASE } from "./CinemaReveal";

const STORAGE_KEY = "rk_intro_seen_v1";

/**
 * Short, refined opening slate using the authentic RK Media Works logo + REC motif.
 * - Never blocks initial SSR content visibility or returning visitors in the same session.
 * - Automatically skipped under prefers-reduced-motion.
 */
export function BrandIntro() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;
    try {
      if (sessionStorage.getItem(STORAGE_KEY) === "1") return;
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      return;
    }

    setVisible(true);
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 950);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          key="rk-intro"
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.42, ease: CINEMA_EASE } }}
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-rk-black pointer-events-none"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, ease: CINEMA_EASE }}
            className="flex flex-col items-center gap-5"
          >
            <div className="relative h-20 w-20 overflow-hidden rounded-sm ring-1 ring-rk-yellow/50 shadow-[0_0_40px_rgba(255,208,0,0.18)]">
              <Image
                src="/brand/rk-logo.jpg"
                alt=""
                fill
                sizes="80px"
                priority
                className="object-cover"
              />
            </div>
            <div className="flex items-center gap-2.5 slate-label text-rk-white/85">
              <span className="h-2 w-2 rec-dot rec-dot-pulse" />
              <span>REC</span>
              <span className="text-rk-grey">•</span>
              <span className="text-rk-yellow">RK MEDIA WORKS</span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
