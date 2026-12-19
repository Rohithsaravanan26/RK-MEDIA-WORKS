export type RegionCode = "india" | "global";

export type CurrencyCode = "INR" | "USD";

export type ProjectStatus = "published" | "draft" | "pending_approval";

export type AspectRatio = "16:9" | "9:16" | "4:5" | "1:1" | "2.39:1";

export interface CategoryRecord {
  id: string;
  slug: string;
  driveFolderName: string;
  displayName: string;
  shortDescription: string;
  coverImage: string;
  sortOrder: number;
  isFeatured: boolean;
  isHidden?: boolean;
}

export type IntentGroup = "weddings" | "brands" | "events";

export interface GenreShowcaseItem extends CategoryRecord {
  projectCount: number;
  realCoverUrl: string;
  fallbackCoverUrl: string;
  previewStreamUrl: string | null;
  dominantRatio: "9:16" | "16:9" | "mixed";
  intentGroup: IntentGroup;
  idealFor: string;
  isPrimary: boolean;
}

export interface ProjectRecord {
  id: string;
  slug: string;
  title: string;
  categorySlug: string;
  driveFileId?: string | null;
  driveFolderName: string;
  status: ProjectStatus;
  featured: boolean;
  isBestOfWorks: boolean;
  aspectRatio: AspectRatio;
  formatLabel: string;
  durationLabel?: string | null;
  posterUrl: string;
  fallbackPosterUrl?: string;
  videoUrl?: string | null;
  previewVideoUrl?: string | null;
  /** Optional direct faststart H.264 MP4 URL (Cloudinary / R2 / CDN) for native zero-overlay playback */
  streamUrl?: string | null;
  /** Optional YouTube / YouTube Shorts ID for native mobile-calibrated embed */
  youtubeId?: string | null;
  /** Optional Cloudinary public ID for adaptive optimization */
  cloudinaryPublicId?: string | null;
  description: string;
  tags: string[];
  sortOrder: number;
  sourceLabel: "drive_synced" | "studio_placeholder";
  createdAt: string;
  updatedAt: string;
}

export interface PricingPackage {
  id: string;
  region: RegionCode;
  name: string;
  subtitle: string;
  priceAmount: number;
  currency: CurrencyCode;
  billingLabel: string;
  deliverables: string[];
  revisions: string;
  turnaround: string;
  badgeLabel?: string;
  savingsLabel?: string;
  perEditLabel?: string;
  isPopular: boolean;
  sortOrder: number;
}

export type EnquiryStatus = "new" | "contacted" | "quoted" | "booked" | "archived";

export interface EnquiryRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  country: string;
  region: RegionCode;
  projectType: string;
  budget: string;
  deadline?: string;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
}

export interface DriveSyncState {
  rootFolderId: string;
  configured: boolean;
  lastSyncAt: string | null;
  lastStatus: "idle" | "syncing" | "success" | "error" | "not_configured";
  detectedFiles: number;
  publishedProjects: number;
  pendingApproval: number;
  lastError: string | null;
  logs: Array<{
    id: string;
    timestamp: string;
    level: "info" | "warn" | "error";
    message: string;
  }>;
}

export interface StudioSettings {
  studioName: string;
  tagline: string;
  email: string;
  whatsapp: string;
  instagram: string;
  youtube: string;
  autoPublishDrive: boolean;
}
