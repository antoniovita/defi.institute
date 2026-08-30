import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    viewTransition: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "api.dicebear.com",
      },
    ],
  },
  async redirects() {
    return [
      { source: "/research", destination: "/articles", permanent: true },
      { source: "/research/create", destination: "/articles/create", permanent: true },
      { source: "/research/:id", destination: "/articles/:id", permanent: true },
    ];
  },
};

export default nextConfig;
