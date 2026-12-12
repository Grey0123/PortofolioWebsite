"use client";
// Makes every framer-motion animation on the site respect the visitor's
// "reduce motion" OS setting.
//
// Why a separate file: <MotionConfig> uses React context, and context
// providers must be Client Components. layout.tsx is a Server Component, so
// it imports this small wrapper instead of becoming a client file itself.
//
// Why the Server Components inside still stay server-rendered: `children` is
// passed in as already-rendered output. A Client Component can WRAP server
// content without turning it into client code — only things it imports
// directly join the client bundle.
//
// What reducedMotion="user" does: when the OS asks for reduced motion,
// framer-motion skips transform/layout animations (FadeInSection's slide-up,
// the hub pulse, card springs) and keeps only opacity fades. The CSS
// animations were already handled in globals.css; this covers the JS ones.

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

export default function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
