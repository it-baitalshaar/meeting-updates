import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  // Avoid multi-worker OOM / spawn failures on some Windows hosts
  experimental: {
    cpus: 1,
  },
};

export default nextConfig;
