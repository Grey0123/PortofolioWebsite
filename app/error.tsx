"use client";
// Root error boundary — the home-page sibling of app/projects/[slug]/error.tsx.
// (Error boundaries MUST be Client Components: Next attaches a `reset()`
// callback and re-renders on the client, which a server component can't do.)
//
// When does a visitor actually see this? Rarely, by design. lib/api.ts now
// THROWS when the backend fails at runtime, and for a page that's already in
// the ISR cache that throw is invisible: Next keeps serving the last good copy
// and retries in the background. This screen only appears when there is NO
// good copy to fall back on — e.g. the first request after a deploy whose
// build couldn't reach the API, while the API is still down.
//
// Without this file that case would show Next's bare "Application error: a
// server-side exception has occurred", which tells nobody anything.

import { useEffect } from "react";
import { FaRedo } from "react-icons/fa";

export default function HomeError({
  error,
  reset,
}: {
  // `digest` matches the visitor's error to the full stack trace in the Vercel
  // function logs; the message itself is stripped from production bundles.
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[home] render failed:", error);
  }, [error]);

  return (
    <main className="relative flex min-h-screen items-center justify-center px-6">
      <div className="max-w-md text-center">
        <p className="text-[11px] uppercase tracking-[0.3em] text-white/40">
          Something went wrong
        </p>
        <h1 className="mt-4 text-3xl font-semibold md:text-4xl">
          The site is waking up
        </h1>
        <p className="mt-4 text-muted">
          The content server sleeps when nobody visits and takes up to a minute
          to start. Give it a moment and try again.
        </p>

        {error.digest && (
          <p className="mt-4 font-mono text-[11px] text-white/30">
            ref: {error.digest}
          </p>
        )}

        <div className="mt-8 flex justify-center">
          {/* reset() re-renders the segment. For a cold start that's usually
              all it takes — the failed attempt already woke the server. */}
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            <FaRedo className="text-xs" />
            Try again
          </button>
        </div>
      </div>
    </main>
  );
}
