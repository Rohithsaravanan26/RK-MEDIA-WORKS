import fs from "node:fs/promises";
import path from "node:path";
import { createInitialDatabase, type LocalDatabase } from "./seed-data";
import { GENRE_GUIDE_META } from "./constants";
import type {
  CategoryRecord,
  DriveSyncState,
  EnquiryRecord,
  GenreShowcaseItem,
  PricingPackage,
  ProjectRecord,
  RegionCode,
  StudioSettings,
} from "./types";

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "rk-store.json");

let memoryCache: LocalDatabase | null = null;

async function readLocalDb(): Promise<LocalDatabase> {
  if (memoryCache) return memoryCache;
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as LocalDatabase;
    memoryCache = parsed;
    return parsed;
  } catch {
    const initial = createInitialDatabase();
    memoryCache = initial;
    await writeLocalDb(initial);
    return initial;
  }
}

async function writeLocalDb(db: LocalDatabase): Promise<void> {
  memoryCache = db;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DB_FILE, JSON.stringify(db, null, 2), "utf8");
  } catch {
    // On read-only serverless runtimes without Supabase configured, keep in-memory cache.
  }
}

export async function getCategories(includeHidden = false): Promise<CategoryRecord[]> {
  const db = await readLocalDb();
  const list = [...db.categories].sort((a, b) => a.sortOrder - b.sortOrder);
  return includeHidden ? list : list.filter((c) => !c.isHidden);
}

export async function getActiveCategoriesWithCounts(): Promise<
  Array<CategoryRecord & { projectCount: number }>
> {
  const db = await readLocalDb();
  const counts = new Map<string, number>();
  for (const p of db.projects) {
    if (p.status === "published") {
      counts.set(p.categorySlug, (counts.get(p.categorySlug) || 0) + 1);
    }
  }
  return db.categories
    .filter((c) => !c.isHidden)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((c) => ({ ...c, projectCount: counts.get(c.slug) || 0 }))
    .filter((c) => c.projectCount > 0);
}

const PRIMARY_GENRE_ORDER = [
  "event-edits",
  "real-estate-edits",
  "content-creator-edits",
  "pre-wedding-edits",
  "motion-graphics-and-ai-edits",
];

/**
 * Rich genre showcase data for the homepage Genre Hub & dedicated Genre pages.
 * Automatically derives real counts, real Drive cover thumbnails, and dominant
 * portrait/landscape aspect ratios from published projects.
 */
export async function getGenreShowcaseData(): Promise<GenreShowcaseItem[]> {
  const db = await readLocalDb();
  const grouped = new Map<string, ProjectRecord[]>();

  for (const p of db.projects) {
    if (p.status !== "published") continue;
    const list = grouped.get(p.categorySlug) || [];
    list.push(p);
    grouped.set(p.categorySlug, list);
  }

  const items: GenreShowcaseItem[] = [];
  for (const cat of db.categories) {
    if (cat.isHidden) continue;
    const list = (grouped.get(cat.slug) || []).sort((a, b) => a.sortOrder - b.sortOrder);
    if (list.length === 0) continue;

    let portraitCount = 0;
    let landscapeCount = 0;
    for (const p of list) {
      if (p.aspectRatio === "9:16" || p.aspectRatio === "4:5") portraitCount++;
      else landscapeCount++;
    }

    const dominantRatio: GenreShowcaseItem["dominantRatio"] =
      portraitCount > 0 && landscapeCount > 0
        ? "mixed"
        : portraitCount >= landscapeCount
          ? "9:16"
          : "16:9";

    const coverProject = list[0];
    const meta = GENRE_GUIDE_META[cat.slug] || {
      intentGroup: "events" as const,
      idealFor: "Creators, brands & production teams",
    };

    items.push({
      ...cat,
      projectCount: list.length,
      realCoverUrl: coverProject?.posterUrl || cat.coverImage,
      fallbackCoverUrl: coverProject?.fallbackPosterUrl || cat.coverImage,
      previewStreamUrl: coverProject?.streamUrl || null,
      dominantRatio,
      intentGroup: meta.intentGroup,
      idealFor: meta.idealFor,
      isPrimary: PRIMARY_GENRE_ORDER.includes(cat.slug),
    });
  }

  // Primary 5 genres first (in curated conversion order), then specialty 5
  return items.sort((a, b) => {
    const aIdx = PRIMARY_GENRE_ORDER.indexOf(a.slug);
    const bIdx = PRIMARY_GENRE_ORDER.indexOf(b.slug);
    if (aIdx >= 0 && bIdx >= 0) return aIdx - bIdx;
    if (aIdx >= 0) return -1;
    if (bIdx >= 0) return 1;
    return a.sortOrder - b.sortOrder;
  });
}

export async function getProjects(options?: {
  status?: ProjectRecord["status"] | "all";
  categorySlug?: string;
  featuredOnly?: boolean;
  bestOfWorksOnly?: boolean;
}): Promise<ProjectRecord[]> {
  const db = await readLocalDb();
  let list = [...db.projects];
  if (options?.status && options.status !== "all") {
    list = list.filter((p) => p.status === options.status);
  } else if (!options?.status) {
    list = list.filter((p) => p.status === "published");
  }
  if (options?.categorySlug && options.categorySlug !== "all") {
    list = list.filter((p) => p.categorySlug === options.categorySlug);
  }
  if (options?.featuredOnly) {
    list = list.filter((p) => p.featured);
  }
  if (options?.bestOfWorksOnly) {
    list = list.filter((p) => p.isBestOfWorks);
  }
  return list.sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function getProjectBySlug(slug: string): Promise<ProjectRecord | null> {
  const db = await readLocalDb();
  return db.projects.find((p) => p.slug === slug) || null;
}

export async function getRelatedProjects(
  project: ProjectRecord,
  limit = 3,
): Promise<ProjectRecord[]> {
  const db = await readLocalDb();
  return db.projects
    .filter((p) => p.status === "published" && p.id !== project.id)
    .sort((a, b) => {
      const aMatch = a.categorySlug === project.categorySlug ? 0 : 1;
      const bMatch = b.categorySlug === project.categorySlug ? 0 : 1;
      return aMatch - bMatch || a.sortOrder - b.sortOrder;
    })
    .slice(0, limit);
}

export async function upsertProject(
  input: Partial<ProjectRecord> & { id: string },
): Promise<ProjectRecord> {
  const db = await readLocalDb();
  const index = db.projects.findIndex((p) => p.id === input.id);
  const now = new Date().toISOString();
  if (index >= 0) {
    const updated: ProjectRecord = {
      ...db.projects[index],
      ...input,
      updatedAt: now,
    };
    db.projects[index] = updated;
    await writeLocalDb(db);
    return updated;
  }
  const created: ProjectRecord = {
    id: input.id,
    slug: input.slug || input.id,
    title: input.title || "Untitled Project",
    categorySlug: input.categorySlug || "wedding-edits",
    driveFileId: input.driveFileId ?? null,
    driveFolderName: input.driveFolderName || "BEST OF WORKS",
    status: input.status || "pending_approval",
    featured: input.featured ?? false,
    isBestOfWorks: input.isBestOfWorks ?? false,
    aspectRatio: input.aspectRatio || "16:9",
    formatLabel: input.formatLabel || "16:9 Video",
    durationLabel: input.durationLabel ?? null,
    posterUrl: input.posterUrl || "/frames/wedding-cinema.jpg",
    videoUrl: input.videoUrl ?? null,
    previewVideoUrl: input.previewVideoUrl ?? null,
    description: input.description || "",
    tags: input.tags || [],
    sortOrder: input.sortOrder ?? db.projects.length + 1,
    sourceLabel: input.sourceLabel || "drive_synced",
    createdAt: now,
    updatedAt: now,
  };
  db.projects.push(created);
  await writeLocalDb(db);
  return created;
}

export async function getPricing(region?: RegionCode): Promise<PricingPackage[]> {
  const db = await readLocalDb();
  const filtered = region ? db.pricing.filter((p) => p.region === region) : db.pricing;
  return [...filtered].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function updatePricingPackage(
  id: string,
  patch: Partial<PricingPackage>,
): Promise<PricingPackage | null> {
  const db = await readLocalDb();
  const idx = db.pricing.findIndex((p) => p.id === id);
  if (idx < 0) return null;
  db.pricing[idx] = { ...db.pricing[idx], ...patch, id };
  await writeLocalDb(db);
  return db.pricing[idx];
}

export async function getEnquiries(): Promise<EnquiryRecord[]> {
  const db = await readLocalDb();
  return [...db.enquiries].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export async function createEnquiry(
  input: Omit<EnquiryRecord, "id" | "status" | "createdAt">,
): Promise<EnquiryRecord> {
  const db = await readLocalDb();
  const record: EnquiryRecord = {
    ...input,
    id: `enq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    status: "new",
    createdAt: new Date().toISOString(),
  };
  db.enquiries.unshift(record);
  await writeLocalDb(db);
  return record;
}

export async function updateEnquiryStatus(
  id: string,
  status: EnquiryRecord["status"],
): Promise<EnquiryRecord | null> {
  const db = await readLocalDb();
  const idx = db.enquiries.findIndex((e) => e.id === id);
  if (idx < 0) return null;
  db.enquiries[idx] = { ...db.enquiries[idx], status };
  await writeLocalDb(db);
  return db.enquiries[idx];
}

export async function getSyncState(): Promise<DriveSyncState> {
  const db = await readLocalDb();
  return {
    ...db.syncState,
    configured: Boolean(
      process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
        process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY,
    ),
    publishedProjects: db.projects.filter((p) => p.status === "published").length,
    pendingApproval: db.projects.filter((p) => p.status === "pending_approval").length,
  };
}

export async function updateSyncState(
  patch: Partial<DriveSyncState>,
  logEntry?: { level: "info" | "warn" | "error"; message: string },
): Promise<DriveSyncState> {
  const db = await readLocalDb();
  db.syncState = {
    ...db.syncState,
    ...patch,
  };
  if (logEntry) {
    db.syncState.logs = [
      {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        ...logEntry,
      },
      ...db.syncState.logs.slice(0, 29),
    ];
  }
  await writeLocalDb(db);
  return getSyncState();
}

export async function getSettings(): Promise<StudioSettings> {
  const db = await readLocalDb();
  return db.settings;
}

export async function updateSettings(
  patch: Partial<StudioSettings>,
): Promise<StudioSettings> {
  const db = await readLocalDb();
  db.settings = { ...db.settings, ...patch };
  await writeLocalDb(db);
  return db.settings;
}
