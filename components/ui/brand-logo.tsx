import { storeConfig } from "@/lib/store-config";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "header" | "footer" | "inline";
  /** Koyu arka plan / şeffaf video üstü için logoyu beyaz tonlar. */
  inverted?: boolean;
  className?: string;
}

const SIZE_CLASS: Record<NonNullable<BrandLogoProps["variant"]>, string> = {
  header: "h-10 w-auto sm:h-11",
  footer: "h-11 w-auto",
  inline: "h-16 w-auto",
};

/**
 * Mağaza logosunu gösterir; koyu zeminli footer'da kontrast için açık zemin çerçevesi kullanır.
 */
export function BrandLogo({
  variant = "header",
  inverted = false,
  className,
}: BrandLogoProps) {
  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={storeConfig.logoUrl}
      alt={storeConfig.name}
      width={692}
      height={416}
      className={cn(
        "object-contain transition-all duration-300",
        SIZE_CLASS[variant],
        inverted && "brightness-0 invert",
        className
      )}
    />
  );

  if (variant === "footer") {
    return <span className="inline-block bg-paper px-5 py-3">{img}</span>;
  }

  return img;
}
