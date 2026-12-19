/**
 * OPTIONAL TRACK B1 HELPER — Convert Google Drive .MOV files (98–267 MB) into
 * instant-start faststart H.264 MP4s hosted on Cloudinary for 100% native
 * mobile playback with zero Google Drive UI overlays.
 *
 * Usage:
 *   1. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET in .env.local
 *   2. Run: node scripts/optimize_and_upload.mjs
 *
 * Note: Uploads BEST OF WORKS first (5 featured videos) and prints the exact
 * `streamUrl` values to paste into src/lib/drive-catalog.ts.
 */
import { v2 as cloudinary } from "cloudinary";

const BEST_OF_WORKS = [
  { id: "17e6MVahADBNs1Dz4tS6d6wtzorXL2SOY", title: "Fast Paced Event Edit" },
  { id: "1jOgydusm0S5KsbKKxqXJtLblTwQKte7o", title: "Slow Paced Event Edit" },
  { id: "1LNkyJnYdnx7bdYlMzM9Ulxq8REeJabb3", title: "Documentary Style Edit" },
  { id: "1j9cP9d1Hg0dnaRJZGYJDZmXxrpkPKxIv", title: "Pre Wedding Edit" },
  { id: "1zOPpizk82mQPMdqGDqQ_-B28RJ6mfFyc", title: "Catering Edit" },
];

if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
  console.error("Missing Cloudinary env vars. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET.");
  process.exit(1);
}

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

for (const item of BEST_OF_WORKS) {
  const driveUrl = `https://drive.usercontent.google.com/download?id=${item.id}&export=download&confirm=t`;
  console.log(`Uploading ${item.title}...`);
  const res = await cloudinary.uploader.upload(driveUrl, {
    resource_type: "video",
    folder: "rk-media-works/best-of-works",
    public_id: item.id,
    eager: [{ format: "mp4", quality: "auto", video_codec: "h264" }],
  });
  console.log(`✅ ${item.title} -> ${res.secure_url}`);
}
