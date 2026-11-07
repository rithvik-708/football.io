// One-off source-image optimizer.
// Reads the raw originals in /assets and writes web-sized, EXIF-stripped
// copies to /src/assets/images. next/image then handles responsive
// AVIF/WebP delivery and blur placeholders from the static imports.
//
// Usage: pnpm images
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(root, "assets");
const OUT = path.join(root, "src", "assets", "images");

/** source file -> output name + longest edge */
const JOBS = [
  { src: "Stadium-2.jpg", out: "stadium-wide.jpg", max: 2880 },
  { src: "Stadium-1.jpg", out: "stadium-tall.jpg", max: 2880 },
  { src: "football.jpg", out: "football.jpg", max: 2880 },
  { src: "player-1.jpg", out: "player.jpg", max: 2400 },
];

await mkdir(OUT, { recursive: true });

for (const job of JOBS) {
  const input = sharp(path.join(SRC, job.src), { limitInputPixels: 2e8 }).rotate();
  const info = await input
    .resize({ width: job.max, height: job.max, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true, progressive: true })
    .toFile(path.join(OUT, job.out));
  console.log(`${job.src} -> ${job.out}  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)} KB`);
}
