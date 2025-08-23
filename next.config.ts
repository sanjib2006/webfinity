import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',   // allow all https hosts (or restrict to specific like 'images.unsplash.com')
      },
    ],
  },
};

export default nextConfig;
