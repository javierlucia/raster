import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // No anunciamos el framework en las cabeceras.
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
