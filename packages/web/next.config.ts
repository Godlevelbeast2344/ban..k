import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
  // If we have dynamic routes like [id], we need to handle them or use a fallback.
};

export default nextConfig;
