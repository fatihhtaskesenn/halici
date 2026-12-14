"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { storeConfig } from "@/lib/store-config";
import { cn } from "@/lib/utils";
import { buildCallableTelHref } from "@/lib/whatsapp";

const NAV = [
  { href: "/", label: "Ana Sayfa" },
  { href: "/urunler", label: "Halılar" },
  { href: "/koleksiyonlar", label: "Koleksiyonlar" },
  { href: "/cok-satanlar", label: "Çok Satanlar" },
  { href: "/magazamiz", label: "Mağazamız" },
  { href: "/iletisim", label: "İletişim" },
];

export function SiteHeader({
  phone,
  storeName,
}: {
  phone?: string;
  storeName?: string;
} = {}) {
  const pathname = usePathname();
  const effectivePhone = phone ?? storeConfig.phone;
  const effectiveName = storeName ?? storeConfig.name;
  const [hidden, setHidden] = useState(false);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastYRef = useRef(0);

  useEffect(() => {
    lastYRef.current = window.scrollY;
    setHidden(false);

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = Math.abs(currentY - lastYRef.current);
      lastYRef.current = currentY;

      if (currentY <= 20) {
        if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
        setHidden(false);
        return;
      }

      if (delta > 3) {
        setHidden(true);
        if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
        idleTimerRef.current = setTimeout(() => {
          setHidden(false);
        }, 220);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [pathname]);

  const isActive = (href: string) => {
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

  const navLinkClass = (href: string) =>
    cn(
      "link-u text-[11px] font-medium uppercase tracking-[0.2em] transition-colors",
      isActive(href) ? "text-white" : "text-white/80 hover:text-white"
    );

  const telHref = buildCallableTelHref(effectivePhone);

  return (
    <header
      onFocusCapture={() => setHidden(false)}
      className={cn(
        "fixed inset-x-0 top-0 z-40 border-b border-white/[0.08] bg-transparent backdrop-blur-[6px] transition-all duration-300 ease-out",
        hidden
          ? "pointer-events-none -translate-y-full opacity-0"
          : "translate-y-0 opacity-100"
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-center px-4 py-2.5 md:justify-between md:px-5 md:py-3 lg:px-8">
        <Link
          href="/"
          aria-label={`${effectiveName} — Ana sayfa`}
          className="inline-flex items-center transition-opacity hover:opacity-85"
        >
          <BrandLogo variant="header" inverted />
        </Link>

        <nav aria-label="Ana menü" className="hidden items-center gap-9 md:flex">
          {NAV.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch
                aria-current={active ? "page" : undefined}
                className={navLinkClass(item.href)}
              >
                {item.label}
              </Link>
            );
          })}
          {effectivePhone &&
            (telHref ? (
              <a
                href={telHref}
                className="inline-flex items-center gap-2 border-l border-white/20 pl-10 text-sm text-white/90 transition-colors hover:text-white"
              >
                <Phone aria-hidden className="size-4" />
                {effectivePhone}
              </a>
            ) : (
              <span
                title="Geçici örnek numara"
                className="inline-flex items-center gap-2 border-l border-white/20 pl-10 text-sm text-white/75"
              >
                <Phone aria-hidden className="size-4" />
                {effectivePhone}
              </span>
            ))}
        </nav>
      </div>
    </header>
  );
}
