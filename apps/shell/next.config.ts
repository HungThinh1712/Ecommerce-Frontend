import type { NextConfig } from "next";

const api = process.env.API_URL || "http://localhost:8000";

const nextConfig: NextConfig = {
  transpilePackages: ["@atelier/ui"],
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${api}/api/:path*` }];
  },
};

export default nextConfig;
