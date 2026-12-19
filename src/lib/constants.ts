import type { CategoryRecord, StudioSettings } from "./types";

export const DRIVE_ROOT_FOLDER_ID =
  process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID || "1_qPPlXMTr2M_IGJt52b4U4WLJDM-fhC-";

export const BRAND_TOKENS = {
  yellow: "#FFD000",
  red: "#ED171F",
  black: "#111111",
  charcoal: "#191919",
  white: "#F5F4EF",
  grey: "#999999",
} as const;

export const WHATSAPP_BASE_URL = "https://wa.me/917845012876?s=p";
export const WHATSAPP_NUMBER_RAW = "917845012876";
export const INSTAGRAM_URL =
  "https://www.instagram.com/rk.media.works?gwpx=MWd2Zjg4eTZ3ODU4Mw%3D%3D&utm_source=qr";

export function buildWhatsAppLink(message?: string): string {
  if (!message) return WHATSAPP_BASE_URL;
  return `https://wa.me/${WHATSAPP_NUMBER_RAW}?text=${encodeURIComponent(message)}`;
}

export const DEFAULT_STUDIO_SETTINGS: StudioSettings = {
  studioName: "RK Media Works",
  tagline: "Every frame has a feeling.",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  whatsapp: WHATSAPP_NUMBER_RAW,
  instagram: INSTAGRAM_URL,
  youtube: process.env.NEXT_PUBLIC_YOUTUBE_URL || "",
  autoPublishDrive: true,
};

/**
 * Exact 10 portfolio category folders observed in Google Drive (`Shared with me > Portfolio`).
 * `BEST OF WORKS` is mapped to the featured showcase section rather than a category tile.
 */
export const INITIAL_CATEGORIES: CategoryRecord[] = [
  {
    id: "cat-wedding",
    slug: "wedding-edits",
    driveFolderName: "Wedding Edits",
    displayName: "Wedding Films",
    shortDescription: "Emotional pacing, rich color, and timeless narrative wedding edits.",
    coverImage: "/frames/wedding-cinema.jpg",
    sortOrder: 1,
    isFeatured: true,
  },
  {
    id: "cat-pre-wedding",
    slug: "pre-wedding-edits",
    driveFolderName: "Pre Wedding Edits",
    displayName: "Pre-Wedding",
    shortDescription: "Poetic visual storytelling shaped around light, movement, and music.",
    coverImage: "/frames/pre-wedding-reel.jpg",
    sortOrder: 2,
    isFeatured: true,
  },
  {
    id: "cat-real-estate",
    slug: "real-estate-edits",
    driveFolderName: "Real estate Edits",
    displayName: "Real Estate",
    shortDescription: "Architectural precision with smooth rhythm and luxury twilight grading.",
    coverImage: "/frames/real-estate.jpg",
    sortOrder: 3,
    isFeatured: true,
  },
  {
    id: "cat-motion-ai",
    slug: "motion-graphics-and-ai-edits",
    driveFolderName: "Motion Graphics and AI Edits",
    displayName: "Motion & AI",
    shortDescription: "Kinetic typography, composite sequences, and modern AI-assisted visuals.",
    coverImage: "/frames/motion-ai.jpg",
    sortOrder: 4,
    isFeatured: true,
  },
  {
    id: "cat-event",
    slug: "event-edits",
    driveFolderName: "Event Edits",
    displayName: "Events",
    shortDescription: "High-energy aftermovies capturing atmosphere, lights, and crowd momentum.",
    coverImage: "/frames/event-stage.jpg",
    sortOrder: 5,
    isFeatured: true,
  },
  {
    id: "cat-documentary",
    slug: "documentary-style",
    driveFolderName: "Documentary Style",
    displayName: "Documentary",
    shortDescription: "Grounded, story-first edits anchored in natural sound and honest framing.",
    coverImage: "/frames/wedding-cinema.jpg",
    sortOrder: 6,
    isFeatured: false,
  },
  {
    id: "cat-creator",
    slug: "content-creator-edits",
    driveFolderName: "Content Creator Edits",
    displayName: "Creator Reels",
    shortDescription: "Retention-driven short-form pacing tailored for modern vertical feeds.",
    coverImage: "/frames/pre-wedding-reel.jpg",
    sortOrder: 7,
    isFeatured: false,
  },
  {
    id: "cat-wedding-decor",
    slug: "wedding-decoration-edit",
    driveFolderName: "Wedding Decoration Edit",
    displayName: "Wedding Décor",
    shortDescription: "Detail-driven showcase edits highlighting floral craft, lighting, and scale.",
    coverImage: "/frames/wedding-cinema.jpg",
    sortOrder: 8,
    isFeatured: false,
  },
  {
    id: "cat-event-decor",
    slug: "event-decorations-edits",
    driveFolderName: "Event Decorations Edits",
    displayName: "Event Décor",
    shortDescription: "Clean architectural reveals for event spaces, staging, and installations.",
    coverImage: "/frames/event-stage.jpg",
    sortOrder: 9,
    isFeatured: false,
  },
  {
    id: "cat-catering",
    slug: "catering-edits",
    driveFolderName: "Catering Edits",
    displayName: "Culinary & Catering",
    shortDescription: "Texture-rich visual edits built around craft, plating, and service energy.",
    coverImage: "/frames/real-estate.jpg",
    sortOrder: 10,
    isFeatured: false,
  },
];

export const CREATIVE_PILLARS = [
  {
    index: "01",
    title: "Emotion",
    copy: "Every cut earns its place by how it feels, not just how fast it moves.",
  },
  {
    index: "02",
    title: "Rhythm",
    copy: "Audio and image lock together so energy rises and breathes naturally.",
  },
  {
    index: "03",
    title: "Color",
    copy: "Consistent cinematic tone shaped around skin, shadow, and atmosphere.",
  },
  {
    index: "04",
    title: "Detail",
    copy: "Sound design, frame pacing, and clean transitions finished with care.",
  },
] as const;

export const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Brief & Vision",
    description: "Share your project goals, platform formats, deadline, and creative direction.",
  },
  {
    step: "02",
    title: "Material Review",
    description: "We inspect your source footage and creative references to lock the edit plan.",
  },
  {
    step: "03",
    title: "Creative Execution",
    description: "Assembly, rhythm, transitions, color grading, sound design, and motion polish.",
  },
  {
    step: "04",
    title: "Feedback & Revisions",
    description: "Focused review rounds tailored to your package so every detail lands cleanly.",
  },
  {
    step: "05",
    title: "Final Delivery",
    description: "Master exports delivered in the aspect ratios and formats ready to publish.",
  },
] as const;

export const DRIVE_FOLDER_TO_SLUG = new Map<string, string>(
  INITIAL_CATEGORIES.map((c) => [c.driveFolderName.toLowerCase(), c.slug]),
);

export const GENRE_GUIDE_META: Record<
  string,
  { intentGroup: "weddings" | "brands" | "events"; idealFor: string }
> = {
  "event-edits": {
    intentGroup: "events",
    idealFor: "Concerts, college fests, launches & crowd aftermovies",
  },
  "real-estate-edits": {
    intentGroup: "brands",
    idealFor: "Realtors, architects, luxury villas & property tours",
  },
  "content-creator-edits": {
    intentGroup: "brands",
    idealFor: "Instagram creators, coaches, gyms & promo ads",
  },
  "pre-wedding-edits": {
    intentGroup: "weddings",
    idealFor: "Couples, save-the-dates & poetic teaser reels",
  },
  "motion-graphics-and-ai-edits": {
    intentGroup: "brands",
    idealFor: "Kinetic ads, AI storyboards, tech promos & titles",
  },
  "wedding-edits": {
    intentGroup: "weddings",
    idealFor: "Full wedding highlights, emotional vows & reels",
  },
  "wedding-decoration-edit": {
    intentGroup: "weddings",
    idealFor: "Décor designers, floral reveals & venue showcases",
  },
  "event-decorations-edits": {
    intentGroup: "events",
    idealFor: "Stage setups, lighting reveals & event planners",
  },
  "documentary-style": {
    intentGroup: "events",
    idealFor: "Schools, founders, storytellers & honest narratives",
  },
  "catering-edits": {
    intentGroup: "events",
    idealFor: "Caterers, chefs, hospitality & food brand reels",
  },
};

export function formatCurrency(amount: number, currency: "INR" | "USD"): string {
  if (currency === "INR") {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}
