"use client";

import { Film, Instagram, MessageCircle, Tag } from "lucide-react";
import Link from "next/link";
import { INSTAGRAM_URL, WHATSAPP_BASE_URL } from "@/lib/constants";
import type { RegionCode } from "@/lib/types";

interface MobileBottomBarProps {
  region: RegionCode;
  instagramUrl?: string;
  /** Hide when a modal dialog is open so controls never conflict */
  hidden?: boolean;
}

/**
 * Dedicated mobile-only sticky bottom dock (`md:hidden`).
 * Replaces floating corner circles that overlapped card titles and video controls.
 */
export function MobileBottomBar({
  region,
  instagramUrl,
  hidden = false,
}: MobileBottomBarProps) {
  if (hidden) return null;

  return (
    <nav
      aria-label="Quick actions"
      className="fixed right-0 bottom-0 left-0 z-30 border-t border-rk-border-strong bg-rk-black/95 backdrop-blur-lg md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="grid h-[58px] grid-cols-4 items-center px-1">
        <Link
          href={`/${region}#all-works`}
          className="flex flex-col items-center justify-center gap-1 py-1 text-rk-white/80 transition-colors active:text-rk-yellow"
        >
          <Film className="h-[18px] w-[18px]" aria-hidden="true" />
          <span className="font-mono text-[9px] tracking-[0.1em] uppercase">
            Works
          </span>
        </Link>

        <Link
          href={`/${region}#pricing`}
          className="flex flex-col items-center justify-center gap-1 py-1 text-rk-white/80 transition-colors active:text-rk-yellow"
        >
          <Tag className="h-[18px] w-[18px]" aria-hidden="true" />
          <span className="font-mono text-[9px] tracking-[0.1em] uppercase">
            Pricing
          </span>
        </Link>

        <a
          href={instagramUrl || INSTAGRAM_URL}
          target="_blank"
          rel="noreferrer"
          className="flex flex-col items-center justify-center gap-1 py-1 text-rk-white/80 transition-colors active:text-rk-yellow"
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
          className="mx-1.5 flex h-[40px] items-center justify-center gap-1.5 rounded-sm bg-[#25D366] px-2 font-mono text-[10px] font-bold tracking-[0.06em] text-[#071c0e] uppercase active:scale-[0.98]"
        >
          <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Chat</span>
        </a>
      </div>
    </nav>
  );
}
