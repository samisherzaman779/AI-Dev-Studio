import type { NextConfig } from "next";
import { SECTION_PATHS } from "./lib/sections";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  serverExternalPackages: ["nodemailer"],
  // Every home-page section is reachable at its own clean path (no `#hash`), so a
  // refresh, shared link or new tab lands on the section. The URL is kept as-is
  // while the home page renders underneath it.
  async rewrites() {
    return SECTION_PATHS.map((source) => ({ source, destination: "/" }));
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
