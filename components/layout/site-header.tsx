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
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const transparent = isHome && !scrolled;

  const navLinkClass = cn(
    "link-u text-[11px] font-medium uppercase tracking-[0.2em] transition-colors",
    transparent
      ? "text-white/90 hover:text-white"
      : "text-ink/80 hover:text-brand-600"
  );

  return (
    <header
      className={cn(
        "z-40 transition-colors duration-300",
        isHome ? "fixed inset-x-0 top-0" : "sticky top-0",
        transparent
          ? "border-b border-transparent bg-transparent"
          : "border-b border-line bg-paper/95 backdrop-blur-md"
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
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className={navLinkClass}>
              {item.label}
            </Link>
          ))}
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
            className="absolute right-0 mt-3 w-60 border border-line bg-paper py-2 shadow-lg"
          >
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block px-5 py-3 text-xs font-medium uppercase tracking-[0.2em] text-ink hover:bg-sand"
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
