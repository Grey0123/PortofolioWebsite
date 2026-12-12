// The tarsier astronaut — the site's mascot, pre-rendered in Blender (one
// transparent WebP per pose, see TARSIER in lib/media.ts).
//
// Works in Server AND Client Components: it is only markup (no hooks), so the
// 404 page (server) and Contact (client) can both use it.
//
// Decorative on purpose: alt="" + aria-hidden. The text next to him already
// says what he "means" ("Lost in space", "Message sent…"), so a screen reader
// announcing "tarsier holding a telescope" would only add noise.
//
// Sizing — Option A vs B:
//   A. the caller sets a CSS width: then a wide pose (float, with its tether)
//      draws a SMALLER tarsier than a narrow one at the same width.
//   B. the caller sets a `scale` of the image's pixels (chosen): every pose was
//      exported at one pixels-per-metre, so the same scale is the same-sized
//      character whatever the pose. 0.5 = the 2x asset at 1x, sharp on retina.
//
// Two wrappers on purpose: the OUTER one is the caller's (position, hide,
// transitions); the INNER one owns the zero-gravity bob. CSS has only one
// `transform` per element, so a caller's `-translate-y-1/2` and the float's
// translateY on the same element would overwrite each other.
import Image from "next/image";
import type { CSSProperties } from "react";

import { TARSIER, type TarsierPose } from "@/lib/media";

export default function Tarsier({
  pose,
  scale = 0.5,
  mobileScale,
  className = "",
  priority = false,
}: {
  pose: TarsierPose;
  /** Fraction of the image's pixel size to draw at, from the md breakpoint up. */
  scale?: number;
  /** Same, below md (phones). Defaults to `scale`. */
  mobileScale?: number;
  className?: string;
  priority?: boolean;
}) {
  if (!TARSIER) return null;
  const img = TARSIER[pose];
  const w = Math.round(img.width * scale);
  const wm = Math.round(img.width * (mobileScale ?? scale));

  // The two widths travel as CSS variables because Tailwind classes are
  // generated at build time — `md:w-[${w}px]` built from a runtime number
  // would never exist in the stylesheet.
  const vars = { "--tarsier-w": `${w}px`, "--tarsier-wm": `${wm}px` } as CSSProperties;

  return (
    <div aria-hidden className={`pointer-events-none select-none ${className}`}>
      <div style={vars} className="w-[var(--tarsier-wm)] motion-safe:animate-floatY md:w-[var(--tarsier-w)]">
        <Image
          src={img.src}
          alt=""
          width={img.width}
          height={img.height}
          sizes={`(max-width: 767px) ${wm}px, ${w}px`}
          priority={priority}
          draggable={false}
          className="h-auto w-full"
        />
      </div>
    </div>
  );
}
