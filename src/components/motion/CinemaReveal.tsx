"use client";

import { motion, useScroll, useSpring } from "motion/react";
import type { ReactNode } from "react";

export const CINEMA_EASE = [0.22, 1, 0.36, 1] as const;

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 right-0 left-0 z-50 h-[2px] origin-left bg-rk-yellow/90 pointer-events-none"
    />
  );
}

interface CinemaRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

/**
 * Restrained scroll-triggered reveal using compositor-only transform + opacity.
 * Content starts readable quickly and respects prefers-reduced-motion via MotionConfig.
 */
export function CinemaReveal({
  children,
  className = "",
  delay = 0,
  y = 22,
}: CinemaRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.58, delay, ease: CINEMA_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface SlateLineRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/** Masked editorial headline reveal inspired by cinema title slates. */
export function SlateLineReveal({
  children,
  className = "",
  delay = 0,
}: SlateLineRevealProps) {
  return (
    <span className={`block overflow-hidden ${className}`}>
      <motion.span
        className="block"
        initial={{ y: "105%", opacity: 0.4 }}
        animate={{ y: "0%", opacity: 1 }}
        transition={{ duration: 0.65, delay, ease: CINEMA_EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}
