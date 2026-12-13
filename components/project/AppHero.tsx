// The landing-page hero for `layout = "app"` projects.
//
// The repo-style hero next door is built around the CODE (breadcrumb, stars,
// language bar). For an app people use, the first question is "what does it
// look like?", so this hero leads with the product: a Blender render of the
// real app on a device, floating over the same aurora the repo hero uses.
//
// Server Component — nothing here needs the browser. The only motion is a CSS
// float (`motion-safe:`), and CSS animations need no JavaScript at all.
//
// ── WHY `hero_image` IS SEPARATE FROM `image` ─────────────────────────
// `image` is the card cover: a flat 4:3 picture with its own background,
// because a card is a rectangle. The hero wants the device with NO
// background (transparent WebP) so the page's aurora shows around it. Same
// render, two exports (see PortfolioKit/scripts/pk_63_web.py). Falling back
// to `image` keeps the hero filled if only a cover exists.

import Image from "next/image";
import { FaGithub, FaLock, FaStar } from "react-icons/fa";

import type { Category } from "@/lib/works";

export default function AppHero({
  title,
  description,
  year,
  featured,
  category,
  topics,
  heroImage,
  demoUrl,
  github,
}: {
  title: string;
  description: string;
  year: number;
  featured: boolean;
  category: Category;
  topics: string[];
  heroImage: string | null;
  demoUrl: string | null;
  github: string | null;
}) {
  return (
    <section className="relative py-10 sm:py-14">
      {/* Same aurora as the repo hero (and the same pointer-events note). */}
      <div
        className="pointer-events-none absolute -left-[14%] -top-1/2 h-[190%] w-[44%] rounded-full opacity-[0.22] blur-[110px] motion-safe:animate-auroraDrift"
        style={{
          background:
            "radial-gradient(circle, var(--project-accent) 0%, transparent 65%)",
        }}
        aria-hidden="true"
      />

      <div className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-6">
        <div className="order-2 lg:order-1">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-[5px] font-mono text-[11px] uppercase tracking-[0.1em] text-white"
              style={{ backgroundColor: category.color }}
            >
              <category.Icon className="text-[10px]" aria-hidden="true" />
              {category.label}
            </span>
            <span className="font-mono text-xs text-white/40">{year}</span>
            {featured && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-2.5 py-[5px] font-mono text-[11px] uppercase tracking-[0.1em] text-accent">
                <FaStar className="text-[9px]" /> Featured
              </span>
            )}
          </div>

          <h1 className="mt-5 text-[clamp(2.3rem,5vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.035em] text-white">
            {title}
            <span className="font-serif italic text-accent">.</span>
          </h1>

          {/* The description doubles as the pitch. Larger than the repo
              hero's lead because here it IS the headline's explanation, the
              way a product page's subhead is. */}
          <p className="mt-5 max-w-[520px] text-[17px] leading-[1.7] text-muted">
            {description}
          </p>

          {/* Calls to action. A private repo gets a quiet, non-clickable note
              rather than no mention at all: "where's the code?" is the first
              thing a technical reader looks for, and an honest "private"
              answers it — a missing button just looks like an oversight. */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            {demoUrl && (
              <a
                href={demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-[0_0_26px_rgba(255,0,79,0.34)] transition-transform hover:-translate-y-px"
              >
                Try it live <span aria-hidden="true">&nearr;</span>
              </a>
            )}
            {github ? (
              <a
                href={github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-white/[0.16] bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-white/90 transition-colors hover:border-white/35"
              >
                <FaGithub /> View source
              </a>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-lg border border-dashed border-white/[0.14] px-4 py-2.5 font-mono text-xs text-white/45">
                <FaLock className="text-[10px]" aria-hidden="true" /> Source is private
              </span>
            )}
          </div>

          {topics.length > 0 && (
            <ul className="mt-7 flex flex-wrap gap-2">
              {topics.map((topic) => (
                <li
                  key={topic}
                  className="rounded-full border px-[11px] py-1 font-mono text-[11.5px]"
                  // Same colour-mix recipe as the repo hero's chips, so a
                  // category reads the same whichever layout it's in.
                  style={{
                    color: "color-mix(in srgb, var(--project-accent) 90%, white)",
                    borderColor:
                      "color-mix(in srgb, var(--project-accent) 35%, transparent)",
                    backgroundColor:
                      "color-mix(in srgb, var(--project-accent) 10%, transparent)",
                  }}
                >
                  {topic}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Device first on phones (order-1): on a narrow screen the picture
            is the fastest way to say what this is; the text follows. */}
        <div className="relative order-1 lg:order-2">
          <div
            className="pointer-events-none absolute inset-[12%] rounded-full opacity-40 blur-[80px]"
            style={{
              background:
                "radial-gradient(circle, var(--project-accent) 0%, transparent 70%)",
            }}
            aria-hidden="true"
          />
          {heroImage ? (
            <Image
              src={heroImage}
              alt={`${title} running on a device`}
              width={1600}
              height={1200}
              // The render is 4:3 at 1600 px. On a phone it spans the
              // viewport; from lg it takes ~55% of the 1200 px container.
              sizes="(max-width: 1024px) 100vw, 660px"
              className="relative h-auto w-full motion-safe:animate-floatY"
              priority
            />
          ) : (
            <div className="relative aspect-[4/3] rounded-2xl border border-dashed border-white/10" />
          )}
        </div>
      </div>
    </section>
  );
}
