/**
 * 3D icon map — react-icons name → pre-rendered Blender icon (WebP, 512 px).
 *
 * The flat icons (lib/icons.ts) stay the source of truth: the database still
 * stores "FaDatabase", and this file only says "for that name there is also
 * a 3D render". Anything not listed here falls back to the flat icon, so a
 * new service with a new icon never breaks — it just shows flat until a 3D
 * version is rendered.
 *
 * Option A vs B for wiring this up:
 *   A. A new `icon_image` column in Supabase (+ API model, + TS type, + a
 *      migration). Flexible per row, but three layers change for what is
 *      really a property of the ICON, not of the service.
 *   B. (chosen) A code-side map keyed by the icon name. No migration, works
 *      in Server and Client Components alike (it's only strings), and the DB
 *      stays the single place that says WHICH icon a row uses (CLAUDE.md
 *      rule 3: the database owns content, the code owns presentation).
 *
 * Where the files come from: C:\Github\Blender_Project\PortfolioKit
 * (pk_30_icons_svg.mjs → pk_31_icons.py → pk_32_icons_pack.py). The glyphs
 * are the same Font Awesome paths react-icons draws, extruded and lit with
 * the site's studio rig (white key, #ff004f rim, periwinkle fill).
 * Font Awesome Free icons: CC BY 4.0.
 *
 * Naming rule (same as lib/media.ts): files in /public/media are cached as
 * immutable for a year, so a re-render gets a NEW name (-v2), never an
 * overwrite of -v1.
 */

/**
 * Which rendered set the site shows. Both sets are in /public/media/icons/,
 * so switching is this one line (then redeploy):
 *   "obsidian" — glossy black with the logo's red on the edges (chosen Dec 2026)
 *   "pearl"    — pale lavender ceramic, brighter and calmer
 * ~200 KB for the spare set in the repo is the price of a no-render switch;
 * visitors never download it, because nothing references it.
 */
const ICON_LOOK: "obsidian" | "pearl" = "obsidian";

const V = "v1";

const NAMES = [
  "FaDatabase",
  "FaRobot",
  "FaMicroscope",
  "FaCode",
  "FaMobileAlt",
  "FaGamepad",
  "FaBrain",
  "FaChartLine",
  "FaCube",
] as const;

const ICONS_3D: Record<string, string> = Object.fromEntries(
  NAMES.map((n) => [n, `/media/icons/${ICON_LOOK}/${n}-${V}.webp`]),
);

/** Path of the 3D render for a react-icons name, or null → use the flat icon. */
export function getIcon3D(name: string): string | null {
  return ICONS_3D[name] ?? null;
}
