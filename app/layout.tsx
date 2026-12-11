import type { Metadata } from "next";
import "./globals.css";
import { getPublicEnv } from "@/lib/env";
import { storeConfig } from "@/lib/store-config";

const siteUrl = getPublicEnv().NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${storeConfig.name} — Halı Koleksiyonu`,
    template: `%s | ${storeConfig.name}`,
  },
  description: storeConfig.tagline,
  // Demo içerik arama motorlarına kapalıdır; gerçek veri bağlanınca isDemo=false yapılır.
  robots: storeConfig.isDemo ? { index: false, follow: false } : undefined,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
