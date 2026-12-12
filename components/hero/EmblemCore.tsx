"use client";
/**
 * <EmblemCore /> — the 3D NG emblem (rendered in Blender) at the centre of
 * the services orbit. Drag it to spin it; left alone it sways gently.
 *
 * How the "3D" works without any 3D library: PortfolioKit rendered the
 * emblem from 72 angles (every 5°) and packed them into ONE sprite sheet
 * (pk_40_emblem.py → pk_41_sprite.py). Spinning = showing a different cell
 * of that sheet via CSS background-position. No WebGL, no per-frame image
 * decoding, and it keeps the Cycles lighting (clear coat, red rim) that a
 * real-time renderer on a phone couldn't match.
 *
 * Loading order (same philosophy as VideoBackdrop):
 *   1. The front still (one ~15 KB WebP via next/image) renders right away.
 *   2. The sheet (~300 KB) is fetched only once the page has loaded, the
 *      browser is idle and the emblem is actually on screen. Save-Data / 2G
 *      visitors only get it if they start dragging.
 *   3. When it has decoded, the sheet replaces the still. Frame 0 and the
 *      still come from the same crop, so the swap is invisible.
 *
 * Motion:
 *   idle   — sways ±28° around the front (never shows the mirrored back on
 *            its own: a logo should read as itself).
 *   drag   — follows the pointer horizontally, full 360°.
 *   coast  — after release, keeps the throw's speed and slows down.
 *   return — eases back to the nearest front view, then idles again.
 *   prefers-reduced-motion: no idle sway and no coasting; dragging (which
 *   the visitor starts themselves) still works and stays where they leave it.
 *
 * Click vs drag: the emblem sits inside the hub BUTTON that opens the
 * service selector. A press that moves less than 6 px is a click and passes
 * through; anything more is a drag, and the click that follows is swallowed.
 *
 * Performance: the animation loop runs only while the emblem is visible and
 * the tab is in front, and writes one style property per frame (no React
 * re-render per frame).
 */
import Image from "next/image";
import { useEffect, useRef, useState, type RefObject } from "react";
import { EMBLEM } from "@/lib/media";

const DRAG_THRESHOLD_PX = 6;
const DEG_PER_PX = 1.6;        // drag sensitivity: ~110 px of travel = a half turn
const SWAY_DEG = 28;
const SWAY_PERIOD_S = 9;
const RETURN_DELAY_S = 1.4;    // pause after a throw before easing back to the front

type Mode = "idle" | "drag" | "coast" | "return";

function wantsReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function onSlowConnection() {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return Boolean(c?.saveData) || /(^|-)2g$/.test(c?.effectiveType ?? "");
}

export default function EmblemCore({
  className = "",
  keyboardTarget,
}: {
  className?: string;
  /** Focusable element (the hub button) whose ←/→ keys turn the emblem. */
  keyboardTarget?: RefObject<HTMLElement>;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [sheetReady, setSheetReady] = useState(false);
  // Set by a drag, read (and cleared) by the click that follows it.
  const swallowClick = useRef(false);
  const requestSheet = useRef<() => void>(() => {});

  const sprite = EMBLEM?.sprite;

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || !sprite) return;

    /* ---------- loading the sheet ---------- */
    let loading = false;
    requestSheet.current = () => {
      if (loading) return;
      loading = true;
      const img = new window.Image();
      img.src = sprite.src;
      img.decode().then(() => setSheetReady(true)).catch(() => { loading = false; });
    };

    let visible = false;
    let pageLoaded = document.readyState === "complete";
    let idleDone = false;
    const maybeLoad = () => {
      if (visible && pageLoaded && idleDone && !onSlowConnection()) requestSheet.current();
    };
    const afterIdle = () => {
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      if (ric) ric(() => { idleDone = true; maybeLoad(); }, { timeout: 2500 });
      else setTimeout(() => { idleDone = true; maybeLoad(); }, 400);
    };
    const onLoad = () => { pageLoaded = true; afterIdle(); };
    if (pageLoaded) afterIdle(); else window.addEventListener("load", onLoad, { once: true });

    /* ---------- animation state (refs, not React state) ---------- */
    let mode: Mode = "idle";
    let angle = 0;              // degrees; 0 = front
    let velocity = 0;           // deg/s, for coasting
    let swayT = 0;              // seconds of idle time, drives the sway
    let restT = 0;              // seconds since the throw slowed down
    let reduced = wantsReducedMotion();
    let lastFrame = -1;

    const step = 360 / sprite.frames;
    const paint = () => {
      const el = sheetRef.current;
      if (!el) return;
      const i = ((Math.round(angle / step) % sprite.frames) + sprite.frames) % sprite.frames;
      if (i === lastFrame) return;
      lastFrame = i;
      const col = i % sprite.cols;
      const row = Math.floor(i / sprite.cols);
      // With background-size = cols×100% / rows×100%, cell c sits at c/(cols-1).
      el.style.backgroundPosition = `${(col / (sprite.cols - 1)) * 100}% ${(row / (sprite.rows - 1)) * 100}%`;
    };

    let raf = 0;
    let prev = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, prev ? (now - prev) / 1000 : 0);
      prev = now;
      if (mode === "idle" && !reduced) {
        swayT += dt;
        const target = SWAY_DEG * Math.sin((2 * Math.PI * swayT) / SWAY_PERIOD_S);
        angle += (target - angle) * Math.min(1, dt * 3);   // follow, so entering idle never jumps
      } else if (mode === "coast") {
        angle += velocity * dt;
        velocity *= Math.exp(-dt * 2.4);
        if (Math.abs(velocity) < 25) {
          restT += dt;
          if (restT > RETURN_DELAY_S) mode = "return";
        }
      } else if (mode === "return") {
        const front = Math.round(angle / 360) * 360;
        angle += (front - angle) * Math.min(1, dt * 2.5);
        if (Math.abs(front - angle) < 0.5) {
          angle = 0;
          swayT = 0;
          mode = "idle";
        }
      }
      paint();
      raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!raf) { prev = 0; raf = requestAnimationFrame(tick); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const sync = () => (visible && document.visibilityState === "visible" ? start() : stop());

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      maybeLoad();
      sync();
    });
    io.observe(wrap);
    document.addEventListener("visibilitychange", sync);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMq = () => { reduced = mq.matches; };
    mq.addEventListener("change", onMq);

    /* ---------- pointer: drag to spin ---------- */
    let downX = 0;
    let downAngle = 0;
    let lastX = 0;
    let lastT = 0;
    let pressed = false;
    const onDown = (e: PointerEvent) => {
      requestSheet.current();          // slow-connection visitors: load on first touch
      pressed = true;
      downX = lastX = e.clientX;
      lastT = performance.now();
      downAngle = angle;
      swallowClick.current = false;
    };
    const onMove = (e: PointerEvent) => {
      if (!pressed) return;
      const dx = e.clientX - downX;
      if (mode !== "drag") {
        if (Math.abs(dx) < DRAG_THRESHOLD_PX) return;
        mode = "drag";
        swallowClick.current = true;
        // Keep receiving moves when the finger leaves the small emblem.
        // Can throw for pointers the browser doesn't consider active; the
        // drag still works without capture, it just ends at the edge.
        try { wrap.setPointerCapture(e.pointerId); } catch { /* no capture */ }
      }
      const now = performance.now();
      const inst = ((e.clientX - lastX) * DEG_PER_PX) / Math.max(0.008, (now - lastT) / 1000);
      velocity = velocity * 0.7 + inst * 0.3;       // smoothed throw speed
      lastX = e.clientX;
      lastT = now;
      angle = downAngle + dx * DEG_PER_PX;
    };
    const onUp = () => {
      if (!pressed) return;
      pressed = false;
      if (mode !== "drag") return;
      restT = 0;
      if (reduced) { velocity = 0; mode = "coast"; restT = -Infinity; }  // hold where left
      else mode = "coast";
    };
    wrap.addEventListener("pointerdown", onDown);
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerup", onUp);
    wrap.addEventListener("pointercancel", onUp);

    /* ---------- keyboard: ←/→ on the hub button ---------- */
    const keyEl = keyboardTarget?.current;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      requestSheet.current();
      angle += e.key === "ArrowRight" ? 15 : -15;
      velocity = 0;
      restT = reduced ? -Infinity : 0;
      mode = "coast";
    };
    keyEl?.addEventListener("keydown", onKey);

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("load", onLoad);
      mq.removeEventListener("change", onMq);
      wrap.removeEventListener("pointerdown", onDown);
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerup", onUp);
      wrap.removeEventListener("pointercancel", onUp);
      keyEl?.removeEventListener("keydown", onKey);
    };
  }, [sprite, keyboardTarget]);

  if (!EMBLEM) return null;
  return (
    <div
      ref={wrapRef}
      // pan-y: a vertical swipe still scrolls the page on phones; only
      // horizontal movement spins the emblem.
      style={{ touchAction: "pan-y" }}
      className={`relative select-none ${sprite ? "pointer-events-auto cursor-grab active:cursor-grabbing" : "pointer-events-none"} ${className}`}
      onClickCapture={(e) => {
        if (swallowClick.current) {
          swallowClick.current = false;
          e.stopPropagation();
          e.preventDefault();
        }
      }}
    >
      <Image
        src={EMBLEM.front}
        alt=""                      // decorative: the hub button has the label
        fill
        sizes="(max-width: 640px) 64px, 112px"
        draggable={false}
        className={`pointer-events-none object-contain transition-opacity duration-300 ${sheetReady ? "opacity-0" : "opacity-100"}`}
      />
      {sprite && sheetReady && (
        <div
          ref={sheetRef}
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `url(${sprite.src})`,
            backgroundSize: `${sprite.cols * 100}% ${sprite.rows * 100}%`,
            backgroundPosition: "0% 0%",
            backgroundRepeat: "no-repeat",
          }}
        />
      )}
    </div>
  );
}
