import { storeConfig } from "@/lib/store-config";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "header" | "footer" | "inline";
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
export function BrandLogo({ variant = "header", className }: BrandLogoProps) {
  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={storeConfig.logoUrl}
      alt={storeConfig.name}
      width={692}
      height={416}
      className={cn("object-contain", SIZE_CLASS[variant], className)}
    />
  );

  if (variant === "footer") {
    return (
      <span className="inline-block bg-paper px-5 py-3">
        {img}
      </span>
    );
  }

  return img;
}
