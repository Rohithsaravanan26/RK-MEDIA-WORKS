"use client";

import { MessageCircle, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { buildWhatsAppLink, formatCurrency } from "@/lib/constants";
import type { RegionCode } from "@/lib/types";

interface PricingCalculatorProps {
  region: RegionCode;
}

const PRESET_COUNTS = [
  { qty: 1, tag: "Single" },
  { qty: 3, tag: "-8%" },
  { qty: 5, tag: "Combo ★" },
  { qty: 10, tag: "Scale" },
  { qty: 12, tag: "Max" },
];

/**
 * Mobile-optimized combo & volume discount calculator anchored to RK Media Works' rates:
 * - India: ₹1,500 Basic | ₹2,200 Fast & Retention
 * - US / Global: $75 Basic | $90 Fast & Retention
 */
export function PricingCalculator({ region }: PricingCalculatorProps) {
  const isIndia = region === "india";
  const currency = isIndia ? "INR" : "USD";

  const [tier, setTier] = useState<"basic" | "retention">("retention");
  const [quantity, setQuantity] = useState<number>(5);

  const calc = useMemo(() => {
    const unitBase = isIndia
      ? tier === "basic"
        ? 1500
        : 2200
      : tier === "basic"
        ? 75
        : 90;

    let discountPct = 0;
    let tierLabel = "Standard Single Rate";
    if (quantity >= 12) {
      discountPct = isIndia ? 0.22 : 0.24;
      tierLabel = "Monthly Partner Volume Rate";
    } else if (quantity >= 10) {
      discountPct = isIndia ? 0.18 : 0.2;
      tierLabel = "Creator 10-Pack Rate";
    } else if (quantity >= 5) {
      discountPct = isIndia ? 0.13 : 0.16;
      tierLabel = "Viral 5-Pack Combo Rate";
    } else if (quantity >= 3) {
      discountPct = 0.08;
      tierLabel = "Mini Bundle Rate";
    }

    const regularTotal = unitBase * quantity;
    const discountedUnit = Math.round(unitBase * (1 - discountPct));
    const finalTotal = discountedUnit * quantity;
    const savings = regularTotal - finalTotal;

    return {
      discountedUnit,
      regularTotal,
      finalTotal,
      savings,
      discountPct: Math.round(discountPct * 100),
      tierLabel,
    };
  }, [isIndia, tier, quantity]);

  const tierName = tier === "basic" ? "Basic Edit" : "Fast & Retention Edit";
  const waMsg = `Hi RK Media Works! I used your quote calculator:\n• Region: ${isIndia ? "India (INR)" : "Global (USD)"}\n• Style: ${tierName}\n• Quantity: ${quantity} edit(s)\n• Est. Total: ${formatCurrency(calc.finalTotal, currency)}${calc.savings > 0 ? ` (Saving ${formatCurrency(calc.savings, currency)})` : ""}\nLet's get started!`;

  return (
    <div className="mt-10 rounded-sm border border-rk-yellow/45 bg-gradient-to-br from-rk-black via-rk-charcoal to-rk-black p-5 sm:mt-12 sm:p-8 lg:p-10">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
        {/* Controls */}
        <div className="space-y-5 lg:col-span-7">
          <div>
            <p className="flex items-center gap-2 slate-label text-rk-yellow">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Instant Bundle Calculator
            </p>
            <h3 className="mt-1.5 font-display text-3xl leading-none font-bold text-rk-white sm:text-4xl">
              Build Your Custom Pack
            </h3>
          </div>

          {/* Style Switcher */}
          <div>
            <span className="slate-label text-rk-grey">1. Edit Style</span>
            <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setTier("basic")}
                className={`rounded-sm border px-4 py-3.5 text-left transition-colors active:scale-[0.985] ${
                  tier === "basic"
                    ? "border-rk-yellow bg-rk-yellow/10"
                    : "border-rk-border bg-rk-black/60 hover:border-rk-border-strong"
                }`}
              >
                <p className="font-display text-xl leading-none font-bold text-rk-white">
                  Basic Edit
                </p>
                <p className="mt-1 font-mono text-xs text-rk-yellow">
                  {formatCurrency(isIndia ? 1500 : 75, currency)} / edit
                </p>
              </button>
              <button
                type="button"
                onClick={() => setTier("retention")}
                className={`rounded-sm border px-4 py-3.5 text-left transition-colors active:scale-[0.985] ${
                  tier === "retention"
                    ? "border-rk-yellow bg-rk-yellow/10"
                    : "border-rk-border bg-rk-black/60 hover:border-rk-border-strong"
                }`}
              >
                <p className="font-display text-xl leading-none font-bold text-rk-white">
                  Fast &amp; Retention
                </p>
                <p className="mt-1 font-mono text-xs text-rk-yellow">
                  {formatCurrency(isIndia ? 2200 : 90, currency)} / edit
                </p>
              </button>
            </div>
          </div>

          {/* Quick-Tap Preset Chips + Slider */}
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="rk-qty-slider"
                className="slate-label text-rk-grey"
              >
                2. Number of Edits
              </label>
              <span className="font-display text-2xl leading-none font-bold tabular-nums text-rk-yellow">
                {quantity} {quantity === 1 ? "Edit" : "Edits"}
              </span>
            </div>

            <div className="mt-2.5 grid grid-cols-5 gap-1.5 sm:gap-2">
              {PRESET_COUNTS.map((preset) => {
                const selected = quantity === preset.qty;
                return (
                  <button
                    key={preset.qty}
                    type="button"
                    onClick={() => setQuantity(preset.qty)}
                    className={`rounded-sm border py-2 text-center transition-colors active:scale-95 ${
                      selected
                        ? "border-rk-yellow bg-rk-yellow text-rk-black"
                        : "border-rk-border bg-rk-black/70 text-rk-white hover:border-rk-yellow"
                    }`}
                  >
                    <span className="block font-display text-lg leading-none font-bold">
                      {preset.qty}
                    </span>
                    <span
                      className={`mt-0.5 block font-mono text-[8px] uppercase sm:text-[9px] ${
                        selected ? "text-rk-black/85 font-semibold" : "text-rk-grey"
                      }`}
                    >
                      {preset.tag}
                    </span>
                  </button>
                );
              })}
            </div>

            <input
              id="rk-qty-slider"
              type="range"
              min={1}
              max={20}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="mt-3.5 h-2 w-full cursor-pointer appearance-none rounded-full bg-rk-border-strong accent-[#FFD000]"
            />
          </div>
        </div>

        {/* Live Quote Summary */}
        <div className="rounded-sm border border-rk-border-strong bg-rk-black p-5 sm:p-7 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <span className="slate-label text-rk-grey">{calc.tierLabel}</span>
            {calc.discountPct > 0 ? (
              <span className="bg-rk-red px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white uppercase">
                -{calc.discountPct}% OFF
              </span>
            ) : null}
          </div>

          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="font-display text-5xl leading-none font-bold tabular-nums text-rk-yellow sm:text-6xl">
              {formatCurrency(calc.finalTotal, currency)}
            </span>
            {calc.savings > 0 ? (
              <span className="font-mono text-sm tabular-nums text-rk-grey line-through">
                {formatCurrency(calc.regularTotal, currency)}
              </span>
            ) : null}
          </div>

          <p className="mt-2 font-mono text-xs text-rk-white/85">
            Effective rate:{" "}
            <strong className="text-rk-yellow">
              {formatCurrency(calc.discountedUnit, currency)} / edit
            </strong>
          </p>

          {calc.savings > 0 ? (
            <p className="mt-1 text-xs font-medium text-[#4ade80]">
              You save {formatCurrency(calc.savings, currency)} with this bundle.
            </p>
          ) : (
            <p className="mt-1 text-xs text-rk-grey">
              Tap 3+ edits above to unlock automatic combo savings.
            </p>
          )}

          <a
            href={buildWhatsAppLink(waMsg)}
            target="_blank"
            rel="noreferrer"
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-sm bg-[#25D366] py-3.5 font-mono text-xs font-bold tracking-[0.1em] text-[#071c0e] uppercase transition-transform active:scale-[0.98]"
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            Lock Quote on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
