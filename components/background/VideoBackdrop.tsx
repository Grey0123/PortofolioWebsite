"use client";

// A muted, looping background video that costs nothing until it's worth it.
//
// Loading order — and why:
//   1. Server HTML contains only the POSTER (<img>, ~12 KB). It paints with the
//      first frame of the page, so the hero never flashes empty.
//   2. The <video> starts with NO src. A <video src> in server HTML would be
//      fetched immediately, competing with fonts/JS/the headline for
//      bandwidth on the most important load of the visit.
//   3. After window `load` + an idle moment, we decide whether this visitor
//      gets video at all (see `shouldSkipVideo`), pick the file for their
//      screen and browser (lib/media.ts), and only then set `src`.
//   4. The video sits at opacity 0 over the poster and fades in on its first
//      `playing` event — so a slow network just means "the still lasts
//      longer", never a black box or a spinner.
//   5. useAutoplayInView pauses it when scrolled away or the tab is hidden.
//
// Option A vs B for picking the file:
//   A) <source media="(min-width: …)"> children and let the browser choose.
//      Chrome/Firefox ignore `media` on <video><source> (only Safari honours
//      it), so phones would download the desktop file.
//   B) Choose in JS after mount (chosen): one code path for every browser,
//      and we can also skip video entirely — which <source> can't express.

import { useEffect, useRef, useState } from "react";
import { pickVideoSource, type VideoAsset } from "@/lib/media";
import { useAutoplayInView } from "@/lib/useAutoplayInView";

type NetworkInformationLike = { saveData?: boolean; effectiveType?: string };

/** Visitors who get the poster only. */
function shouldSkipVideo(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  // Network Information API: Chromium only (Safari/Firefox return undefined,
  // and simply get the video). Save-Data is an explicit "spend fewer bytes"
  // request from the user; 2G can't stream ~1 MB in any reasonable time.
  const conn = (navigator as Navigator & { connection?: NetworkInformationLike })
    .connection;
  if (conn?.saveData) return true;
  if (conn?.effectiveType && /(^|-)2g$/.test(conn.effectiveType)) return true;
  return false;
}

/** Run `fn` once the page has finished loading and the main thread is idle. */
function afterLoadAndIdle(fn: () => void): () => void {
  let cancelled = false;
  let idleId: number | undefined;
  let timeoutId: ReturnType<typeof setTimeout> | undefined;

  const schedule = () => {
    if (cancelled) return;
    if ("requestIdleCallback" in window) {
      // `timeout` caps the wait on a busy page: start within 2 s regardless.
      idleId = window.requestIdleCallback(() => !cancelled && fn(), { timeout: 2000 });
    } else {
      // Safari has no requestIdleCallback; a short delay after load is close enough.
      timeoutId = setTimeout(() => !cancelled && fn(), 300);
    }
  };

  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });

  return () => {
    cancelled = true;
    window.removeEventListener("load", schedule);
    if (idleId !== undefined) window.cancelIdleCallback(idleId);
    if (timeoutId !== undefined) clearTimeout(timeoutId);
  };
}

export default function VideoBackdrop({
  asset,
  className = "",
  objectPosition = "50% 50%",
}: {
  asset: VideoAsset;
  className?: string;
  /** CSS object-position for both poster and video (where to crop on narrow screens). */
  objectPosition?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    const cancelStart = afterLoadAndIdle(() => {
      if (shouldSkipVideo()) return;
      const video = videoRef.current;
      if (!video) return;
      setSrc(
        pickVideoSource(asset, window.innerWidth, (type) => video.canPlayType(type) !== ""),
      );
    });

    // If the visitor turns on "reduce motion" while the video runs, honour it
    // right away: drop the source (stops decoding AND any further download)
    // and fall back to the still.
    const onReduceChange = () => {
      if (!reduce.matches) return;
      const video = videoRef.current;
      if (video) {
        // Removing the src attribute alone does NOT stop a media element —
        // it keeps the resource it already loaded. load() with no src resets it.
        video.pause();
        video.removeAttribute("src");
        video.load();
      }
      setSrc(null);
      setPlaying(false);
    };
    reduce.addEventListener("change", onReduceChange);

    return () => {
      cancelStart();
      reduce.removeEventListener("change", onReduceChange);
    };
  }, [asset]);

  useAutoplayInView(videoRef, src !== null);

  const fit = { objectPosition } as const;

  return (
    <div aria-hidden className={`absolute inset-0 ${className}`}>
      {/* Plain <img>, not next/image: the poster is already a small WebP made
          for exactly this size, and next/image's optimizer would only add a
          round-trip through /_next/image for nothing. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={asset.poster}
        width={asset.width}
        height={asset.height}
        alt=""
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
        style={fit}
      />
      <video
        ref={videoRef}
        // muted + playsInline are what make autoplay legal on mobile
        // (iOS refuses to autoplay anything with sound or fullscreen-only).
        muted
        loop
        playsInline
        preload="none"
        disablePictureInPicture
        disableRemotePlayback
        tabIndex={-1}
        src={src ?? undefined}
        onPlaying={() => setPlaying(true)}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1200ms] ease-out ${
          playing ? "opacity-100" : "opacity-0"
        }`}
        style={fit}
      />
    </div>
  );
}
