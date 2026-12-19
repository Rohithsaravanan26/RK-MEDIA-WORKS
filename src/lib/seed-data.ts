import {
  DEFAULT_STUDIO_SETTINGS,
  DRIVE_ROOT_FOLDER_ID,
  INITIAL_CATEGORIES,
} from "./constants";
import { REAL_DRIVE_PROJECTS } from "./drive-catalog";
import type {
  CategoryRecord,
  DriveSyncState,
  EnquiryRecord,
  PricingPackage,
  ProjectRecord,
  StudioSettings,
} from "./types";

const now = new Date().toISOString();

/**
 * ALL 63 REAL VIDEO WORKS imported directly from the live Google Drive folder:
 * https://drive.google.com/drive/folders/1_qPPlXMTr2M_IGJt52b4U4WLJDM-fhC-
 */
export const INITIAL_PROJECTS: ProjectRecord[] = REAL_DRIVE_PROJECTS;

/**
 * Competitive, psychology-backed INR & USD pricing strategy.
 * - India anchor: ₹1,500 Basic Edit → upsells to Retention Edit, 5-Reel Combo, Event Film, Monthly Partner.
 * - US / Global anchors: $75 Basic Edit & $90 Fast & Retention Edit → bundles save up to $240+.
 * Values are stored independently — USD is never auto-converted from INR.
 */
export const INITIAL_PRICING: PricingPackage[] = [
  // ────────────────────────── INDIA (INR) ──────────────────────────
  {
    id: "pkg-in-basic",
    region: "india",
    name: "Basic Edit",
    subtitle: "Clean, scroll-ready cut for reels & promos",
    priceAmount: 1500,
    currency: "INR",
    billingLabel: "per edit",
    perEditLabel: "₹1,500 / edit",
    badgeLabel: "Starter",
    deliverables: [
      "Up to 60s vertical (9:16) or widescreen (16:9)",
      "Clean story cuts & smooth beat sync",
      "Readable captions & balanced color grade",
      "1 round of focused revisions",
    ],
    revisions: "1 revision round",
    turnaround: "24–48 hrs",
    isPopular: false,
    sortOrder: 1,
  },
  {
    id: "pkg-in-retention",
    region: "india",
    name: "Fast & Retention",
    subtitle: "High-energy pacing engineered to keep viewers watching",
    priceAmount: 2200,
    currency: "INR",
    billingLabel: "per edit",
    perEditLabel: "₹2,200 / edit",
    badgeLabel: "High Impact",
    deliverables: [
      "Scroll-stopping 3-second hook & speed ramps",
      "Dynamic motion captions & layered SFX",
      "Cinematic color grading & seamless transitions",
      "2 rounds of revisions included",
    ],
    revisions: "2 revision rounds",
    turnaround: "48 hrs",
    isPopular: false,
    sortOrder: 2,
  },
  {
    id: "pkg-in-combo5",
    region: "india",
    name: "Creator 5-Reel Combo",
    subtitle: "Best starter bundle for creators, cafés & brands",
    priceAmount: 6500,
    currency: "INR",
    billingLabel: "for 5 edits",
    perEditLabel: "Just ₹1,300 / edit",
    savingsLabel: "SAVE ₹1,000",
    badgeLabel: "Most Popular",
    deliverables: [
      "5 complete edits (mix of Basic & Fast cuts)",
      "Hook-first pacing + custom kinetic subtitles",
      "Consistent visual brand tone across all 5",
      "Priority WhatsApp review & direct delivery",
    ],
    revisions: "2 revisions per edit",
    turnaround: "Priority queue",
    isPopular: true,
    sortOrder: 3,
  },
  {
    id: "pkg-in-event",
    region: "india",
    name: "Event & Wedding Film",
    subtitle: "Weddings, pre-weddings, college & stage aftermovies",
    priceAmount: 4500,
    currency: "INR",
    billingLabel: "per highlight",
    perEditLabel: "Full highlight film",
    badgeLabel: "Cinematic",
    deliverables: [
      "2–5 min cinematic highlight or aftermovie",
      "Multi-track SFX, ambience & music storytelling",
      "Full film-style color grading & transitions",
      "Bonus 30s vertical teaser reel option",
    ],
    revisions: "2 revision rounds",
    turnaround: "3–5 days",
    isPopular: false,
    sortOrder: 4,
  },
  {
    id: "pkg-in-monthly",
    region: "india",
    name: "Monthly Growth Pack",
    subtitle: "Consistent monthly output for studios & businesses",
    priceAmount: 14999,
    currency: "INR",
    billingLabel: "per month",
    perEditLabel: "₹1,250 / edit (12 reels)",
    savingsLabel: "SAVE ₹3,000+",
    badgeLabel: "Best Value",
    deliverables: [
      "12 edits every month (Fast & Retention included)",
      "Dedicated Google Drive upload & delivery folder",
      "Consistent brand look, captions & SFX library",
      "Priority turnaround & direct WhatsApp line",
    ],
    revisions: "Priority unlimited tweaks",
    turnaround: "48 hr average",
    isPopular: false,
    sortOrder: 5,
  },

  // ─────────────────────── US / GLOBAL (USD) ───────────────────────
  {
    id: "pkg-gl-basic",
    region: "global",
    name: "Basic Edit",
    subtitle: "Crisp, modern editing ready to publish anywhere",
    priceAmount: 75,
    currency: "USD",
    billingLabel: "per edit",
    perEditLabel: "$75 / edit",
    badgeLabel: "Starter",
    deliverables: [
      "Up to 60s edit (9:16 Reels, Shorts, TikTok or 16:9)",
      "Tight pacing, beat-matched cuts & clean audio",
      "Clean styled captions & balanced color correction",
      "1 revision round included",
    ],
    revisions: "1 revision round",
    turnaround: "24–48 hrs",
    isPopular: false,
    sortOrder: 1,
  },
  {
    id: "pkg-gl-retention",
    region: "global",
    name: "Fast & Retention",
    subtitle: "High-energy edits built to maximize watch time",
    priceAmount: 90,
    currency: "USD",
    billingLabel: "per edit",
    perEditLabel: "$90 / edit",
    badgeLabel: "Most Popular",
    deliverables: [
      "Retention-engineered 3s hook & speed ramps",
      "Kinetic subtitles, whooshes & layered SFX",
      "Dynamic zoom punches & motion graphic callouts",
      "Film-inspired color grade + 2 revisions",
    ],
    revisions: "2 revision rounds",
    turnaround: "48 hrs",
    isPopular: true,
    sortOrder: 2,
  },
  {
    id: "pkg-gl-bundle5",
    region: "global",
    name: "Viral 5-Pack Bundle",
    subtitle: "Get Fast & Retention quality at the Basic Edit price",
    priceAmount: 375,
    currency: "USD",
    billingLabel: "for 5 edits",
    perEditLabel: "Just $75 / Retention edit",
    savingsLabel: "SAVE $75",
    badgeLabel: "Smart Combo",
    deliverables: [
      "5 Fast & Retention edits (normally $450)",
      "Hook testing variations & trend-aware pacing",
      "Cohesive visual style tailored to your brand",
      "Direct Drive drop + WhatsApp fast updates",
    ],
    revisions: "2 revisions per edit",
    turnaround: "Priority 48 hr",
    isPopular: false,
    sortOrder: 3,
  },
  {
    id: "pkg-gl-bundle10",
    region: "global",
    name: "Creator 10-Pack",
    subtitle: "Scale weekly content without hiring in-house",
    priceAmount: 690,
    currency: "USD",
    billingLabel: "for 10 edits",
    perEditLabel: "Just $69 / edit",
    savingsLabel: "SAVE $210",
    badgeLabel: "Scale Fast",
    deliverables: [
      "10 Fast & Retention edits (normally $900)",
      "Custom motion titles, SFX & color templates",
      "Multi-ratio delivery options (Reels / YouTube)",
      "Dedicated asynchronous review workflow",
    ],
    revisions: "2 revisions per edit",
    turnaround: "Priority queue",
    isPopular: false,
    sortOrder: 4,
  },
  {
    id: "pkg-gl-monthly",
    region: "global",
    name: "Monthly Partner",
    subtitle: "Dedicated editing desk for agencies & creators",
    priceAmount: 1199,
    currency: "USD",
    billingLabel: "per month",
    perEditLabel: "Just $75 / edit (16 cuts)",
    savingsLabel: "SAVE $241+",
    badgeLabel: "Best Value",
    deliverables: [
      "16 edits/month (Fast & Retention + Promo cuts)",
      "1 hero highlight or documentary-style edit included",
      "Direct shared Google Drive production pipeline",
      "Same-day feedback loop via WhatsApp",
    ],
    revisions: "Priority unlimited tweaks",
    turnaround: "24–48 hrs",
    isPopular: false,
    sortOrder: 5,
  },
];

export const INITIAL_SYNC_STATE: DriveSyncState = {
  rootFolderId: DRIVE_ROOT_FOLDER_ID,
  configured: true,
  lastSyncAt: now,
  lastStatus: "success",
  detectedFiles: REAL_DRIVE_PROJECTS.length,
  publishedProjects: REAL_DRIVE_PROJECTS.length,
  pendingApproval: 0,
  lastError: null,
  logs: [
    {
      id: "log-live-import",
      timestamp: now,
      level: "info",
      message: `Live Google Drive folder scanned (1_qPPlXMTr2M_IGJt52b4U4WLJDM-fhC-). Imported ${REAL_DRIVE_PROJECTS.length} real playable video works across 11 folders.`,
    },
  ],
};

export interface LocalDatabase {
  categories: CategoryRecord[];
  projects: ProjectRecord[];
  pricing: PricingPackage[];
  enquiries: EnquiryRecord[];
  syncState: DriveSyncState;
  settings: StudioSettings;
}

export function createInitialDatabase(): LocalDatabase {
  return {
    categories: structuredClone(INITIAL_CATEGORIES),
    projects: structuredClone(INITIAL_PROJECTS),
    pricing: structuredClone(INITIAL_PRICING),
    enquiries: [],
    syncState: structuredClone(INITIAL_SYNC_STATE),
    settings: structuredClone(DEFAULT_STUDIO_SETTINGS),
  };
}
