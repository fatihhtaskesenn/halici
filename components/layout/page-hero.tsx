import Link from "next/link";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  /** Ürün detay gibi görsel odaklı sayfalarda daha kompakt üst bant kullanır. */
  compact?: boolean;
  children?: React.ReactNode;
}

/**
 * İç sayfalara esintili koyu-arduvaz atmosferini sıfır video yüküyle (anında açılış) taşır.
 */
export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumbs,
  compact = false,
  children,
}: PageHeroProps) {
  return (
    <section
      className={cn(
        "relative w-full overflow-hidden border-b border-line bg-paper text-chalk",
        compact ? "pt-24 pb-8 sm:pt-36 sm:pb-12" : "pt-28 pb-12 sm:pt-40 sm:pb-16"
      )}
    >
      {/* Hafif, sıfır gecikmeli kıyı-sisi atmosfer katmanı */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 75% 80% at 78% 25%, rgba(148, 173, 196, 0.16), transparent 65%), radial-gradient(ellipse 60% 70% at 15% 15%, rgba(19, 22, 26, 0.85), transparent 70%), linear-gradient(to top, #1c2127 0%, rgba(19, 22, 26, 0.65) 100%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 lg:px-8">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav
            aria-label="Konum"
            className="mb-3 flex flex-wrap items-center gap-2 text-[11px] tracking-[0.2em] text-fog uppercase"
          >
            {breadcrumbs.map((item, idx) => (
              <span
                key={`${item.label}-${idx}`}
                className="inline-flex items-center gap-2"
              >
                {idx > 0 && <span aria-hidden className="text-white/30">/</span>}
                {item.href ? (
                  <Link
                    href={item.href}
                    prefetch
                    className="transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span className="text-chalk">{item.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}

        {eyebrow && <p className="eyebrow">{eyebrow}</p>}

        <h1
          className={cn(
            "font-serif tracking-tight text-chalk",
            eyebrow ? "mt-3" : "mt-1",
            compact
              ? "text-2xl leading-tight sm:text-4xl"
              : "max-w-3xl text-3xl leading-[1.08] sm:text-5xl lg:text-6xl"
          )}
        >
          {title}
        </h1>

        {description && (
          <p className="mt-4 max-w-xl text-base leading-7 text-fog sm:text-lg">
            {description}
          </p>
        )}

        {children && <div className="mt-7">{children}</div>}
      </div>
    </section>
  );
}
