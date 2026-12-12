/**
 * GET /api/keepalive — called once a day by Vercel Cron (see vercel.json).
 *
 * Why this exists: Supabase's free tier PAUSES a project after 7 days with no
 * database activity. A paused project's hostname stops resolving, FastAPI
 * answers 502 ("Name or service not known") and the site loses its content.
 * That happened in Dec 2026. One real query a day keeps the project awake.
 *
 * Why it goes through FastAPI instead of pinging Supabase directly: rule 2 in
 * CLAUDE.md (all Supabase access goes through FastAPI), and the same request
 * also wakes the Render service, which proves the whole chain works.
 *
 * Option A vs B for the scheduler:
 *   A. GitHub Actions `schedule:` — free, but GitHub disables scheduled
 *      workflows in public repos after 60 days without commits, which is
 *      exactly the kind of quiet period that let Supabase pause.
 *   B. Vercel Cron (chosen) — runs as long as the project is deployed, no
 *      repo activity needed. Hobby allows once-a-day jobs, which is plenty for
 *      a 7-day pause window.
 *
 * Why not every 10 minutes: the Render workspace's three free services share
 * 750 instance-hours a month; keeping this one awake 24/7 would starve the
 * others. Once a day costs a few minutes of uptime.
 */

import { API_BASE_URL } from "@/lib/api";

// Never cache or prerender this route — every call must really hit the API.
export const dynamic = "force-dynamic";
// Render can take ~30 s to wake; give the request room to finish.
export const maxDuration = 60;

export async function GET(request: Request) {
  // Vercel Cron sends `Authorization: Bearer <CRON_SECRET>` when the
  // CRON_SECRET env var is set on the project. Checking it stops strangers
  // from using this URL to hammer the backend. If the secret isn't set,
  // refuse everything — fail closed, not open.
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const started = Date.now();
  try {
    const res = await fetch(`${API_BASE_URL}/content`, {
      cache: "no-store",
      signal: AbortSignal.timeout(55_000),
    });
    const ms = Date.now() - started;
    // A 200 alone isn't proof: count real rows too. An empty `services` list
    // means the chain answers but the data is gone, which should show up as
    // a failed cron run in the Vercel dashboard, not as a green tick.
    let services = 0;
    if (res.ok) {
      const body = (await res.json().catch(() => null)) as {
        services?: unknown[];
      } | null;
      services = Array.isArray(body?.services) ? body.services.length : 0;
    }
    const healthy = res.ok && services > 0;
    // Log a short line either way: the Vercel function logs then show a
    // daily health record of the whole Vercel → Render → Supabase chain.
    console.log(
      `[keepalive] /content → ${res.status}, ${services} services, ${ms} ms`,
    );
    return Response.json(
      { ok: healthy, status: res.status, services, ms },
      { status: healthy ? 200 : 502 },
    );
  } catch (err) {
    const ms = Date.now() - started;
    console.error(`[keepalive] /content failed after ${ms} ms:`, err);
    return Response.json({ ok: false, error: String(err), ms }, { status: 504 });
  }
}
