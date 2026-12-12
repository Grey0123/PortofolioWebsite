// Server component — mostly static decorative layers.
//
// Bottom layer: the Blender nebula loop (<VideoBackdrop/>, a small Client
// Component). A Server Component may render a Client Component as a child;
// only VideoBackdrop's code ships to the browser, the rest of this file stays
// server-only. If HERO_VIDEO is switched off (null in lib/media.ts) the hero
// falls back to the pure-CSS aurora blobs (globals.css .aurora) it used before.
//
// A seeded starfield is rendered at build time so it matches on SSR + client
// (no hydration flicker). Because the background spans the full hero, stars
// naturally appear behind the orbit hub too — the whole hero feels like space.

import { HERO_VIDEO } from "@/lib/media";
import VideoBackdrop from "./VideoBackdrop";

const SEED_STARS = (() => {
  // LCG so stars are deterministic across renders.
  let seed = 11311;
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };

  // Two layers so the field has depth:
  //  - tinyStars: many small dim points
  //  - brightStars: fewer, larger, brighter (a few get a soft twinkle class)
  const tinyStars: { x: number; y: number; r: number; o: number }[] = [];
  for (let i = 0; i < 140; i++) {
    tinyStars.push({
      x: rand() * 100,       // percent
      y: rand() * 100,       // percent
      r: rand() * 1.1 + 0.3, // px
      o: rand() * 0.45 + 0.18,
    });
  }

  const brightStars: {
    x: number;
    y: number;
    r: number;
    o: number;
    twinkle: boolean;
  }[] = [];
  for (let i = 0; i < 36; i++) {
    brightStars.push({
      x: rand() * 100,
      y: rand() * 100,
      r: rand() * 1.6 + 1.0,
      o: rand() * 0.3 + 0.65,
      twinkle: rand() < 0.45,
    });
  }

  return { tinyStars, brightStars };
})();

export default function HeroBackground() {
  // The `maskImage` below fades the ENTIRE hero backdrop (stars, aurora,
  // grid) to transparent toward the bottom. This is what removes the seam
  // between the hero and the rest of the page: instead of the vivid aurora
  // being sliced off at the hero's edge, it tapers smoothly to nothing,
  // revealing the continuous global PageBackground underneath. A mask (which
  // subtracts opacity) is the right tool — a dark gradient overlay can only
  // ADD color, so it would dim the stars into a visible band rather than
  // blending them away.
  const fadeMask =
    "linear-gradient(to bottom, #000 0%, #000 70%, transparent 98%)";

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      style={{ maskImage: fadeMask, WebkitMaskImage: fadeMask }}
    >
      {/* NOTE: no solid base here anymore — the global <PageBackground/>
          provides the deep-space base, and we layer the hero-only flourishes
          (aurora, bright twinkling stars, grid) on top. This makes the hero
          feel like an "intensified" region of the same universe rather than
          a box with its own background. */}

      {HERO_VIDEO && (
        <>
          {/* The nebula is framed with its pillars centre-right, so on narrow
              (portrait) screens we crop toward the right to keep them in shot. */}
          <VideoBackdrop asset={HERO_VIDEO} objectPosition="62% 50%" />
          {/* Readability scrim (see .hero-scrim in globals.css): darkens the
              text side so the headline keeps WCAG AA contrast over the
              brightest frame of the loop, and leaves the orbit side vivid. */}
          <div className="hero-scrim absolute inset-0" />
        </>
      )}

      {/* Starfield — rendered at the bottom of the stack so it sits BEHIND
          the aurora blobs and the foreground content. Two layers (dim + bright)
          give a subtle parallax feel.
          Over the video they're dimmed: the render already has its own stars,
          and a second full-strength layer of flat white dots reads as noise
          (and lands on the copy). At 45% they become a faint twinkle in
          front of the nebula — which is also what sells the depth. */}
      <svg
        className={`absolute inset-0 h-full w-full ${HERO_VIDEO ? "opacity-[0.45]" : ""}`}
        preserveAspectRatio="none"
        viewBox="0 0 100 100"
      >
        {/* Dim background layer */}
        {SEED_STARS.tinyStars.map((s, i) => (
          <circle
            key={`t-${i}`}
            cx={s.x}
            cy={s.y}
            // The viewBox is 100x100 so r is in vw-ish units — scale up via
            // CSS filter? Simpler: just set r in "viewBox units" with a small
            // value. Looks right at all sizes because we `preserveAspectRatio="none"`.
            r={s.r * 0.12}
            fill="white"
            opacity={s.o}
          />
        ))}
        {/* Bright layer — some have the twinkle animation. */}
        {SEED_STARS.brightStars.map((s, i) => (
          <circle
            key={`b-${i}`}
            cx={s.x}
            cy={s.y}
            r={s.r * 0.14}
            fill="white"
            opacity={s.o}
            className={s.twinkle ? "hero-star-twinkle" : undefined}
            style={s.twinkle ? { animationDelay: `${(i % 7) * 0.6}s` } : undefined}
          />
        ))}
      </svg>

      {/* Three soft blurred blobs animate in opposite directions, creating an
          "aurora" feel. Each blob is an absolutely-positioned div with a
          radial gradient background. Sits ABOVE the stars so colors blend
          over them. */}
      {/* Only without the video: the rendered nebula already IS the colour
          field, and blurred blobs on top would just muddy it (and cost three
          90px-blur layers of GPU compositing for nothing). */}
      {!HERO_VIDEO && (
        <>
          <div className="aurora aurora-1" />
          <div className="aurora aurora-2" />
          <div className="aurora aurora-3" />
        </>
      )}

      {/* Subtle dot grid overlay — gives the hero a 'tech / infra' texture.
          Dialed down (0.08 → 0.05) now that the global background is clean
          sky: the grid is a hero-only texture note, not a page pattern. */}
      <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[length:28px_28px] [mask-image:radial-gradient(ellipse_at_center,black_50%,transparent_85%)]" />

      {/* The old bottom dark-tint fade lived here. It's gone now — the
          container-level mask (see the wrapper div above) handles the
          bottom taper cleanly, without dimming the stars into a band. */}
    </div>
  );
}
