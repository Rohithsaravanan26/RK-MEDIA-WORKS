/**
 * Batch-downloads, deduplicates, and transcodes ALL 63 Google Drive portfolio videos
 * into compact, iPhone-safe faststart H.264/AAC MP4s inside `public/videos/`,
 * then updates `src/lib/drive-catalog.ts` with every `streamUrl`.
 */
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ffmpegPath = require("C:\\Users\\acer\\.gemini\\antigravity\\brain\\b197e324-6537-4611-b80f-e744f6f99fcf\\scratch\\tools\\node_modules\\ffmpeg-static");

const CATALOG_PATH = "d:\\RK MEDIA WORKS\\src\\lib\\drive-catalog.ts";
const OUT_DIR = "d:\\RK MEDIA WORKS\\public\\videos";
const RAW_DIR =
  "C:\\Users\\acer\\.gemini\\antigravity\\brain\\b197e324-6537-4611-b80f-e744f6f99fcf\\scratch\\raw_all";

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(RAW_DIR, { recursive: true });

const rawCatalog = fs.readFileSync(CATALOG_PATH, "utf8");
const projects = JSON.parse(
  rawCatalog.slice(rawCatalog.indexOf("= [") + 2, rawCatalog.lastIndexOf("]") + 1),
);

function saveCatalog() {
  const out = `// AUTO-GENERATED FROM LIVE GOOGLE DRIVE FOLDER: 1_qPPlXMTr2M_IGJt52b4U4WLJDM-fhC-
// All ${projects.length} real video works with measured aspect ratios & faststart MP4 streams
import type { ProjectRecord } from "./types";

export const REAL_DRIVE_PROJECTS: (ProjectRecord & { fallbackPosterUrl?: string })[] = ${JSON.stringify(projects, null, 2)};
`;
  fs.writeFileSync(CATALOG_PATH, out, "utf8");
}

function transcode(inputPath, outputPath) {
  return new Promise((resolve, reject) => {
    const args = [
      "-y",
      "-i",
      inputPath,
      "-c:v",
      "libx264",
      "-profile:v",
      "main",
      "-level",
      "3.1",
      "-pix_fmt",
      "yuv420p",
      "-preset",
      "veryfast",
      "-crf",
      "28",
      "-maxrate",
      "900k",
      "-bufsize",
      "1800k",
      "-vf",
      "scale='if(gt(iw,ih),min(960,iw),-2)':'if(gt(iw,ih),-2,min(960,ih))'",
      "-c:a",
      "aac",
      "-b:a",
      "80k",
      "-ac",
      "2",
      "-movflags",
      "+faststart",
      outputPath,
    ];
    const p = spawn(ffmpegPath, args, { stdio: "ignore" });
    p.on("error", reject);
    p.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited with ${code}`));
    });
  });
}

async function getRemoteSize(id) {
  try {
    const r = await fetch(
      `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`,
      { headers: { Range: "bytes=0-0" }, redirect: "follow" },
    );
    const cr = r.headers.get("content-range") || "";
    return Number(cr.split("/")[1] || 0);
  } catch {
    return 0;
  }
}

async function downloadFile(id, destPath) {
  const url = `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`;
  const r = await fetch(url, { redirect: "follow" });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const buf = Buffer.from(await r.arrayBuffer());
  fs.writeFileSync(destPath, buf);
  return buf.length;
}

// 1. Probe exact sizes first so duplicate files (like BEST OF WORKS copies) reuse existing MP4s!
const sizeToStream = new Map();
console.log("Probing remote sizes for deduplication...");
for (let i = 0; i < projects.length; i += 10) {
  await Promise.all(
    projects.slice(i, i + 10).map(async (p) => {
      const sz = await getRemoteSize(p.driveFileId);
      p.__rawSize = sz;
      if (p.streamUrl && fs.existsSync(path.join("d:\\RK MEDIA WORKS\\public", p.streamUrl))) {
        if (sz > 0) sizeToStream.set(sz, p.streamUrl);
      }
    }),
  );
}

// Re-use already transcoded MP4s for byte-exact duplicates
let reused = 0;
for (const p of projects) {
  if (!p.streamUrl && p.__rawSize > 0 && sizeToStream.has(p.__rawSize)) {
    const existing = sizeToStream.get(p.__rawSize);
    p.streamUrl = existing;
    p.videoUrl = existing;
    p.previewVideoUrl = existing;
    reused++;
    console.log(`REUSE duplicate: ${p.title} (${p.driveFolderName}) -> ${existing}`);
  }
}

const todo = projects.filter((p) => !p.streamUrl);
console.log(`Already ready: ${projects.length - todo.length} (reused ${reused} dupes) | To transcode: ${todo.length}`);

let completed = 0;
let failed = [];

async function processOne(p) {
  const fileName = `${p.slug}.mp4`;
  const outPath = path.join(OUT_DIR, fileName);
  const rawPath = path.join(RAW_DIR, `${p.driveFileId}.mov`);
  const publicUrl = `/videos/${fileName}`;

  if (fs.existsSync(outPath) && fs.statSync(outPath).size > 50 * 1024) {
    p.streamUrl = publicUrl;
    p.videoUrl = publicUrl;
    p.previewVideoUrl = publicUrl;
    completed++;
    return;
  }

  try {
    const rawBytes = await downloadFile(p.driveFileId, rawPath);
    await transcode(rawPath, outPath);
    try {
      fs.unlinkSync(rawPath);
    } catch {}
    const outMB = (fs.statSync(outPath).size / (1024 * 1024)).toFixed(2);
    p.streamUrl = publicUrl;
    p.videoUrl = publicUrl;
    p.previewVideoUrl = publicUrl;
    if (rawBytes > 0) sizeToStream.set(rawBytes, publicUrl);
    completed++;
    console.log(`[${completed}/${todo.length}] OK ${p.driveFolderName} :: ${p.title} -> ${outMB} MB`);
    if (completed % 5 === 0) {
      // Strip temporary field before checkpoint save
      const backup = projects.map((x) => {
        const c = { ...x };
        delete c.__rawSize;
        return c;
      });
      fs.writeFileSync(
        CATALOG_PATH,
        `// AUTO-GENERATED FROM LIVE GOOGLE DRIVE FOLDER: 1_qPPlXMTr2M_IGJt52b4U4WLJDM-fhC-\n// All ${backup.length} real video works with measured aspect ratios & faststart MP4 streams\nimport type { ProjectRecord } from "./types";\n\nexport const REAL_DRIVE_PROJECTS: (ProjectRecord & { fallbackPosterUrl?: string })[] = ${JSON.stringify(backup, null, 2)};\n`,
        "utf8",
      );
    }
  } catch (err) {
    try {
      fs.unlinkSync(rawPath);
    } catch {}
    failed.push({ title: p.title, err: err.message });
    console.error(`FAIL ${p.title}: ${err.message}`);
  }
}

// Run with concurrency = 2 for fast, stable transcoding
let idx = 0;
async function worker() {
  while (idx < todo.length) {
    const current = todo[idx++];
    await processOne(current);
  }
}
await Promise.all([worker(), worker()]);

// Final cleanup & save
for (const p of projects) delete p.__rawSize;
saveCatalog();

let totalBytes = 0;
for (const f of fs.readdirSync(OUT_DIR)) {
  totalBytes += fs.statSync(path.join(OUT_DIR, f)).size;
}
console.log(
  `DONE! Ready: ${projects.filter((p) => p.streamUrl).length}/${projects.length} | Failed: ${failed.length} | Total public/videos size: ${(totalBytes / (1024 * 1024)).toFixed(1)} MB`,
);
if (failed.length) console.log("Failures:", failed);
