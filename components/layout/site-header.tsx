import Link from "next/link";
import { Menu, Phone } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { storeConfig } from "@/lib/store-config";

const NAV = [
  { href: "/urunler", label: "Halılar" },
  { href: "/magazamiz", label: "Mağazamız" },
  { href: "/iletisim", label: "İletişim" },
];

const navLink =
  "link-u text-[11px] font-medium uppercase tracking-[0.2em] text-ink/80 transition-colors hover:text-brand-600";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
        <Link
          href="/"
          aria-label={`${storeConfig.name} — Ana sayfa`}
          className="inline-flex items-center transition-opacity hover:opacity-85"
        >
          <BrandLogo variant="header" />
        </Link>

        <nav aria-label="Ana menü" className="hidden items-center gap-10 md:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className={navLink}>
              {item.label}
            </Link>
          ))}
          {storeConfig.phone && (
            <a
              href={`tel:${storeConfig.phone.replace(/\s/g, "")}`}
              className="inline-flex items-center gap-2 border-l border-line pl-10 text-sm text-ink"
            >
              <Phone aria-hidden className="size-4" />
              {storeConfig.phone}
            </a>
          )}
        </nav>

        <details className="relative md:hidden">
          <summary
            aria-label="Menüyü aç"
            className="flex cursor-pointer list-none items-center p-2 text-ink [&::-webkit-details-marker]:hidden"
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
