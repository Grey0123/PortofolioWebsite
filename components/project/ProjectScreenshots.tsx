"use client";

// The screenshot gallery — a bento grid where the first shot is the hero
// and the rest stack beside it, matching the 2fr/1fr layout in the mockup.
// Clicking any shot opens it full-size in <ProjectLightbox/>.
//
// ── WHY THIS BECAME A CLIENT COMPONENT ────────────────────────────────
// It started as a Server Component, which was right until the lightbox
// arrived. Opening a specific image means holding "which index is open" in
// state, and that state has to live ABOVE all the thumbnails — so the grid
// itself has to be client-side.
//
// The alternative was keeping the grid on the server and wrapping it in a
// client component that catches clicks by event delegation, reading an index
// off a data attribute. That preserves server rendering, and it's the kind
// of clever that costs you an hour every time you come back to it. For a
// gallery of three or four images the JS saved is a rounding error.
//
// What it does NOT cost: image optimisation. `next/image` works identically
// here — the srcset and the resizing happen at build time and in the image
// pipeline, not at render time, so "use client" changes nothing about the
// bytes a visitor downloads for the actual pictures.
//
// What it DOES cost: this markup now ships as JavaScript as well as HTML.
// That's the honest trade, and it's the reason the README card and the file
// list next door stayed on the server.
//
// Note the props are plain JSON (`ApiProjectImage[]`, a string) — that's
// what lets a Server Component render this one directly. A function or a
// component in that list would fail to serialise; see the icon-registry
// gotcha in CLAUDE.md for the version of this mistake that actually bit.

import Image from "next/image";
import { useState } from "react";

import type { ApiProjectImage } from "@/lib/api";
import ProjectLightbox from "./ProjectLightbox";

export default function ProjectScreenshots({
  images,
  title,
}: {
  images: ApiProjectImage[];
  title: string;
}) {
  // null = closed. Storing the INDEX rather than a boolean + the image means
  // the lightbox can page forward and back without the two pieces of state
  // ever disagreeing about which shot is showing.
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (images.length === 0) return null;

  const single = images.length === 1;
  const [hero, ...rest] = images;

  return (
    <>
      {single ? (
        <figure className="m-0">
          <Shot
            image={hero}
            index={0}
            title={title}
            onOpen={setOpenIndex}
            className="aspect-video"
            priority
          />
          <Caption image={hero} />
        </figure>
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-[2fr_1fr]">
          {/* The hero spans as many rows as there are side images, so the
              left column always matches the right column's height. The
              mockup hard-codes `row-span-2`; deriving it means the layout
              doesn't break at 2 screenshots or at 5. Tailwind can't generate
              `row-span-${n}` from a variable — it scans source for literal
              class names at build time — so this is a legitimate inline
              style rather than a shortcut. */}
          <figure
            className="m-0 min-h-[300px]"
            style={{ gridRow: `span ${Math.max(1, rest.length)}` }}
          >
            <Shot
              image={hero}
              index={0}
              title={title}
              onOpen={setOpenIndex}
              className="h-full min-h-[300px]"
              priority
            />
            <Caption image={hero} />
          </figure>

          {rest.map((image, i) => (
            <figure key={image.image_path} className="m-0">
              <Shot
                image={image}
                // +1 because `rest` is the array minus the hero, but the
                // lightbox pages through the FULL list.
                index={i + 1}
                title={title}
                onOpen={setOpenIndex}
                className="aspect-[4/3]"
              />
              <Caption image={image} />
            </figure>
          ))}
        </div>
      )}

      <ProjectLightbox
        images={images}
        index={openIndex}
        onClose={() => setOpenIndex(null)}
        onChange={setOpenIndex}
      />
    </>
  );
}

function Shot({
  image,
  index,
  title,
  className,
  onOpen,
  priority = false,
}: {
  image: ApiProjectImage;
  index: number;
  title: string;
  className: string;
  onOpen: (index: number) => void;
  priority?: boolean;
}) {
  return (
    // A real <button>, not a div with onClick. That one choice gets keyboard
    // activation (Enter and Space), focus ring, and correct screen-reader
    // semantics for free — all of which you'd otherwise have to hand-build
    // with tabIndex, a keydown handler, and role="button", and would
    // probably get subtly wrong.
    <button
      type="button"
      onClick={() => onOpen(index)}
      aria-label={`Open ${image.alt || `${title} screenshot`} full size`}
      className={`group relative block w-full overflow-hidden rounded-xl border border-white/10 bg-white/[0.02] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink ${className}`}
    >
      <Image
        src={image.image_path}
        // Falling back to the project title keeps alt from ever being empty.
        // An <img> with no alt is announced by screen readers as its
        // filename, which is worse than a generic description.
        alt={image.alt || `${title} screenshot`}
        fill
        // Tells next/image how wide this actually renders so it picks a
        // sensible source width. Without it Next assumes 100vw and ships a
        // much larger file than the slot needs.
        sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 560px"
        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        priority={priority}
      />

      {/* Hover affordance. Without something like this the images look
          decorative and nobody discovers they're clickable. */}
      <span
        className="pointer-events-none absolute inset-0 flex items-end justify-end bg-gradient-to-t from-black/50 to-transparent p-3 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
        aria-hidden="true"
      >
        <span className="rounded-md bg-black/60 px-2 py-1 font-mono text-[10.5px] text-white/90">
          View full size
        </span>
      </span>
    </button>
  );
}

function Caption({ image }: { image: ApiProjectImage }) {
  if (!image.caption) return null;
  return (
    <figcaption className="mt-2 font-mono text-[11.5px] leading-relaxed text-white/40">
      {image.caption}
    </figcaption>
  );
}
