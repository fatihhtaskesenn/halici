import path from "path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  images: {
    // Supabase Storage domainleri proje bağlandığında remotePatterns ile eklenecek
    remotePatterns: [],
  },
};

export default nextConfig;
