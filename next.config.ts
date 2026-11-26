import type { NextConfig } from "next";

const defaultMobileCorsOrigin =
  process.env.ALLOWED_MOBILE_ORIGINS?.split(",")[0]?.trim() || "*";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/api/mobile/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: defaultMobileCorsOrigin },
          { key: "Access-Control-Allow-Methods", value: "GET, POST, DELETE, OPTIONS" },
          { key: "Access-Control-Allow-Headers", value: "Content-Type, Authorization" },
        ],
      },
    ];
  },
};

export default nextConfig;
