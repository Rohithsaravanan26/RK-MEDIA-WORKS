"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Check, MessageCircle, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { useMemo, useState } from "react";
import { buildWhatsAppLink, formatCurrency } from "@/lib/constants";
import type { PricingPackage, RegionCode } from "@/lib/types";
import { CINEMA_EASE, CinemaReveal } from "@/components/motion/CinemaReveal";
import { PricingCalculator } from "./PricingCalculator";

interface PricingSectionProps {
  region: RegionCode;
  pricing: PricingPackage[];
}

type MobilePricingTab = "combos" | "single";

function isComboPackage(pkg: PricingPackage): boolean {
  return (
    pkg.id.includes("combo") ||
    pkg.id.includes("bundle") ||
    pkg.id.includes("monthly")
  );
}

export function PricingSection({ region, pricing }: PricingSectionProps) {
  const isIndia = region === "india";
  const [mobileTab, setMobileTab] = useState<MobilePricingTab>("combos");

  const comboPackages = useMemo(() => pricing.filter(isComboPackage), [pricing]);
  const singlePackages = useMemo(
    () => pricing.filter((p) => !isComboPackage(p)),
    [pricing],
  );

  const mobileVisible = mobileTab === "combos" ? comboPackages : singlePackages;

  const compareCols = isIndia
    ? [
        {
          id: "basic",
          label: "Basic",
          rate: "₹1,500",
          sub: "/ edit",
          fit: "Try 1 edit",
          targetTab: "single" as MobilePricingTab,
          highlight: false,
        },
        {
          id: "combo",
          label: "5-Pack ★",
          rate: "₹1,300",
          sub: "/ edit",
          fit: "Best value",
          targetTab: "combos" as MobilePricingTab,
          highlight: true,
        },
        {
          id: "monthly",
          label: "Monthly",
          rate: "₹1,250",
          sub: "/ edit",
          fit: "12 reels",
          targetTab: "combos" as MobilePricingTab,
          highlight: false,
        },
      ]
    : [
        {
          id: "basic",
          label: "Basic",
          rate: "$75",
          sub: "/ edit",
          fit: "Try 1 edit",
          targetTab: "single" as MobilePricingTab,
          highlight: false,
        },
        {
          id: "combo",
          label: "5-Pack ★",
          rate: "$75",
          sub: "Retention",
          fit: "Save $75",
          targetTab: "combos" as MobilePricingTab,
          highlight: true,
        },
        {
          id: "monthly",
          label: "10-Pack",
          rate: "$69",
          sub: "/ edit",
          fit: "Save $210",
          targetTab: "combos" as MobilePricingTab,
          highlight: false,
        },
      ];

  const renderCard = (pkg: PricingPackage) => (
    <div
      key={pkg.id}
      className={`relative flex h-full flex-col justify-between overflow-hidden rounded-sm border p-5 transition-colors sm:p-6 ${
        pkg.isPopular
          ? "border-rk-yellow bg-rk-black shadow-[0_0_36px_rgba(255,208,0,0.09)]"
          : "border-rk-border bg-rk-black/75 hover:border-rk-border-strong"
      }`}
    >
      {/* Top Signature Yellow Accent Bar on Featured Offer */}
      {pkg.isPopular ? (
        <span
          aria-hidden="true"
          className="absolute top-0 right-0 left-0 h-[3px] bg-rk-yellow"
        />
      ) : null}

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.1em] uppercase ${
              pkg.isPopular
                ? "bg-rk-yellow text-rk-black"
                : "border border-rk-border-strong text-rk-yellow"
            }`}
          >
            {pkg.badgeLabel || "Package"}
          </span>
          {pkg.savingsLabel ? (
            <span className="bg-rk-red px-2 py-0.5 font-mono text-[10px] font-bold tracking-[0.06em] text-white uppercase">
              {pkg.savingsLabel}
            </span>
          ) : null}
        </div>

        <h3 className="mt-3.5 font-display text-3xl leading-none font-bold text-rk-white">
          {pkg.name}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-rk-grey">
          {pkg.subtitle}
        </p>

        {/* Visual Price Focal Point */}
        <div className="mt-4 border-y border-rk-border py-3.5">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="font-display text-[2.75rem] leading-none font-bold tabular-nums text-rk-white sm:text-5xl">
              {formatCurrency(pkg.priceAmount, pkg.currency)}
            </span>
            <span className="font-mono text-[11px] text-rk-grey uppercase">
              {pkg.billingLabel}
            </span>
          </div>
          {pkg.perEditLabel ? (
            <span className="mt-2 inline-block rounded-full bg-rk-yellow/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-rk-yellow">
              {pkg.perEditLabel}
            </span>
          ) : null}
        </div>

        <ul className="mt-4 space-y-2.5">
          {pkg.deliverables.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 text-[13px] leading-snug text-rk-white/85 sm:text-sm"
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

      <div className="mt-6 space-y-2.5 border-t border-rk-border/70 pt-4">
        <p className="flex items-center justify-between font-mono text-[10px] text-rk-grey uppercase">
          <span>{pkg.revisions}</span>
          <span>{pkg.turnaround}</span>
        </p>
        <a
          href={buildWhatsAppLink(
            `Hi RK Media Works! I'm interested in the "${pkg.name}" package (${formatCurrency(pkg.priceAmount, pkg.currency)} ${pkg.billingLabel}).`,
          )}
          target="_blank"
          rel="noreferrer"
          className={`flex w-full items-center justify-center gap-2 rounded-sm py-3 font-mono text-[11px] font-bold tracking-[0.1em] uppercase transition-transform active:scale-[0.98] ${
            pkg.isPopular
              ? "bg-rk-yellow text-rk-black hover:bg-rk-white"
              : "border border-rk-yellow/75 text-rk-yellow hover:bg-rk-yellow hover:text-rk-black"
          }`}
        >
          <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          Book on WhatsApp
        </a>
      </div>
    </div>
  );

  return (
    <section
      id="pricing"
      className="scroll-mt-16 border-t border-rk-border bg-rk-charcoal px-4 py-14 sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Header + Full-Width Mobile Region Toggle */}
        <CinemaReveal className="flex flex-col justify-between gap-5 pb-7 md:flex-row md:items-end md:pb-10">
          <div>
            <p className="flex items-center gap-2 slate-label text-rk-yellow">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              03 / Transparent Pricing • {isIndia ? "India (INR)" : "US & Global (USD)"}
            </p>
            <h2 className="mt-2 font-display text-[clamp(2.25rem,5.5vw,4.6rem)] leading-[0.9] font-bold text-rk-white">
              {isIndia
                ? "Starts At ₹1,500. Save More In Combos."
                : "$75 Basic • $90 Fast & Retention."}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-rk-grey sm:text-sm">
              {isIndia
                ? "Lock ₹1,250–₹1,300/edit with Creator Combos & Monthly Packs."
                : "Get Fast & Retention quality at Basic Edit prices with bundle packs."}
            </p>
          </div>

          {/* Full-width balanced toggle on mobile */}
          <div className="grid w-full grid-cols-2 rounded-sm border border-rk-border-strong bg-rk-black p-1 md:inline-flex md:w-auto">
            <Link
              href="/india#pricing"
              className={`rounded-[2px] px-3 py-2.5 text-center font-mono text-[10px] uppercase tracking-[0.1em] transition-colors sm:px-4 sm:text-[11px] ${
                isIndia
                  ? "bg-rk-yellow font-bold text-rk-black"
                  : "text-rk-grey hover:text-rk-white"
              }`}
            >
              India • ₹ INR
            </Link>
            <Link
              href="/global#pricing"
              className={`rounded-[2px] px-3 py-2.5 text-center font-mono text-[10px] uppercase tracking-[0.1em] transition-colors sm:px-4 sm:text-[11px] ${
                !isIndia
                  ? "bg-rk-yellow font-bold text-rk-black"
                  : "text-rk-grey hover:text-rk-white"
              }`}
            >
              Global • $ USD
            </Link>
          </div>
        </CinemaReveal>

        {/* Compact 3-Column Quick-Compare Strip (Mobile-First Conversion Anchor) */}
        <div className="mb-6 grid grid-cols-3 divide-x divide-rk-border overflow-hidden rounded-sm border border-rk-border-strong bg-rk-black lg:hidden">
          {compareCols.map((col) => (
            <button
              key={col.id}
              type="button"
              onClick={() => setMobileTab(col.targetTab)}
              className={`px-2 py-3 text-center transition-colors ${
                col.highlight ? "bg-rk-yellow/10" : "hover:bg-rk-charcoal/50"
              }`}
            >
              <p
                className={`font-mono text-[9px] font-bold tracking-[0.08em] uppercase ${
                  col.highlight ? "text-rk-yellow" : "text-rk-grey"
                }`}
              >
                {col.label}
              </p>
              <p className="mt-1 font-display text-2xl leading-none font-bold tabular-nums text-rk-white">
                {col.rate}
              </p>
              <p className="mt-0.5 font-mono text-[9px] text-rk-white/70">
                {col.sub}
              </p>
              <p
                className={`mt-1 text-[10px] font-medium ${
                  col.highlight ? "text-rk-yellow" : "text-rk-grey"
                }`}
              >
                {col.fit}
              </p>
            </button>
          ))}
        </div>

        {/* Mobile Segmented Switcher: Save With Combos ★ vs Single Edits */}
        <div
          role="tablist"
          aria-label="Filter pricing packages"
          className="mb-5 grid grid-cols-2 rounded-sm border border-rk-border bg-rk-black p-1 lg:hidden"
        >
          {[
            { id: "combos" as const, label: `Save With Combos (${comboPackages.length})` },
            { id: "single" as const, label: `Single Edits (${singlePackages.length})` },
          ].map((tab) => {
            const active = mobileTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMobileTab(tab.id)}
                className={`relative rounded-[2px] py-2.5 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors ${
                  active ? "font-bold text-rk-black" : "text-rk-white/75"
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId="mobile-pricing-tab"
                    transition={{ duration: 0.24, ease: CINEMA_EASE }}
                    className="absolute inset-0 rounded-[2px] bg-rk-yellow"
                    aria-hidden="true"
                  />
                ) : null}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Mobile Cards (Focused 2–3 cards — zero endless 5-card scroll wall!) */}
        <div className="grid gap-4 lg:hidden">
          {mobileVisible.map(renderCard)}
        </div>

        {/* Desktop 3-Column Full Grid */}
        <div className="hidden gap-5 lg:grid lg:grid-cols-3">
          {pricing.map((pkg, idx) => (
            <CinemaReveal key={pkg.id} delay={idx * 0.04}>
              {renderCard(pkg)}
            </CinemaReveal>
          ))}
        </div>

        {/* Honest Trust & Friction-Removal Micro-Strip */}
        <div className="mt-7 grid grid-cols-1 gap-3 border-y border-rk-border py-4 text-xs text-rk-white/80 sm:grid-cols-3 sm:text-center">
          <p className="flex items-center gap-2 sm:justify-center">
            <MessageCircle className="h-4 w-4 shrink-0 text-rk-yellow" aria-hidden="true" />
            Direct WhatsApp updates on every edit
          </p>
          <p className="flex items-center gap-2 sm:justify-center">
            <ShieldCheck className="h-4 w-4 shrink-0 text-rk-yellow" aria-hidden="true" />
            Clear revision rounds included
          </p>
          <p className="flex items-center gap-2 sm:justify-center">
            <Zap className="h-4 w-4 shrink-0 text-rk-yellow" aria-hidden="true" />
            Fast Drive-to-delivery workflow
          </p>
        </div>

        {/* Interactive Bundle Calculator */}
        <PricingCalculator region={region} />
      </div>
    </section>
  );
}
