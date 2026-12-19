"use client";

import { Film, Instagram, MessageCircle, Tag } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { INSTAGRAM_URL, WHATSAPP_BASE_URL } from "@/lib/constants";
import type { RegionCode } from "@/lib/types";

interface MobileBottomBarProps {
  region: RegionCode;
  instagramUrl?: string;
  /** Hide when a modal dialog is open so controls never conflict */
  hidden?: boolean;
}

/**
 * Dedicated mobile-only sticky bottom dock (`md:hidden`) with live
 * IntersectionObserver scroll-spy highlighting (`Works` / `Pricing`).
 */
export function MobileBottomBar({
  region,
  instagramUrl,
  hidden = false,
}: MobileBottomBarProps) {
  const [activeSection, setActiveSection] = useState<"works" | "pricing" | null>(
    null,
  );

  useEffect(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      return;
    }
    const worksEl =
      document.getElementById("genres") ||
      document.getElementById("all-works") ||
      document.getElementById("theater");
    const pricingEl = document.getElementById("pricing");
    const targets = [worksEl, pricingEl].filter(Boolean) as Element[];
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (entry.target.id === "pricing") setActiveSection("pricing");
            else setActiveSection("works");
          }
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.05 },
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  if (hidden) return null;

  return (
    <nav
      aria-label="Quick actions"
      className="fixed right-0 bottom-0 left-0 z-30 border-t border-rk-border-strong bg-rk-black/95 backdrop-blur-lg md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="grid h-[58px] grid-cols-4 items-center px-1">
        <Link
          href={`/${region}#genres`}
          className={`relative flex flex-col items-center justify-center gap-1 py-1 transition-colors active:scale-95 ${
            activeSection === "works" ? "text-rk-yellow" : "text-rk-white/75"
          }`}
        >
          <Film className="h-[18px] w-[18px]" aria-hidden="true" />
          <span className="font-mono text-[9px] tracking-[0.1em] uppercase">
            Works
          </span>
          {activeSection === "works" ? (
            <span className="absolute top-0 h-[2px] w-7 rounded-full bg-rk-yellow" />
          ) : null}
        </Link>

        <Link
          href={`/${region}#pricing`}
          className={`relative flex flex-col items-center justify-center gap-1 py-1 transition-colors active:scale-95 ${
            activeSection === "pricing" ? "text-rk-yellow" : "text-rk-white/75"
          }`}
        >
          <Tag className="h-[18px] w-[18px]" aria-hidden="true" />
          <span className="font-mono text-[9px] tracking-[0.1em] uppercase">
            Pricing
          </span>
          {activeSection === "pricing" ? (
            <span className="absolute top-0 h-[2px] w-7 rounded-full bg-rk-yellow" />
          ) : null}
        </Link>

        <a
          href={instagramUrl || INSTAGRAM_URL}
          target="_blank"
          rel="noreferrer"
          className="flex flex-col items-center justify-center gap-1 py-1 text-rk-white/75 transition-colors active:scale-95 active:text-rk-yellow"
        >
          <Instagram className="h-[18px] w-[18px]" aria-hidden="true" />
          <span className="font-mono text-[9px] tracking-[0.1em] uppercase">
            IG
          </span>
        </a>

        <a
          href={WHATSAPP_BASE_URL}
          target="_blank"
          rel="noreferrer"
          className="mx-1.5 flex h-[40px] items-center justify-center gap-1.5 rounded-sm bg-[#25D366] px-2 font-mono text-[10px] font-bold tracking-[0.06em] text-[#071c0e] uppercase active:scale-[0.97]"
        >
          <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Chat</span>
        </a>
      </div>
    </nav>
  );
}
