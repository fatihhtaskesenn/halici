import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Halı Mağazası — Vitrin ve İşletme Yönetim Sistemi",
    template: "%s | Halı Mağazası",
  },
  description:
    "Halı mağazası dijital vitrin, stok, satış ve işletme yönetim altyapısı.",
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
