import { google } from "googleapis";
import { DRIVE_FOLDER_TO_SLUG, DRIVE_ROOT_FOLDER_ID } from "./constants";
import { getSettings, upsertProject, updateSyncState } from "./store";
import type { AspectRatio, DriveSyncState } from "./types";

function getDriveClient() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (!email || !privateKey) {
    return null;
  }
  const auth = new google.auth.JWT({
    email,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/drive.readonly"],
  });
  return google.drive({ version: "v3", auth });
}

interface ScannedFile {
  id: string;
  name: string;
  mimeType: string;
  folderName: string;
  createdTime?: string | null;
  videoMediaMetadata?: {
    width?: number | null;
    height?: number | null;
    durationMillis?: string | null;
  } | null;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/\.[^/.]+$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function inferAspectRatio(width?: number | null, height?: number | null): AspectRatio {
  if (!width || !height) return "16:9";
  const ratio = width / height;
  if (ratio < 0.72) return "9:16";
  if (ratio < 0.92) return "4:5";
  if (ratio < 1.15) return "1:1";
  if (ratio > 2.1) return "2.39:1";
  return "16:9";
}

function formatDuration(millis?: string | null): string | null {
  if (!millis) return null;
  const totalSec = Math.floor(Number(millis) / 1000);
  if (!Number.isFinite(totalSec) || totalSec <= 0) return null;
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export async function runDriveSync(): Promise<DriveSyncState> {
  const drive = getDriveClient();
  const rootFolderId = process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID || DRIVE_ROOT_FOLDER_ID;

  if (!drive) {
    return updateSyncState(
      {
        configured: false,
        lastStatus: "not_configured",
        lastError:
          "Google Drive credentials are missing. Add GOOGLE_SERVICE_ACCOUNT_EMAIL and GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY to .env.local, and share the Portfolio folder with the service account email.",
      },
      {
        level: "warn",
        message: "Manual sync skipped — Google Service Account credentials not configured.",
      },
    );
  }

  await updateSyncState({ lastStatus: "syncing", lastError: null });

  try {
    // 1. Verify root folder accessibility (important for "Shared with me" folders).
    await drive.files.get({
      fileId: rootFolderId,
      fields: "id, name, mimeType",
      supportsAllDrives: true,
    });

    // 2. Scan category subfolders.
    const foldersRes = await drive.files.list({
      q: `'${rootFolderId}' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false`,
      fields: "files(id, name)",
      supportsAllDrives: true,
      includeItemsFromAllDrives: true,
      pageSize: 100,
    });

    const subfolders = foldersRes.data.files || [];
    const scannedFiles: ScannedFile[] = [];

    for (const folder of subfolders) {
      if (!folder.id || !folder.name) continue;
      const mediaRes = await drive.files.list({
        q: `'${folder.id}' in parents and (mimeType contains 'video/' or mimeType contains 'image/') and trashed = false`,
        fields: "files(id, name, mimeType, createdTime, videoMediaMetadata)",
        supportsAllDrives: true,
        includeItemsFromAllDrives: true,
        pageSize: 200,
      });

      for (const file of mediaRes.data.files || []) {
        if (!file.id || !file.name || !file.mimeType) continue;
        scannedFiles.push({
          id: file.id,
          name: file.name,
          mimeType: file.mimeType,
          folderName: folder.name,
          createdTime: file.createdTime,
          videoMediaMetadata: file.videoMediaMetadata,
        });
      }
    }

    // 3. Synchronize metadata without exposing private Drive URLs or auto-publishing.
    const settings = await getSettings();
    let upserted = 0;

    for (const file of scannedFiles) {
      const isBest = file.folderName.toLowerCase().includes("best of works");
      const mappedSlug =
        DRIVE_FOLDER_TO_SLUG.get(file.folderName.toLowerCase()) || "wedding-edits";
      const aspectRatio = inferAspectRatio(
        file.videoMediaMetadata?.width,
        file.videoMediaMetadata?.height,
      );
      const cleanTitle = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ").trim();

      await upsertProject({
        id: `drive-${file.id}`,
        slug: `${slugify(cleanTitle)}-${file.id.slice(0, 6)}`,
        title: cleanTitle,
        categorySlug: mappedSlug,
        driveFileId: file.id,
        driveFolderName: file.folderName,
        status: settings.autoPublishDrive ? "published" : "pending_approval",
        featured: isBest,
        isBestOfWorks: isBest,
        aspectRatio,
        formatLabel: `${aspectRatio} ${file.mimeType.startsWith("video/") ? "Video" : "Still"}`,
        durationLabel: formatDuration(file.videoMediaMetadata?.durationMillis),
        description: "",
        tags: [file.folderName],
        sourceLabel: "drive_synced",
      });
      upserted += 1;
    }

    return updateSyncState(
      {
        configured: true,
        lastSyncAt: new Date().toISOString(),
        lastStatus: "success",
        detectedFiles: scannedFiles.length,
        lastError: null,
      },
      {
        level: "info",
        message: `Scanned ${subfolders.length} Drive folders and synchronized ${upserted} media item(s). New items await owner approval before publishing.`,
      },
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unknown Google Drive synchronization error";
    return updateSyncState(
      {
        configured: true,
        lastStatus: "error",
        lastError: message,
      },
      {
        level: "error",
        message: `Drive sync failed: ${message}`,
      },
    );
  }
}
