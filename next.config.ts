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
};

export default nextConfig;
