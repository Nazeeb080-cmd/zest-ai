import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "http://192.168.1.5:3000",
    "https://unbarbarous-onita-bloodlessly.ngrok-free.dev",
  ],
};

export default nextConfig;
