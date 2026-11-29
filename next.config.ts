import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // Trip pages are per-group and loaded in the browser. Caching them at
  // build time fights the voting flow, so leave the cache-components flag off.
  cacheComponents: false,
  turbopack: {
    root: path.join(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
