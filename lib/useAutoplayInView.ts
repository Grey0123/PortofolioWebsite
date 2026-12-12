"use client";

// Plays a muted background <video> only while it can actually be seen.
//
// A looping video keeps the decoder (and on laptops, often the GPU) busy every
// frame, even when it's scrolled far out of view or the tab is in the
// background. Browsers throttle some of that, but not reliably, so we pause it
// ourselves on two signals:
//   • IntersectionObserver — the element left the viewport
//   • visibilitychange    — the whole tab was hidden
// and resume when both say "visible" again.
//
// `enabled` lets the caller hold playback off entirely (e.g. until the source
// has been attached, or for reduced-motion users).

import { useEffect, type RefObject } from "react";

export function useAutoplayInView(
  ref: RefObject<HTMLVideoElement>,
  enabled: boolean,
) {
  useEffect(() => {
    const video = ref.current;
    if (!video || !enabled) return;

    let inView = false;

    const sync = () => {
      if (inView && document.visibilityState === "visible") {
        // play() returns a promise that rejects when autoplay is refused —
        // e.g. iOS Low Power Mode blocks even muted autoplay. That's fine:
        // the poster stays up, so swallow the error instead of logging noise.
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    // Older browsers without IntersectionObserver: treat as always in view.
    if (typeof IntersectionObserver === "undefined") {
      inView = true;
      sync();
      document.addEventListener("visibilitychange", sync);
      return () => document.removeEventListener("visibilitychange", sync);
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        sync();
      },
      // A tiny positive threshold: a 1-px sliver at the top of the screen
      // isn't worth decoding video for.
      { threshold: 0.05 },
    );
    io.observe(video);
    document.addEventListener("visibilitychange", sync);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, [ref, enabled]);
}
