// Site-wide 404 — any URL that matches no route lands here (project slugs
// keep their own, more specific app/projects/[slug]/not-found.tsx).
//
// Served with a real HTTP 404 status, so search engines don't index it as a
// page (a "not found" screen sent with 200 is a "soft 404").
//
// The 3D emblem is a pre-rendered still (PortfolioKit pk_40_emblem.py, the
// same obsidian material as the orbit hub), drifting like it's in zero
// gravity. `motion-safe:` turns the drift off for prefers-reduced-motion.
// (The tarsier astronaut's "lost" pose joins it here in a later phase.)

import Image from "next/image";
import Link from "next/link";
import { FaArrowLeft } from "react-icons/fa";
import { EMBLEM_404 } from "@/lib/media";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center px-6 py-16">
      <div className="max-w-md text-center">
        {EMBLEM_404 && (
          <div className="mx-auto mb-8 w-48 motion-safe:animate-floatY md:w-56">
            <Image
              src={EMBLEM_404}
              alt=""
              width={448}
              height={448}
              sizes="(max-width: 768px) 192px, 224px"
              priority
              className="h-auto w-full drop-shadow-[0_24px_40px_rgba(0,0,0,0.6)]"
            />
          </div>
        )}
        <p className="text-[11px] uppercase tracking-[0.3em] text-white/40">
          404
        </p>
        <h1 className="mt-4 text-3xl font-semibold md:text-4xl">
          Lost in space
        </h1>
        <p className="mt-4 text-muted">
          This page drifted out of orbit — the link may be old, or the address
          has a typo.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          <FaArrowLeft className="text-xs" />
          Back to home
        </Link>
      </div>
    </main>
  );
}
