import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "anime-backpack-voltage.ngrok-free.dev",
    "*.ngrok-free.dev",
    "*.ngrok.app",
    "10.76.176.226",
    "10.76.176.226:3000",
    "10.206.120.226",
    "10.206.120.226:3000",
    "10.30.137.226",
    "10.30.137.226:3000",
    "10.184.15.226",
    "10.184.15.226:3000",
    "10.165.170.227",
    "10.165.170.227:3000",
    "10.34.205.226",
    "10.34.205.226:3000",
    "localhost:3000",
    "127.0.0.1:3000",
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              process.env.NODE_ENV !== "production"
                ? "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://challenges.cloudflare.com"
                : "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' data: https://fonts.gstatic.com",
              "img-src 'self' data: blob: https://ogrvuroqtckbqabasdbz.supabase.co https://*.instagram.com https://*.cdninstagram.com",
              "media-src 'self' blob: https://ogrvuroqtckbqabasdbz.supabase.co",
              "connect-src 'self' https://ogrvuroqtckbqabasdbz.supabase.co wss://ogrvuroqtckbqabasdbz.supabase.co https://challenges.cloudflare.com",
              "frame-src 'self' https://www.instagram.com https://challenges.cloudflare.com",
              "object-src 'none'",
              "base-uri 'self'",
              "frame-ancestors 'self'",
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
