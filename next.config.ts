import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // pg rulează doar pe server, nu se împachetează.
  serverExternalPackages: ["pg"],
};

export default nextConfig;
