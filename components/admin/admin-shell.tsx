"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  ExternalLink,
  Globe,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShoppingBag,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { logoutAdminAction } from "@/features/auth/actions";
import { cn } from "@/lib/utils";
import type { AdminUser } from "@/types/admin";

interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  ownerOnly?: boolean;
}

const ADMIN_NAV: NavItem[] = [
  {
    href: "/admin",
    label: "Genel Bakış",
    shortLabel: "Özet",
    icon: LayoutDashboard,
  },
  {
    href: "/admin/vitrin",
    label: "E-Ticaret & Vitrin",
    shortLabel: "Vitrin",
    icon: Globe,
  },
  {
    href: "/admin/urunler",
    label: "Halı Kataloğu",
    shortLabel: "Halılar",
    icon: Layers,
  },
  {
    href: "/admin/stok",
    label: "Dükkan Stok & Alış",
    shortLabel: "Stok",
    icon: Boxes,
  },
  {
    href: "/admin/satislar",
    label: "Satış & Kasa (POS)",
    shortLabel: "Satış",
    icon: ShoppingBag,
  },
  {
    href: "/admin/finans",
    label: "Ciro, Gider & Kâr",
    shortLabel: "Finans",
    icon: TrendingUp,
    ownerOnly: true,
  },
  {
    href: "/admin/personel",
    label: "Satıcı & Personel",
    shortLabel: "Personel",
    icon: Users,
    ownerOnly: true,
  },
  {
    href: "/admin/ayarlar",
    label: "Mağaza Ayarları",
    shortLabel: "Ayarlar",
    icon: Settings,
    ownerOnly: true,
  },
];

export function AdminShell({
  user,
  children,
}: {
  user: AdminUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const visibleNav = ADMIN_NAV.filter(
    (item) => !item.ownerOnly || user.role === "owner"
  );
  const bottomNav = visibleNav.slice(0, 5);

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Masaüstü Sol Menü — Ekrana sabit (h-screen + sticky top-0), alt blok sayfa uzunluğuna göre oynamaz */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/10 bg-[#171b22] lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-5 py-4">
          <Link href="/admin" aria-label="Yönetim ana sayfası">
            <BrandLogo variant="header" inverted className="!h-12" />
          </Link>
          <span className="border border-brand-500/40 bg-brand-700/20 px-2 py-0.5 text-[10px] font-medium tracking-wider text-brand-100 uppercase">
            Panel
          </span>
        </div>

        <nav
          aria-label="Yönetim menüsü"
          className="flex-1 space-y-1 overflow-y-auto p-3"
        >
          {visibleNav.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "border-l-2 border-brand-500 bg-white/[0.07] text-white"
                    : "text-fog hover:bg-white/[0.04] hover:text-white"
                )}
              >
                <Icon
                  aria-hidden
                  className={cn(
                    "size-4 shrink-0",
                    active ? "text-brand-500" : "text-muted"
                  )}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="shrink-0 space-y-3 border-t border-white/10 bg-[#171b22] p-4">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between border border-white/15 bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-chalk transition-colors hover:border-white/35 hover:text-white"
          >
            <span>Müşteri Vitrinini Aç</span>
            <ExternalLink aria-hidden className="size-3.5 text-brand-500" />
          </Link>

          <div className="border border-white/10 bg-[#12161c] p-3 text-xs">
            <p className="truncate font-medium text-white">{user.fullName}</p>
            <p className="mt-0.5 truncate text-[11px] text-muted">{user.email}</p>
            <span className="mt-2 inline-block border border-white/15 px-2 py-0.5 text-[10px] tracking-wider text-brand-100 uppercase">
              {user.role === "owner" ? "Mağaza Sahibi" : "Satış Personeli"}
            </span>
          </div>

          <form action={logoutAdminAction}>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 border border-red-400/25 bg-red-950/25 px-3 py-2 text-xs font-medium text-red-200 transition-colors hover:bg-red-950/50"
            >
              <LogOut aria-hidden className="size-3.5" />
              Oturumu Kapat
            </button>
          </form>
        </div>
      </aside>

      {/* Mobil Üst Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#171b22]/95 px-3.5 py-2.5 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Sol menüyü aç"
            aria-expanded={mobileMenuOpen}
            className="inline-flex items-center justify-center border border-white/15 bg-white/[0.04] p-2 text-white hover:bg-white/10"
          >
            <Menu aria-hidden className="size-4" />
          </button>
          <Link href="/admin" className="ml-0.5">
            <BrandLogo variant="header" inverted className="!h-9" />
          </Link>
          <span className="border border-brand-500/40 bg-brand-700/20 px-1.5 py-0.5 text-[9px] font-medium tracking-wider text-brand-100 uppercase">
            {user.role === "owner" ? "Yönetici" : "Personel"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1 border border-white/15 px-2.5 py-1.5 text-[11px] text-chalk"
          >
            Vitrin
            <ExternalLink aria-hidden className="size-3" />
          </Link>
          <form action={logoutAdminAction}>
            <button
              type="submit"
              aria-label="Oturumu kapat"
              className="inline-flex items-center border border-red-400/30 bg-red-950/30 p-1.5 text-red-200"
            >
              <LogOut aria-hidden className="size-4" />
            </button>
          </form>
        </div>
      </header>

      {/* Mobil Açılır Sol Menü Çekmecesi */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Yönetim menüsü"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <button
            type="button"
            aria-label="Menüyü kapat"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
          />

          <aside className="relative z-10 flex h-full w-72 max-w-[82vw] flex-col border-r border-white/15 bg-[#171b22] shadow-2xl">
            <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-3.5">
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Yönetim ana sayfası"
              >
                <BrandLogo variant="header" inverted className="!h-10" />
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Menüyü kapat"
                className="border border-white/15 p-1.5 text-fog hover:text-white"
              >
                <X aria-hidden className="size-4" />
              </button>
            </div>

            <nav
              aria-label="Mobil sol yönetim menüsü"
              className="flex-1 space-y-1 overflow-y-auto p-3"
            >
              {visibleNav.map((item) => {
                const active = isActive(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={false}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? "border-l-2 border-brand-500 bg-white/[0.07] text-white"
                        : "text-fog hover:bg-white/[0.04] hover:text-white"
                    )}
                  >
                    <Icon
                      aria-hidden
                      className={cn(
                        "size-4 shrink-0",
                        active ? "text-brand-500" : "text-muted"
                      )}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="shrink-0 space-y-2.5 border-t border-white/10 bg-[#171b22] p-4">
              <div className="border border-white/10 bg-[#12161c] p-3 text-xs">
                <p className="truncate font-medium text-white">
                  {user.fullName}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-muted">
                  {user.email}
                </p>
                <span className="mt-1.5 inline-block border border-white/15 px-2 py-0.5 text-[10px] tracking-wider text-brand-100 uppercase">
                  {user.role === "owner" ? "Mağaza Sahibi" : "Satış Personeli"}
                </span>
              </div>

              <form action={logoutAdminAction}>
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 border border-red-400/25 bg-red-950/25 px-3 py-2 text-xs font-medium text-red-200 transition-colors hover:bg-red-950/50"
                >
                  <LogOut aria-hidden className="size-3.5" />
                  Oturumu Kapat
                </button>
              </form>
            </div>
          </aside>
        </div>
      )}

      {/* Ana İçerik */}
      <div className="flex-1 pb-24 lg:pb-10">
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>

      {/* Mobil Alt Kılavuz Barı */}
      <nav
        aria-label="Yönetim mobil alt menü"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/12 bg-[#171b22]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
      >
        <ul className="grid grid-cols-5">
          {bottomNav.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  prefetch={false}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex min-h-[58px] flex-col items-center justify-center gap-1 px-1.5 py-2 text-[10px] font-medium",
                    active ? "text-white" : "text-fog/75"
                  )}
                >
                  {active && (
                    <span
                      aria-hidden
                      className="absolute top-0 left-1/2 h-[2px] w-7 -translate-x-1/2 bg-brand-500"
                    />
                  )}
                  <Icon
                    aria-hidden
                    className={cn(
                      "size-4",
                      active ? "text-brand-500" : "text-current"
                    )}
                  />
                  <span className="truncate">{item.shortLabel}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
