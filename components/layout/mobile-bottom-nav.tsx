"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Award, Home, Layers, LayoutGrid, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/", label: "Ana Sayfa", icon: Home },
  { href: "/urunler", label: "Halılar", icon: LayoutGrid },
  { href: "/koleksiyonlar", label: "Koleksiyon", icon: Layers },
  { href: "/cok-satanlar", label: "Çok Satan", icon: Award },
  { href: "/iletisim", label: "İletişim", icon: MapPin },
] as const;

export function MobileBottomNav() {
  const pathname = usePathname();

  const isTabActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/urunler") {
      return (
        pathname === "/urunler" ||
        pathname.startsWith("/urunler/") ||
        pathname.startsWith("/kategori/")
      );
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <nav
      aria-label="Mobil alt menü"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-white/12 bg-ink/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
    >
      <ul className="grid grid-cols-5">
        {TABS.map((tab) => {
          const active = isTabActive(tab.href);
          const Icon = tab.icon;
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                prefetch
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex min-h-[60px] flex-col items-center justify-center gap-1 px-1 py-2 text-[10px] font-medium tracking-[0.08em] transition-colors",
                  active
                    ? "text-white"
                    : "text-fog/75 hover:text-chalk active:text-white"
                )}
              >
                {active && (
                  <span
                    aria-hidden
                    className="absolute top-0 left-1/2 h-[2px] w-8 -translate-x-1/2 bg-brand-500"
                  />
                )}
                <Icon
                  aria-hidden
                  strokeWidth={active ? 1.9 : 1.5}
                  className={cn(
                    "size-5 transition-transform duration-200",
                    active ? "scale-105 text-brand-500" : "text-current"
                  )}
                />
                <span className="truncate">{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
