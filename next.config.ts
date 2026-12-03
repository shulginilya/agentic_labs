import { withEve } from "eve/next";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// Mounts the eve agent in ./agent at /eve/v1/*. In development this starts
// `eve dev` next to `next dev`; on Vercel the agent deploys as its own service
// in the same project.
export default withEve(nextConfig);
