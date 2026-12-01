import type { NextConfig } from "next";

// STATIC_EXPORT=1 (set by `npm run package`) builds plain HTML/JS/CSS into out/,
// so the app runs from any static file server with no Node.js on the machine.
const nextConfig: NextConfig = {
  devIndicators: false,
  ...(process.env.STATIC_EXPORT ? { output: "export" as const, trailingSlash: true, images: { unoptimized: true } } : {}),
};

export default nextConfig;
