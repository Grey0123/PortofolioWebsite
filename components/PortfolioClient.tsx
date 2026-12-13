// Client half of the Portfolio section. Owns the filter state and renders
// the cards. The Server Component wrapper (components/Portfolio.tsx) is
// the one that fetches from Supabase and hands us the `works` prop — that
// way Supabase credentials and the fetch itself never ship to the browser.
"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import { FaArrowRight, FaExternalLinkAlt, FaGithub, FaStar } from "react-icons/fa";
import type { IconType } from "react-icons";

import Tarsier from "./Tarsier";
import type { ApiCategory } from "@/lib/api";
import {
  FALLBACK_CATEGORIES,
  getCategory,
  toCategory,
  type Category,
  type FilterId,
  type Work,
} from "@/lib/works";

/* =========================================================================
 * <PortfolioClient /> — filter UI + grid
 * =========================================================================
 * Receives the full list of works from the server and handles:
 *   - active category filter (local state)
 *   - animated grid reflow when the filter changes
 *   - per-category counts
 *   - empty state when a filter matches nothing
 *
 * Pure presentation — knows nothing about Supabase or network.
 * ========================================================================= */
export default function PortfolioClient({
  works,
  categories: apiCategories,
}: {
  works: Work[];
  categories: ApiCategory[];
}) {
  const [active, setActive] = useState<FilterId>("all");

  // Resolve the wire-format categories (icon as a string name) into the UI
  // view-model (icon as a react-icons component) HERE, in the client bundle.
  // This is the right side of the Server→Client boundary to call getIcon()
  // on — the component functions never have to be serialized. Falls back to
  // the built-in list when the API returned nothing (DB not migrated, or
  // backend unreachable) so the filter bar never collapses to just "All".
  const categories = useMemo<Category[]>(
    () =>
      apiCategories.length > 0 ? apiCategories.map(toCategory) : FALLBACK_CATEGORIES,
    [apiCategories]
  );

  // Per-category counts — shown as a subscript on each chip so the user
  // can tell at a glance how many projects live under each filter. Built
  // dynamically from the (DB-driven) category list rather than a hardcoded
  // record, so a new category automatically gets its own counter.
  const counts = useMemo(() => {
    const map: Record<FilterId, number> = { all: works.length };
    for (const c of categories) map[c.id] = 0;
    for (const w of works) map[w.category] = (map[w.category] ?? 0) + 1;
    return map;
  }, [works, categories]);

  // Filtered list of works. Memoized so we don't reallocate on unrelated
  // re-renders.
  const visible = useMemo(
    () => (active === "all" ? works : works.filter((w) => w.category === active)),
    [active, works]
  );

  return (
    <>
      {/* Section heading + live counter */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-4xl font-semibold md:text-6xl">My Work</h2>
          <p className="mt-4 max-w-2xl text-muted">
            Projects from work and from my own time: data, automation, AI,
            web and apps. Filter by category or browse everything.
          </p>
        </div>

        <p className="text-sm uppercase tracking-[0.3em] text-muted">
          <span className="text-accent">●</span>{" "}
          {works.length} project{works.length === 1 ? "" : "s"}
        </p>
      </div>

      {/* ---------- Filter pills ---------- */}
      <FilterBar
        active={active}
        onChange={setActive}
        counts={counts}
        categories={categories}
      />

      {/* ---------- Grid ----------
          LayoutGroup lets cards animate into their new positions smoothly
          when the filter changes (instead of snapping).

          NOTE: AnimatePresence here uses the default "sync" mode (no `mode`
          prop). We previously had `mode="popLayout"`, but combined with
          LayoutGroup it could leave items stranded at opacity 0 when the
          user toggled filters back-and-forth quickly: the framework still
          considered the prior exit "in progress" when the same item
          reappeared, and never re-ran the initial→animate transition.
          Sync mode renders new items immediately and animates exits in
          place, which is more robust here. */}
      <LayoutGroup>
        <motion.div
          layout
          className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence>
            {visible.map((work) => (
              <WorkCard
                key={work.title}
                work={work}
                category={getCategory(work.category, categories)}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      </LayoutGroup>

      {/* ---------- Empty state ---------- */}
      {visible.length === 0 && (
        <div className="mt-16 rounded-2xl border border-white/10 bg-white/[0.02] px-8 py-12 text-center text-muted">
          {/* The tarsier scanning the sky for projects — same pose whether
              the whole list is empty or one category is. */}
          <Tarsier pose="telescope" scale={0.36} mobileScale={0.3} className="mx-auto mb-6 w-fit" />
          {/* This text is read by VISITORS, not by you. The old copy ("add a
              row to `works` in Supabase") was a developer note that went live
              when the backend was down. Data problems belong in the server
              logs (lib/api.ts logs every failure); the page stays polite. */}
          <p className="text-lg">
            {works.length === 0
              ? "Projects are on their way — check back soon, or say hi below."
              : `Nothing here yet — new ${getCategory(active, categories).label} work is on the way.`}
          </p>
          {works.length > 0 && (
            <button
              onClick={() => setActive("all")}
              className="mt-4 text-sm text-accent hover:underline"
            >
              Show all projects
            </button>
          )}
        </div>
      )}
    </>
  );
}

/* =========================================================================
 * <FilterBar /> — the chip row
 * ========================================================================= */
function FilterBar({
  active,
  onChange,
  counts,
  categories,
}: {
  active: FilterId;
  onChange: (id: FilterId) => void;
  counts: Record<FilterId, number>;
  categories: Category[];
}) {
  return (
    <div
      role="tablist"
      aria-label="Filter projects by category"
      className="mt-10 flex flex-wrap gap-2"
    >
      <FilterChip
        id="all"
        label="All"
        count={counts.all}
        active={active === "all"}
        onClick={() => onChange("all")}
      />
      {categories.map((c) => (
        <FilterChip
          key={c.id}
          id={c.id}
          label={c.label}
          count={counts[c.id]}
          color={c.color}
          Icon={c.Icon}
          active={active === c.id}
          onClick={() => onChange(c.id)}
        />
      ))}
    </div>
  );
}

function FilterChip({
  id,
  label,
  count,
  active,
  onClick,
  color,
  Icon,
}: {
  id: FilterId;
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
  color?: string;
  Icon?: IconType;
}) {
  // Zero-count chips aren't disabled — we let the user click them so they
  // see the empty state and understand the category exists.
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      aria-controls="portfolio-grid"
      data-filter={id}
      onClick={onClick}
      className={`group inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-all ${
        active
          ? "border-transparent text-white shadow-[0_0_24px_rgba(255,0,79,0.25)]"
          : "border-white/10 bg-white/[0.03] text-muted hover:border-white/25 hover:bg-white/[0.06] hover:text-white"
      }`}
      style={active ? { backgroundColor: color ?? "#ff004f" } : undefined}
    >
      {Icon && (
        <Icon
          className={`text-xs ${active ? "text-white" : "text-white/40 group-hover:text-white/70"}`}
        />
      )}
      <span>{label}</span>
      <span
        className={`rounded-full px-1.5 text-[10px] tabular-nums ${
          active
            ? "bg-white/20 text-white"
            : count === 0
            ? "bg-white/5 text-white/30"
            : "bg-white/10 text-white/70"
        }`}
      >
        {count}
      </span>
    </button>
  );
}

/* =========================================================================
 * <WorkCard /> — single project tile
 * ========================================================================= */
function WorkCard({ work, category }: { work: Work; category: Category }) {
  const cat = category;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className={`group relative overflow-hidden rounded-2xl border bg-white/[0.02] backdrop-blur-sm transition-colors duration-300 ${
        work.featured
          ? "border-accent/30 hover:border-accent/60"
          : "border-white/10 hover:border-white/25"
      }`}
    >
      {/* Decorative glow — intensifies on hover, colored by the category. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-40"
        style={{ background: `radial-gradient(circle at 50% 0%, ${cat.color}, transparent 70%)` }}
      />

      {/* WHOLE-CARD LINK OVERLAY.
          The card already contains Live/Code links, and nesting <a> inside <a>
          is invalid HTML — browsers silently un-nest it and both links break.
          So instead of wrapping the card, we lay a single transparent link
          OVER it.

          Why an overlay rather than the usual "stretched link" trick (a real
          link on the title with `after:absolute after:inset-0`): that
          pseudo-element resolves against the nearest POSITIONED ancestor, and
          the title sits inside two absolutely-positioned wrappers. It would
          have stretched over the title strip only, not the card. Rendering the
          overlay as a direct child of the card avoids that trap entirely.

          `aria-label` carries the accessible name, since the link has no text
          of its own. The footer below sits at z-10 so its links stay clickable
          above this.

          Guard: no link at all when `slug` is missing. That happens when the
          BACKEND is out of date — its Pydantic model has no slug field, so
          response_model strips the column — and without this the card would
          link to /projects/undefined. */}
      {work.slug && (
        <Link
          href={`/projects/${work.slug}`}
          aria-label={`${work.title} — read the case study`}
          className="absolute inset-0 z-[5] rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
        />
      )}

      {/* Image / fallback */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <WorkThumbnail work={work} cat={cat} />

        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent"
        />

        <div className="absolute left-3 top-3 flex items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-white backdrop-blur-sm"
            style={{ borderColor: `${cat.color}55` }}
          >
            <cat.Icon className="text-[10px]" style={{ color: cat.color }} />
            {cat.label}
          </span>
          {work.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-accent/90 px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-white backdrop-blur-sm">
              <FaStar className="text-[9px]" /> Featured
            </span>
          )}
        </div>

        <div className="absolute right-3 top-3">
          <span className="rounded-full border border-white/10 bg-black/40 px-2.5 py-1 text-[10px] font-medium text-white/80 backdrop-blur-sm">
            {work.year}
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-5">
          <h3 className="text-lg font-semibold text-white transition-colors duration-300 group-hover:text-accent md:text-xl">
            {work.title}
          </h3>
        </div>
      </div>

      {/* Info panel */}
      <div className="flex flex-col gap-4 p-5">
        <p className="text-sm leading-relaxed text-muted">{work.description}</p>

        <div className="flex flex-wrap gap-1.5">
          {work.tech.map((t) => (
            <span
              key={t}
              className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-white/70"
            >
              {t}
            </span>
          ))}
        </div>

        {/* Footer row. `relative z-10` lifts it above the card's link overlay
            (z-5) so these links remain individually clickable — without it,
            every click here would navigate to the detail page instead of
            opening the external URL. */}
        {(work.slug || work.href || work.github) && (
          <div className="relative z-10 mt-1 flex items-center gap-3 border-t border-white/5 pt-4">
            {work.href && (
              <ActionLink href={work.href} label="Live">
                <FaExternalLinkAlt className="text-xs" />
              </ActionLink>
            )}
            {work.github && (
              <ActionLink href={work.github} label="Code">
                <FaGithub className="text-sm" />
              </ActionLink>
            )}

            {/* Visible affordance. The overlay makes the whole card clickable,
                but a card that LOOKS static gets no clicks — discoverability
                needs a cue. This is a <span>, not a second <Link>: the overlay
                above already handles the navigation and is the accessible
                name for it. A duplicate link here would make keyboard users
                tab twice to reach the same page. `ml-auto` pushes it right. */}
            {work.slug && (
              <span
                aria-hidden
                className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-white/60 transition-colors group-hover:text-accent"
              >
                Case study
                <FaArrowRight className="text-[10px] transition-transform duration-300 group-hover:translate-x-0.5" />
              </span>
            )}
          </div>
        )}
      </div>
    </motion.article>
  );
}

function WorkThumbnail({ work, cat }: { work: Work; cat: Category }) {
  if (work.image) {
    return (
      <Image
        src={work.image}
        alt={work.title}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className="object-cover transition-transform duration-700 group-hover:scale-105"
      />
    );
  }

  // Category-tinted gradient fallback for projects without a thumbnail yet.
  return (
    <div
      className="absolute inset-0 flex items-center justify-center transition-transform duration-700 group-hover:scale-105"
      style={{
        background: `
          radial-gradient(circle at 30% 20%, ${cat.color}55, transparent 60%),
          radial-gradient(circle at 70% 80%, ${cat.color}33, transparent 55%),
          linear-gradient(135deg, #141418 0%, #0a0a10 100%)
        `,
      }}
    >
      {cat.icon3d ? (
        // The 3D render is the placeholder "art" until a real screenshot
        // exists. Full opacity (unlike the flat icon's faint watermark): it
        // has its own shading, so it reads as an object, not as UI chrome.
        // 112 px CSS -> next/image serves 112/224 w copies of the 512 master.
        <Image
          src={cat.icon3d}
          alt=""
          width={112}
          height={112}
          sizes="112px"
          className="pointer-events-none h-28 w-28 drop-shadow-[0_14px_22px_rgba(0,0,0,0.55)]"
        />
      ) : (
        <cat.Icon className="text-6xl text-white/10" />
      )}
    </div>
  );
}

function ActionLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 text-xs font-medium text-white/70 transition-colors hover:text-accent"
    >
      {children}
      {label}
    </Link>
  );
}
