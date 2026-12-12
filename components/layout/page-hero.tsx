import Link from "next/link";
import { DemoBanner } from "@/components/layout/demo-banner";
import { storeConfig } from "@/lib/store-config";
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
  /** Arka planda ana sayfa videosunu düşük opaklıkta atmosfer olarak oynatır. */
  ambientVideo?: boolean;
  children?: React.ReactNode;
}

/**
 * İç sayfalara ana sayfadaki sinematik koyu atmosferi ve şeffaf navigasyon uyumunu taşır.
 */
export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumbs,
  compact = false,
  ambientVideo = true,
  children,
}: PageHeroProps) {
  return (
    <>
      <section
        className={cn(
          "relative w-full overflow-hidden bg-ink text-white",
          compact ? "pt-28 pb-10 sm:pt-32 sm:pb-12" : "pt-36 pb-16 sm:pt-44 sm:pb-22"
        )}
      >
        {ambientVideo && (
          <video
            src={storeConfig.homeVideoUrl}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden
            className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-30"
          />
        )}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-black/65"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-5 lg:px-8">
          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav
              aria-label="Konum"
              className="rise mb-4 flex flex-wrap items-center gap-2 text-[11px] tracking-[0.2em] text-white/65 uppercase"
              style={{ "--d": 60 } as React.CSSProperties}
            >
              {breadcrumbs.map((item, idx) => (
                <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-2">
                  {idx > 0 && <span aria-hidden className="text-white/35">/</span>}
                  {item.href ? (
                    <Link href={item.href} className="transition-colors hover:text-white">
                      {item.label}
                    </Link>
                  ) : (
                    <span className="text-white/90">{item.label}</span>
                  )}
                </span>
              ))}
            </nav>
          )}

          {eyebrow && (
            <p
              className="rise inline-flex items-center gap-3 text-[11px] font-medium tracking-[0.24em] text-brand-100 uppercase"
              style={{ "--d": 100 } as React.CSSProperties}
            >
              <span aria-hidden className="h-px w-8 bg-brand-100/70" />
              {eyebrow}
            </p>
          )}

          <h1
            className={cn(
              "rise font-serif tracking-tight text-white",
              eyebrow ? "mt-4" : "mt-1",
              compact
                ? "text-3xl leading-tight sm:text-4xl"
                : "max-w-3xl text-4xl leading-[1.06] sm:text-6xl"
            )}
            style={{ "--d": 200 } as React.CSSProperties}
          >
            {title}
          </h1>

          {description && (
            <p
              className="rise mt-5 max-w-xl text-base leading-7 text-white/75 sm:text-lg"
              style={{ "--d": 320 } as React.CSSProperties}
            >
              {description}
            </p>
          )}

          {children && (
            <div
              className="rise mt-8"
              style={{ "--d": 420 } as React.CSSProperties}
            >
              {children}
            </div>
          )}
        </div>
      </section>
      <DemoBanner />
    </>
  );
}
