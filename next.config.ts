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
  async headers() {
    return [
      {
        source: "/uploads/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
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
