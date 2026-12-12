import { cn } from "@/lib/utils";

interface CategoryIconProps {
  slug: string;
  className?: string;
}

/**
 * Her kategori başlığını anımsatan ince çizgili, zarif simgeler.
 */
export function CategoryIcon({ slug, className }: CategoryIconProps) {
  const svgProps = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.35,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className: cn("size-5", className),
  };

  switch (slug) {
    case "salon-halilari":
      // Zarif berjer/koltuk ve altında ince salon halısı çizgisi
      return (
        <svg {...svgProps}>
          <path d="M6 11V7.5A2.5 2.5 0 0 1 8.5 5h7A2.5 2.5 0 0 1 18 7.5V11" />
          <path d="M4.5 11a1.5 1.5 0 0 1 1.5 1.5V15h12v-2.5a1.5 1.5 0 0 1 3 0V16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3.5A1.5 1.5 0 0 1 4.5 11Z" />
          <path d="M6.5 17v1.5M17.5 17v1.5" />
          <path d="M2.5 20.5h19" />
        </svg>
      );

    case "yolluk":
      // Uzun koridor yolluğu ve uç saçak çizgileri
      return (
        <svg {...svgProps}>
          <rect x="7" y="3.5" width="10" height="17" rx="0.5" />
          <rect x="9.25" y="6" width="5.5" height="12" />
          <path d="M8 2v1.5M10.6 2v1.5M13.4 2v1.5M16 2v1.5" />
          <path d="M8 20.5V22M10.6 20.5V22M13.4 20.5V22M16 20.5V22" />
        </svg>
      );

    case "cocuk-odasi":
      // Çocuk odası için yumuşak hilal ve yıldız imgesi
      return (
        <svg {...svgProps}>
          <path d="M15.5 18.5a7 7 0 0 1-5.2-11.7A6.2 6.2 0 1 0 17.8 16a6.9 6.9 0 0 1-2.3 2.5Z" />
          <path d="M17.5 4.5v3M16 6h3" />
          <path d="M14 10.2v1.6M13.2 11h1.6" />
        </svg>
      );

    case "kilim":
      // Geleneksel dokuma kilim eşkenar dörtgen motifi
      return (
        <svg {...svgProps}>
          <path d="M12 3.5 20.5 12 12 20.5 3.5 12 12 3.5Z" />
          <path d="M12 7.5 16.5 12 12 16.5 7.5 12 12 7.5Z" />
          <circle cx="12" cy="12" r="1" />
        </svg>
      );

    default:
      // Genel dokuma halı çerçevesi
      return (
        <svg {...svgProps}>
          <rect x="4" y="4" width="16" height="16" rx="0.5" />
          <rect x="7" y="7" width="10" height="10" />
        </svg>
      );
  }
}
