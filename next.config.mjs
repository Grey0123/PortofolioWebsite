/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // Long-lived caching for the pre-rendered Blender media in /public/media.
  //
  // By default Vercel serves files from /public with `max-age=0,
  // must-revalidate`: every visit re-asks the CDN "has this ~1 MB video
  // changed?". These files never change — a new render gets a new versioned
  // name (hero-nebula-960-v2.mp4, see lib/media.ts) — so we can tell browsers
  // to keep them for a year and never even ask (`immutable`).
  //
  // The catch, and why the naming rule matters: if a file in /public/media is
  // ever OVERWRITTEN under the same name, visitors who already cached it keep
  // the old one for up to a year, and nothing can recall it.
  async headers() {
    return [
      {
        source: "/media/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
};

export default nextConfig;
