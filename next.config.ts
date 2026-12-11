import path from "path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Doğrulama build'leri çalışan dev sunucusunu bozmasın diye ayrı klasör kullanılabilir.
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  outputFileTracingRoot: path.join(__dirname),
  images: {
    // Supabase Storage domainleri proje bağlandığında remotePatterns ile eklenecek
    remotePatterns: [],
  },
};

export default nextConfig;
