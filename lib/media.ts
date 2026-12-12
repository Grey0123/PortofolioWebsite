// Pre-rendered Blender media used as page backdrops.
//
// Everything here is a plain string table, so it can be imported from Server
// and Client Components alike (same idea as lib/icons.ts).
//
// ── Versioned file names ────────────────────────────────────────────────────
// Files under /public/media are served with a one-year `immutable` cache
// header (see next.config.mjs). A browser that has seen
// hero-nebula-960-v1.mp4 will NEVER ask for it again. So a new render must get
// a NEW name (-v2, -v3, …) and this file must point at it — never overwrite a
// file in place, or returning visitors keep the old video for a year.
//
// ── Why a `null` switch ─────────────────────────────────────────────────────
// Setting HERO_VIDEO to null turns the feature off everywhere: the hero falls
// back to the CSS aurora it had before (HeroBackground checks this). One
// constant to flip if the video ever misbehaves on some device in the wild.

export type VideoVariant = {
  /** Smallest viewport width (CSS px) this variant is meant for. */
  minWidth: number;
  /** Candidate files, in order of preference. The first one the browser
   *  says it can play wins (HTMLMediaElement.canPlayType). */
  sources: { src: string; type: string }[];
};

export type VideoAsset = {
  /** Still shown immediately (server-rendered), and kept for visitors who
   *  get no video at all: reduced motion, Save-Data, 2G. Should be frame 1
   *  of the loop so the cross-fade into the moving video is invisible. */
  poster: string;
  /** Intrinsic size of the poster, used for the <img> width/height so the
   *  browser can reserve space (no layout shift). */
  width: number;
  height: number;
  /** Sorted by minWidth ascending. */
  variants: VideoVariant[];
};

// Hero backdrop: the Nebula loop (Blender, 10 s seamless, 24 fps), recoloured
// to the site palette by PortfolioKit/scripts/pk_grade.py (variant B).
//
// v1 is a PLACEHOLDER encoded from the 960×540 preview frames; the final
// 1280×720 render adds a desktop variant (minWidth 768) as -v2.
//
// MP4 before WebM — Option A vs B:
//   A) WebM/VP9 first: usually smaller at equal quality, and royalty-free.
//   B) MP4/H.264 first: plays everywhere with hardware decode (incl. older
//      iPhones, where VP9 is software-only or missing).
// Measured on this clip, Blender's H.264 came out SMALLER (0.68 MB vs 0.88 MB)
// with no visible difference behind the hero's dark scrim, so B wins on both
// counts. The WebM stays listed as a fallback for browsers without H.264
// (some Linux Chromium/Firefox builds).
export const HERO_VIDEO: VideoAsset | null = {
  poster: "/media/hero/hero-nebula-poster-v1.webp",
  width: 960,
  height: 540,
  variants: [
    {
      minWidth: 0,
      sources: [
        { src: "/media/hero/hero-nebula-960-v1.mp4", type: 'video/mp4; codecs="avc1.64001F"' },
        { src: "/media/hero/hero-nebula-960-v1.webm", type: 'video/webm; codecs="vp9"' },
      ],
    },
  ],
};

// The 3D NG emblem at the centre of the services orbit (components/hero/
// EmblemCore.tsx), rendered by PortfolioKit/scripts/pk_40_emblem.py from the
// logo redrawn as vectors, in the "obsidian" material (same family as the
// 3D icons). `front` is the still (transparent WebP, square); `sprite` is the
// drag-to-spin turntable packed by pk_41_sprite.py — frame i is the emblem
// turned i × (360 / frames) degrees, laid out left→right, top→bottom.
// Same null switch as above: null hides it and the hub shows the flat icon.
export type EmblemAsset = {
  front: string;
  sprite?: { src: string; frames: number; cols: number; rows: number };
};

export const EMBLEM: EmblemAsset | null = {
  front: "/media/emblem/emblem-front-obsidian-v1.webp",
  sprite: {
    src: "/media/emblem/emblem-spin-obsidian-v1.webp",
    frames: 72,
    cols: 9,
    rows: 8,
  },
};

// The emblem turned 28°, large, for the site-wide 404 page (app/not-found.tsx).
export const EMBLEM_404: string | null = "/media/emblem/emblem-404-obsidian-v1.webp";

// The tarsier astronaut, the site's mascot (Blender project Tarsier/:
// ts_04_poses.py renders, ts_05_export.py crops + compresses). One transparent
// WebP per pose, all exported at the SAME scale (480 px per metre of
// character), so <Tarsier scale={0.5}> is the same-sized tarsier in every pose;
// a wide pose (float + its tether) is simply a wider image. width/height are
// the files' real pixel sizes, which next/image needs for the aspect ratio.
// null hides every tarsier on the site.
export type TarsierPose = "wave" | "float" | "lost" | "telescope" | "thumbs";
export type PoseImage = { src: string; width: number; height: number };

export const TARSIER: Record<TarsierPose, PoseImage> | null = {
  wave: { src: "/media/tarsier/tarsier-wave-v1.webp", width: 379, height: 509 },
  float: { src: "/media/tarsier/tarsier-float-v1.webp", width: 624, height: 514 },
  lost: { src: "/media/tarsier/tarsier-lost-v1.webp", width: 445, height: 508 },
  telescope: { src: "/media/tarsier/tarsier-telescope-v1.webp", width: 414, height: 551 },
  thumbs: { src: "/media/tarsier/tarsier-thumbs-v1.webp", width: 379, height: 512 },
};

// The nebula you land in after falling into the black hole
// (components/background/BlackHoleContact.tsx, NEBULA_ART = "blender").
// Same Blender scene as the hero, but UNGRADED — Nebula.blend's own Hubble
// palette, comet included — so the easter egg feels like a different place.
//
// Unlike HERO_VIDEO this is ONE file, not a source list, because it's never
// shown by a <video> tag: the canvas reads frames from a hidden <video> with
// drawImage. MP4/H.264 only — on this clip Blender's VP9 came out bigger
// (1.53 MB vs 0.99 MB at the same quality step) and every browser that can
// run the canvas scene can decode H.264.
// `still` is frame 1 of the loop: drawn until the video has a frame, and all
// that Save-Data / 2G visitors get. null turns the Blender nebula off and
// the painted plates come back.
export type FilmAsset = {
  still: string;
  video: string | null;
  width: number;
  height: number;
  /** Horizontal focus, 0–1, like CSS `object-position: X% 50%`. Only matters
   *  when the screen is narrower than 16:9 and the sides get cropped. */
  focusX: number;
};

export const EASTER_NEBULA: FilmAsset | null = {
  still: "/media/easter/nebula-still-960-v1.webp",
  video: "/media/easter/nebula-loop-960-v1.mp4",
  width: 960,
  height: 540,
  // The young star cluster sits right of centre (~64% across) for most of
  // the loop. 0.6 keeps it AND the tall central pillar on a portrait phone;
  // a centred crop (0.5) cut the cluster off at the right edge.
  focusX: 0.6,
};

/** Pick the source to load for this viewport + browser, or null if none can play. */
export function pickVideoSource(
  asset: VideoAsset,
  viewportWidth: number,
  canPlay: (type: string) => boolean,
): string | null {
  // Largest variant whose breakpoint fits. Uses CSS pixels on purpose: a
  // phone with DPR 3 is still a small screen on a (probably) metered link,
  // and a soft-focus nebula hides upscaling well.
  const variant =
    [...asset.variants].reverse().find((v) => viewportWidth >= v.minWidth) ??
    asset.variants[0];
  return variant?.sources.find((s) => canPlay(s.type))?.src ?? null;
}
