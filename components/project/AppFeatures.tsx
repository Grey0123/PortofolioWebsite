// "What it does" — the feature tiles under an app-layout hero.
//
// Data comes from `works.features` (jsonb): [{ icon, title, body }]. Icons
// are react-icons NAMES resolved here with getIcon(), so this has to stay a
// Server Component or resolve inside a Client one — never resolve on the
// server and pass the component down (see the icon gotcha in CLAUDE.md).
//
// Why tiles and not a bullet list: this strip is the "landing page" part of
// the page. A visitor skims four short claims in two seconds; the long
// write-up below is for the ones who want the reasoning.

import type { ApiProjectFeature } from "@/lib/api";
import { getIcon } from "@/lib/icons";

export default function AppFeatures({
  features,
}: {
  features: ApiProjectFeature[];
}) {
  if (features.length === 0) return null;

  // 3 tiles → 3 columns; 4 → 4 (2 × 2 on tablets). A fixed lg:grid-cols-4
  // would leave a hole beside three tiles.
  const cols = features.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4";

  return (
    <section
      aria-labelledby="features-heading"
      className="border-t border-white/[0.06] py-10"
    >
      <h2
        id="features-heading"
        className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/40"
      >
        What it does
      </h2>
      <ul className={`mt-5 grid gap-3.5 sm:grid-cols-2 ${cols}`}>
        {features.map((f) => {
          const Icon = getIcon(f.icon);
          return (
            <li
              key={f.title}
              className="rounded-2xl border border-white/[0.09] bg-white/[0.018] p-5"
            >
              <span
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg"
                style={{
                  color: "color-mix(in srgb, var(--project-accent) 90%, white)",
                  backgroundColor:
                    "color-mix(in srgb, var(--project-accent) 14%, transparent)",
                }}
                aria-hidden="true"
              >
                <Icon className="text-[15px]" />
              </span>
              <h3 className="mt-4 text-[15px] font-semibold text-white">
                {f.title}
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-[1.6] text-white/60">
                {f.body}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
