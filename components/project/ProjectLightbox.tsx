"use client";

// Full-screen viewer for a project screenshot.
//
// Deliberately modelled on components/PlaceLightbox.tsx — same Esc/arrow
// keys, same backdrop-click-to-close, same scroll lock. Two similar modals
// is a fair criticism, and the honest reason they're separate: the Travel
// one is built around a place name + caption and this one around alt text
// and a screenshot count. Merging them would mean a generic component with
// a prop for every difference, which is usually how a "reusable" component
// becomes harder to read than the two things it replaced. If a third one
// ever appears, that's the moment to extract.
//
// What this one adds over PlaceLightbox, and why:
//
//   FOCUS RESTORE — when the modal closes, focus returns to the thumbnail
//   that opened it. Without this, a keyboard user is dumped back at the top
//   of the document and has to tab all the way down again. It's the single
//   most commonly skipped part of a modal and the most annoying to live
//   without.
//
//   FOCUS TRAP — Tab cycles within the modal instead of wandering off into
//   the page behind it. `aria-modal` tells a screen reader the rest of the
//   page is inert, but it does nothing to the actual Tab order, so the
//   attribute alone leaves a sighted keyboard user tabbing into content
//   they can't see.

import Image from "next/image";
import { useCallback, useEffect, useRef } from "react";
import { FaChevronLeft, FaChevronRight, FaTimes } from "react-icons/fa";

import type { ApiProjectImage } from "@/lib/api";

export default function ProjectLightbox({
  images,
  index,
  onClose,
  onChange,
}: {
  images: ApiProjectImage[];
  /** Index of the visible shot, or null when closed. */
  index: number | null;
  onClose: () => void;
  onChange: (next: number) => void;
}) {
  const isOpen = index !== null;
  const total = images.length;

  const dialogRef = useRef<HTMLDivElement>(null);
  // Remembers what had focus before the modal opened, so we can hand it back.
  const restoreRef = useRef<HTMLElement | null>(null);

  // useCallback keeps the reference stable so the keyboard effect below
  // doesn't tear down and re-attach its listener on every render.
  const goRelative = useCallback(
    (delta: number) => {
      if (index === null || total === 0) return;
      // The extra `+ total` before the second modulo is what makes this wrap
      // correctly going backwards: in JS, -1 % 5 is -1, not 4.
      onChange((((index + delta) % total) + total) % total);
    },
    [index, total, onChange],
  );

  useEffect(() => {
    if (!isOpen) return;

    // Stash the trigger element before we move focus away from it.
    restoreRef.current = document.activeElement as HTMLElement | null;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Move focus into the dialog so the keys below apply immediately and a
    // screen reader announces the modal rather than staying where it was.
    dialogRef.current?.focus();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "ArrowRight") {
        goRelative(1);
        return;
      }
      if (e.key === "ArrowLeft") {
        goRelative(-1);
        return;
      }
      if (e.key !== "Tab") return;

      // ---- focus trap ----
      // Query on each keypress rather than caching: the prev/next buttons
      // only exist when there's more than one image, so a cached list would
      // go stale. This runs once per Tab press — nowhere near hot enough to
      // justify the bug that caching would introduce.
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        "button, [href], [tabindex]:not([tabindex='-1'])",
      );
      if (!focusable || focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKey);

    // Cleanup runs when isOpen flips false OR the component unmounts —
    // which is what stops the scroll lock from leaking if the user
    // navigates away with the modal open.
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
      restoreRef.current?.focus();
    };
  }, [isOpen, onClose, goRelative]);

  if (!isOpen || index === null) return null;

  const current = images[index];
  if (!current) return null;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={current.alt || `Screenshot ${index + 1} of ${total}`}
      tabIndex={-1}
      onClick={onClose}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm focus:outline-none md:p-10"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute right-4 top-4 z-10 rounded-full border border-white/20 bg-black/40 p-3 text-white transition hover:border-accent/60 hover:bg-black/60"
      >
        <FaTimes />
      </button>

      {total > 1 && (
        <>
          <button
            type="button"
            // stopPropagation, or the click bubbles to the backdrop and
            // closes the modal you were trying to page through.
            onClick={(e) => {
              e.stopPropagation();
              goRelative(-1);
            }}
            aria-label="Previous screenshot"
            className="absolute left-4 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/20 bg-black/40 p-3 text-white transition hover:border-accent/60 hover:bg-black/60 md:left-8"
          >
            <FaChevronLeft />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goRelative(1);
            }}
            aria-label="Next screenshot"
            className="absolute right-4 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/20 bg-black/40 p-3 text-white transition hover:border-accent/60 hover:bg-black/60 md:right-8"
          >
            <FaChevronRight />
          </button>
        </>
      )}

      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-full w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-ink shadow-2xl"
      >
        {/* A fixed aspect ratio stops the layout jumping while the next
            image loads. `object-contain` (not cover) because this is the
            view where you actually want to READ the screenshot — cropping a
            UI shot to fill a box defeats the point of opening it. */}
        <div className="relative aspect-[16/10] w-full bg-black">
          <Image
            src={current.image_path}
            alt={current.alt || `Screenshot ${index + 1}`}
            fill
            sizes="(max-width: 1152px) 100vw, 1152px"
            className="object-contain"
            priority
          />
        </div>

        {(current.caption || total > 1) && (
          <div className="flex items-center justify-between gap-4 border-t border-white/10 bg-card/40 px-6 py-4">
            <p className="text-sm leading-relaxed text-muted">
              {current.caption ?? current.alt}
            </p>
            {total > 1 && (
              <span className="shrink-0 font-mono text-xs text-white/40">
                {index + 1} / {total}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
