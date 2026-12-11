import Link from "next/link";
import { Menu, Phone } from "lucide-react";
import { storeConfig } from "@/lib/store-config";

const NAV = [
  { href: "/urunler", label: "Halılar" },
  { href: "/magazamiz", label: "Mağazamız" },
  { href: "/iletisim", label: "İletişim" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-[#faf9f7]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="font-serif text-xl text-stone-900">
          {storeConfig.name}
        </Link>

        <nav aria-label="Ana menü" className="hidden items-center gap-8 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-stone-700 hover:text-brand-700"
            >
              {item.label}
            </Link>
          ))}
          {storeConfig.phone && (
            <a
              href={`tel:${storeConfig.phone.replace(/\s/g, "")}`}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700"
            >
              <Phone aria-hidden className="size-4" />
              {storeConfig.phone}
            </a>
          )}
        </nav>

        <details className="relative md:hidden">
          <summary
            aria-label="Menüyü aç"
            className="flex cursor-pointer list-none items-center rounded-md p-2 text-stone-800 [&::-webkit-details-marker]:hidden"
          >
            <Menu aria-hidden className="size-6" />
          </summary>
          <nav
            aria-label="Mobil menü"
            className="absolute right-0 mt-2 w-56 rounded-md border border-stone-200 bg-white p-2 shadow-md"
          >
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block rounded px-3 py-2.5 text-sm text-stone-800 hover:bg-stone-100"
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
