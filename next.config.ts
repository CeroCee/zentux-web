import type { NextConfig } from "next";

const noIndex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];

const nextConfig: NextConfig = {
  images: {
    // Las imágenes salen como archivos estáticos: gratis y sin gastar procesador en Cloudflare.
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "cdn.discordapp.com" }
    ]
  },
  async headers() {
    return ["/api/:path*", "/admin/:path*", "/dashboard/:path*"].map((source) => ({ source, headers: noIndex }));
  }
};

export default nextConfig;
