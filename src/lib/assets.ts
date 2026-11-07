/**
 * The single source of truth for media. Components never hard-code paths.
 *
 * Images are pre-sized from /assets by `pnpm images` and statically imported,
 * which gives next/image intrinsic sizes + blur placeholders for free.
 */
import stadiumWide from "@/assets/images/stadium-wide.jpg";
import stadiumTall from "@/assets/images/stadium-tall.jpg";
import football from "@/assets/images/football.jpg";
import player from "@/assets/images/player.jpg";

export const images = {
  stadiumWide,
  stadiumTall,
  football,
  player,
} as const;

export type VideoSource = { src: string; type: "video/mp4" | "video/webm" };

/**
 * PLACEHOLDER — no performance video has been supplied yet.
 *
 * When one is available, drop it in /public/video/ and list the sources here,
 * e.g. [{ src: "/video/<file>.mp4", type: "video/mp4" }]. Until then the
 * Performance section scrubs a slow zoom over its poster image instead.
 *
 * For smooth scroll-scrubbing, encode with dense keyframes and no audio:
 *   ffmpeg -i input.mov -vf "scale=1920:-2" -c:v libx264 -preset slow -crf 23 \
 *     -g 6 -keyint_min 6 -sc_threshold 0 -pix_fmt yuv420p -movflags +faststart -an out.mp4
 */
export const performanceVideo: readonly VideoSource[] | null = null;
