import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Halıcı İşletme Yönetim Paneli",
    template: "%s | Halıcı Yönetim",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen bg-[#13171d] text-chalk antialiased">
      {children}
    </div>
  );
}
