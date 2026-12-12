"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Phone } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { storeConfig } from "@/lib/store-config";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/urunler", label: "Halılar" },
  { href: "/magazamiz", label: "Mağazamız" },
  { href: "/iletisim", label: "İletişim" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  const transparent = !scrolled;

  const navLinkClass = (href: string) => {
    const active = pathname === href || pathname.startsWith(`${href}/`);
    return cn(
      "link-u text-[11px] font-medium uppercase tracking-[0.2em] transition-colors",
      transparent
        ? active
          ? "text-white"
          : "text-white/85 hover:text-white"
        : active
          ? "text-brand-600"
          : "text-ink/80 hover:text-brand-600"
    );
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-all duration-500",
        transparent
          ? "border-b border-white/10 bg-transparent"
          : "border-b border-line bg-paper/95 shadow-xs backdrop-blur-md"
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
        <Link
          href="/"
          aria-label={`${storeConfig.name} — Ana sayfa`}
          className="inline-flex items-center transition-opacity hover:opacity-85"
        >
          <BrandLogo variant="header" inverted={transparent} />
        </Link>

        <nav aria-label="Ana menü" className="hidden items-center gap-10 md:flex">
          {NAV.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={navLinkClass(item.href)}
              >
                {item.label}
              </Link>
            );
          })}
          {storeConfig.phone && (
            <a
              href={`tel:${storeConfig.phone.replace(/\s/g, "")}`}
              className={cn(
                "inline-flex items-center gap-2 border-l pl-10 text-sm transition-colors",
                transparent
                  ? "border-white/25 text-white"
                  : "border-line text-ink"
              )}
            >
              <Phone aria-hidden className="size-4" />
              {storeConfig.phone}
            </a>
          )}
        </nav>

        <details className="relative md:hidden">
          <summary
            aria-label="Menüyü aç"
            className={cn(
              "flex cursor-pointer list-none items-center p-2 [&::-webkit-details-marker]:hidden",
              transparent ? "text-white" : "text-ink"
            )}
          >
            <Menu aria-hidden className="size-6" />
          </summary>
          <nav
            aria-label="Mobil menü"
            className="absolute right-0 mt-3 w-60 border border-white/15 bg-ink/95 py-2 text-white shadow-xl backdrop-blur-md"
          >
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block px-5 py-3 text-xs font-medium tracking-[0.2em] text-white/90 uppercase hover:bg-white/10 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
