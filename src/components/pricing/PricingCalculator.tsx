"use client";

import { MessageCircle, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { buildWhatsAppLink, formatCurrency } from "@/lib/constants";
import type { RegionCode } from "@/lib/types";

interface PricingCalculatorProps {
  region: RegionCode;
}

/**
 * Interactive combo & volume discount calculator anchored to RK Media Works' exact rates:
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
      unitBase,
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
    <div className="mt-12 border border-rk-yellow/45 bg-gradient-to-br from-rk-charcoal via-rk-charcoal to-rk-black p-6 sm:p-8 lg:p-10">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
        {/* Controls */}
        <div className="space-y-6 lg:col-span-7">
          <div>
            <p className="flex items-center gap-2 slate-label text-rk-yellow">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Interactive Bundle Calculator
            </p>
            <h3 className="mt-2 font-display text-3xl font-bold text-rk-white sm:text-4xl">
              Build Your Custom Edit Pack
            </h3>
            <p className="mt-1.5 text-sm text-rk-grey">
              More edits unlock automatic combo savings — calculated live.
            </p>
          </div>

          {/* Style Switcher */}
          <div>
            <span className="slate-label text-rk-grey">1. Choose Edit Style</span>
            <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setTier("basic")}
                className={`border p-4 text-left transition-colors ${
                  tier === "basic"
                    ? "border-rk-yellow bg-rk-yellow/10"
                    : "border-rk-border bg-rk-black/50 hover:border-rk-border-strong"
                }`}
              >
                <p className="font-display text-xl font-bold text-rk-white">
                  Basic Edit
                </p>
                <p className="mt-1 font-mono text-xs text-rk-yellow">
                  {formatCurrency(isIndia ? 1500 : 75, currency)} / edit
                </p>
              </button>
              <button
                type="button"
                onClick={() => setTier("retention")}
                className={`border p-4 text-left transition-colors ${
                  tier === "retention"
                    ? "border-rk-yellow bg-rk-yellow/10"
                    : "border-rk-border bg-rk-black/50 hover:border-rk-border-strong"
                }`}
              >
                <p className="font-display text-xl font-bold text-rk-white">
                  Fast &amp; Retention
                </p>
                <p className="mt-1 font-mono text-xs text-rk-yellow">
                  {formatCurrency(isIndia ? 2200 : 90, currency)} / edit
                </p>
              </button>
            </div>
          </div>

          {/* Quantity Slider */}
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="rk-qty-slider"
                className="slate-label text-rk-grey"
              >
                2. Number of Edits
              </label>
              <span className="font-display text-2xl font-bold text-rk-yellow">
                {quantity} {quantity === 1 ? "Edit" : "Edits"}
              </span>
            </div>
            <input
              id="rk-qty-slider"
              type="range"
              min={1}
              max={20}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-rk-border-strong accent-[#FFD000]"
            />
            <div className="mt-2 flex justify-between font-mono text-[10px] text-rk-grey uppercase">
              <span>1 edit</span>
              <span>3 (+8%)</span>
              <span>5 (Combo)</span>
              <span>10 (Scale)</span>
              <span>12+ (Max Save)</span>
            </div>
          </div>
        </div>

        {/* Live Quote Summary */}
        <div className="border border-rk-border-strong bg-rk-black p-6 sm:p-7 lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="slate-label text-rk-grey">{calc.tierLabel}</span>
            {calc.discountPct > 0 ? (
              <span className="bg-rk-red px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-white uppercase">
                -{calc.discountPct}% OFF
              </span>
            ) : null}
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="font-display text-5xl font-bold text-rk-yellow sm:text-6xl">
              {formatCurrency(calc.finalTotal, currency)}
            </span>
            {calc.savings > 0 ? (
              <span className="font-mono text-sm text-rk-grey line-through">
                {formatCurrency(calc.regularTotal, currency)}
              </span>
            ) : null}
          </div>

          <p className="mt-2 font-mono text-xs text-rk-white/80">
            Effective rate:{" "}
            <strong className="text-rk-yellow">
              {formatCurrency(calc.discountedUnit, currency)} / edit
            </strong>
          </p>

          {calc.savings > 0 ? (
            <p className="mt-1.5 text-xs font-medium text-[#4ade80]">
              You save {formatCurrency(calc.savings, currency)} with this bundle.
            </p>
          ) : (
            <p className="mt-1.5 text-xs text-rk-grey">
              Slide to 3+ edits to unlock automatic combo savings.
            </p>
          )}

          <a
            href={buildWhatsAppLink(waMsg)}
            target="_blank"
            rel="noreferrer"
            className="mt-6 flex w-full items-center justify-center gap-2 bg-[#25D366] py-3.5 font-mono text-xs font-semibold tracking-[0.12em] text-[#071c0e] uppercase transition-transform hover:-translate-y-0.5"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Lock This Quote on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
