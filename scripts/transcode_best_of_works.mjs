/**
 * Downloads the 5 BEST OF WORKS .MOV files from Google Drive into a temp folder
 * and transcodes them to web-standard, iPhone-safe faststart H.264/AAC MP4s
 * saved inside `public/videos/` (served with native HTTP 206 byte-range streaming
 * by Vercel Edge CDN).
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ffmpegPath = require("C:\\Users\\acer\\.gemini\\antigravity\\brain\\b197e324-6537-4611-b80f-e744f6f99fcf\\scratch\\tools\\node_modules\\ffmpeg-static");

const SCRATCH_DIR =
  "C:\\Users\\acer\\.gemini\\antigravity\\brain\\b197e324-6537-4611-b80f-e744f6f99fcf\\scratch\\raw_videos";
const OUT_DIR = "d:\\RK MEDIA WORKS\\public\\videos";

fs.mkdirSync(SCRATCH_DIR, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

const VIDEOS = [
  {
    id: "17e6MVahADBNs1Dz4tS6d6wtzorXL2SOY",
    file: "fast-paced-event.mp4",
    title: "Fast Paced Event Edit",
  },
  {
    id: "1jOgydusm0S5KsbKKxqXJtLblTwQKte7o",
    file: "slow-paced-event.mp4",
    title: "Slow Paced Event Edit",
  },
  {
    id: "1LNkyJnYdnx7bdYlMzM9Ulxq8REeJabb3",
    file: "documentary-style.mp4",
    title: "Documentary Style Edit",
  },
  {
    id: "1j9cP9d1Hg0dnaRJZGYJDZmXxrpkPKxIv",
    file: "pre-wedding.mp4",
    title: "Pre Wedding Edit",
  },
  {
    id: "1zOPpizk82mQPMdqGDqQ_-B28RJ6mfFyc",
    file: "catering.mp4",
    title: "Catering Edit",
  },
];

async function downloadFile(id, destPath) {
  const url = `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`;
  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${id}`);
  const arrayBuf = await res.arrayBuffer();
  fs.writeFileSync(destPath, Buffer.from(arrayBuf));
  return fs.statSync(destPath).size;
}

function checkFastStart(mp4Path) {
  const buf = fs.readFileSync(mp4Path).subarray(0, 65536);
  const moovIdx = buf.indexOf("moov");
  const mdatIdx = buf.indexOf("mdat");
  return { moovIdx, mdatIdx, faststart: moovIdx > -1 && (mdatIdx === -1 || moovIdx < mdatIdx) };
}

for (const v of VIDEOS) {
  const rawPath = path.join(SCRATCH_DIR, `${v.id}.mov`);
  const outPath = path.join(OUT_DIR, v.file);

  if (!fs.existsSync(rawPath) || fs.statSync(rawPath).size < 1024 * 1024) {
    console.log(`Downloading ${v.title}...`);
    const bytes = await downloadFile(v.id, rawPath);
    console.log(`  Downloaded ${(bytes / (1024 * 1024)).toFixed(1)} MB`);
  } else {
    console.log(`Using cached raw file for ${v.title}`);
  }

  console.log(`Transcoding ${v.title} -> ${v.file}...`);
  const args = [
    "-y",
    "-i",
    rawPath,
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
    "26",
    "-maxrate",
    "1400k",
    "-bufsize",
    "2800k",
    "-vf",
    "scale='if(gt(iw,ih),min(1280,iw),-2)':'if(gt(iw,ih),-2,min(1280,ih))'",
    "-c:a",
    "aac",
    "-b:a",
    "96k",
    "-ac",
    "2",
    "-movflags",
    "+faststart",
    outPath,
  ];
  const proc = spawnSync(ffmpegPath, args, { stdio: "pipe", encoding: "utf8" });
  if (proc.status !== 0) {
    console.error(`FAILED ${v.title}:`, proc.stderr?.slice(-500));
    process.exit(1);
  }
  const outBytes = fs.statSync(outPath).size;
  const fsCheck = checkFastStart(outPath);
  console.log(
    `  OK ${(outBytes / (1024 * 1024)).toFixed(2)} MB | faststart=${fsCheck.faststart} (moov=${fsCheck.moovIdx}, mdat=${fsCheck.mdatIdx})`,
  );
}
console.log("ALL 5 BEST OF WORKS TRANSCODED SUCCESSFULLY!");
