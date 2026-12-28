import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: false, // Prevents double realtime subscriptions in dev
};

export default nextConfig;
