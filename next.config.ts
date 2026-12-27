import type { NextConfig } from "next";

const noIndex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];

// Cabeceras de seguridad para todo el sitio. Evitan que te metan en un iframe (clickjacking),
// que el navegador "adivine" tipos de archivo, fugas de referrer y uso de cámara/micro/ubicación.
// No incluye Content-Security-Policy: una CSP mal puesta rompe la página, así que se deja aparte.
const security = [
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" }
];

const nextConfig: NextConfig = {
  images: {
    // Las imágenes salen como archivos estáticos: gratis y sin gastar procesador en Cloudflare.
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "cdn.discordapp.com" }
    ]
  },
  async headers() {
    return [
      { source: "/(.*)", headers: security },
      ...["/api/:path*", "/admin/:path*", "/dashboard/:path*"].map((source) => ({ source, headers: noIndex }))
    ];
  }
};

export default nextConfig;
