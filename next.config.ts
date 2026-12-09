import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every page is personalised (signed-in member, language cookie), so pages render per request.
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
