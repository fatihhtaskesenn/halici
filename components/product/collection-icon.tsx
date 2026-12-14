import { cn } from "@/lib/utils";

interface CollectionIconProps {
  slug: string;
  className?: string;
}

/** Koleksiyon tarzını anımsatan ince çizgili zarif halı motifi imgeleri. */
export function CollectionIcon({ slug, className }: CollectionIconProps) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
    className: cn("size-4 shrink-0", className),
  };

  if (slug === "klasik-madalyon") {
    return (
      <svg {...common}>
        <rect x="4" y="3" width="16" height="18" rx="1" />
        <path d="M12 7l4 5-4 5-4-5 4-5z" />
        <circle cx="12" cy="12" r="1.4" />
      </svg>
    );
  }

  if (slug === "modern-soyut") {
    return (
      <svg {...common}>
        <circle cx="9.5" cy="11" r="4.5" />
        <path d="M12.5 16.5c2.8 0 5-2.2 5-5s-2.2-5-5-5" />
        <path d="M5 18.5c3-1.8 6-1.8 9 0s4.5 1 5.5-.2" />
      </svg>
    );
  }

  if (slug === "geometrik-cizgili") {
    return (
      <svg {...common}>
        <rect x="4" y="4" width="16" height="16" rx="1" />
        <path d="M4 9.5h16M4 14.5h16M9.5 4v16M14.5 4v16" />
      </svg>
    );
  }

  // bohem-etnik
  return (
    <svg {...common}>
      <path d="M5 6h14M5 18h14" />
      <path d="M6 12l3-4 3 4 3-4 3 4" />
      <path d="M6 12l3 4 3-4 3 4 3-4" />
      <path d="M7 18v2M12 18v2M17 18v2" />
    </svg>
  );
}
