// Root layout — wraps every page in the app.
// In the App Router this replaces the old <html>/<body> in index.html.

import type { Metadata } from "next";
import {
  Instrument_Serif,
  JetBrains_Mono,
  Poppins,
  Space_Grotesk,
} from "next/font/google";
import "./globals.css";
import PageBackground from "@/components/background/PageBackground";
import MotionProvider from "@/components/MotionProvider";

// next/font auto-optimizes Google Fonts: no <link> tag, no FOIT.
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

// Heading font. Pairing a distinctive display face (headings) with a neutral
// body face (Poppins) is the classic two-font system — it makes the type feel
// designed rather than defaulted. Applied globally to h1–h3 in globals.css.
const grotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-grotesk",
  display: "swap",
});

// Monospace face, used for every "machine-generated" value on the project
// pages: commit hashes, timestamps, file sizes, percentages, metric numbers.
//
// The typographic reason this matters more than it sounds: mono digits are
// TABULAR, meaning every digit occupies the same width. In a column of
// right-aligned numbers that's what keeps them optically aligned instead of
// visibly ragged. It also does semantic work — a monospace run reads as
// "this came from a machine, not from me", which is exactly the distinction
// a repo-style page is making on every row.
const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

// Used for exactly one character: the italic full stop after a project
// title. A serif punctuation mark against a geometric sans headline is a
// deliberate small dissonance — the kind of detail that reads as considered
// rather than defaulted. Loading a whole font for one glyph is affordable
// because next/font subsets it to the characters actually used.
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["italic", "normal"],
  variable: "--font-serif",
  display: "swap",
});

// -----------------------------------------------------------------------------
// SEO metadata
// -----------------------------------------------------------------------------
// The metadata API replaces <title>/<meta> tags from the old <head>. Next.js
// reads this object at build time and injects the corresponding tags into the
// rendered HTML. That's what powers:
//   • Browser tab title + favicon
//   • Google search snippets (title + description)
//   • LinkedIn / Twitter / Discord link previews (Open Graph + Twitter Card)
//
// Why bother for a portfolio? When a recruiter pastes your URL into a Slack
// channel or LinkedIn DM, the unfurled preview is the FIRST impression they
// get of your work. A blank or generic preview reads as "this person didn't
// finish setting up their site." A rich preview reads as "this person is
// thoughtful." Cheap signal, high impact.

// Canonical site URL. Set NEXT_PUBLIC_SITE_URL in Vercel env vars to your
// real domain (e.g. https://nabilgaharu.com). The metadataBase is what makes
// relative image paths (like "/images/og-image.png" below) resolve to absolute
// URLs in the OG tags — which OG/Twitter scrapers REQUIRE.
//
// Fallback order matters. NEXT_PUBLIC_SITE_URL was never set on Vercel, so
// the old `?? "http://localhost:3000"` shipped to production: every shared
// link previewed with og:image = http://localhost:3000/... (found Dec 2026).
// VERCEL_PROJECT_PRODUCTION_URL is a system variable Vercel sets on every
// build — the project's production domain without "https://" — so the tags
// are right even when nobody remembers to configure anything.
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  // `title.template` lets future pages override JUST their part. If a page
  // sets `title: "Projects"` it becomes "Projects | Nabil Gaharu", with no
  // need to retype the suffix. `default` is what the home page uses.
  title: {
    default: "Nabil Gaharu — Data Analyst & Software Engineer",
    template: "%s | Nabil Gaharu",
  },

  description:
    "Data Analyst and Software Engineer based in Indonesia. I build data " +
    "pipelines, QA automation, AI integrations, and modern web apps. " +
    "Available for freelance projects and full-time roles.",

  // Searchable keywords. Modern search engines weight these very lightly,
  // but they cost nothing and help the occasional niche query.
  keywords: [
    "Nabil Gaharu",
    "Data Analyst",
    "Software Engineer in Test",
    "QA Automation",
    "Next.js",
    "FastAPI",
    "Supabase",
    "Indonesia",
    "Portfolio",
  ],

  authors: [{ name: "Nabil Ananta Satria Gaharu", url: SITE_URL }],
  creator: "Nabil Ananta Satria Gaharu",

  icons: {
    icon: "/images/ng-logo.png",
  },

  // ---- Open Graph (Facebook, LinkedIn, Slack, Discord, etc.) -------------
  // Spec: https://ogp.me/ — `image` should be 1200x630 PNG/JPG.
  // og-image.jpg is a real 1200x630 card made by PortfolioKit
  // (pk_42_og_404.py): the 3D NG emblem over the hero's nebula. It replaced
  // profile.png, which was a portrait squeezed into a landscape slot.
  // A plain JPG in /public (not /media) on purpose: scrapers cache it by URL
  // on their side, and some ignore Cache-Control entirely.
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Nabil Gaharu Portfolio",
    title: "Nabil Gaharu — Data Analyst & Software Engineer",
    description:
      "Portfolio of Nabil Gaharu — data pipelines, QA automation, AI, " +
      "and modern web development.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "The NG emblem in 3D over a nebula — Nabil Gaharu",
      },
    ],
  },

  // ---- Twitter Card ------------------------------------------------------
  // `summary_large_image` is the wide preview card; falls back gracefully
  // to small-image on clients that don't support it.
  twitter: {
    card: "summary_large_image",
    title: "Nabil Gaharu — Data Analyst & Software Engineer",
    description:
      "Portfolio of Nabil Gaharu — data pipelines, QA automation, AI, " +
      "and modern web development.",
    images: ["/og-image.jpg"],
  },

  // Hint to search engines. "index, follow" is the default — being explicit
  // here means future-you can flip it to noindex on staging deploys.
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  // `children` is typed as React.ReactNode — it's whatever is rendered inside.
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${grotesk.variable} ${mono.variable} ${serif.variable}`}
    >
      <body className="bg-ink font-sans text-white antialiased">
        {/* Global deep-space layer. Sits BEHIND every section so stars and
            nebula washes continue from the hero through About → Services →
            Portfolio → Travel → Contact, giving the whole page a single
            cohesive "universe". */}
        <PageBackground />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
