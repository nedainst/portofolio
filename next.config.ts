import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.110.40", "127.0.0.1"],
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    unoptimized: true,
  },
  outputFileTracingIncludes: {
    "/*": ["./prisma/portfolio-snapshot.json"],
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
