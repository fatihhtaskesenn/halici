import { storeConfig } from "@/lib/store-config";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "header" | "footer" | "inline";
  /** Koyu / esintili tema üzerinde logoyu kırık beyaz tonlar. */
  inverted?: boolean;
  className?: string;
}

const SIZE_CLASS: Record<NonNullable<BrandLogoProps["variant"]>, string> = {
  header: "h-14 w-auto sm:h-[76px] lg:h-[84px]",
  footer: "h-14 w-auto sm:h-16",
  inline: "h-16 w-auto sm:h-20",
};

export function BrandLogo({
  variant = "header",
  inverted = true,
  className,
}: BrandLogoProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={storeConfig.logoUrl}
      alt={storeConfig.name}
      width={692}
      height={416}
      className={cn(
        "object-contain transition-all duration-300",
        SIZE_CLASS[variant],
        inverted && "brightness-0 invert opacity-95",
        className
      )}
    />
  );
}
