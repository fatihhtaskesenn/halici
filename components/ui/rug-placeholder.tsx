import { cn } from "@/lib/utils";

interface RugPlaceholderProps {
  tone: string;
  label?: string;
  className?: string;
  /** Oran sınıfı; varsayılan 3/4 portre. */
  ratio?: string;
}

/**
 * Gerçek ürün fotoğrafı yokken gösterilen, "demo görsel" olarak işaretli halı dokusu çizimi.
 * Gerçek fotoğraflar Aşama 3'te Supabase Storage'dan gelecektir.
 */
export function RugPlaceholder({
  tone,
  label = "Demo görsel",
  className,
  ratio = "aspect-[3/4]",
}: RugPlaceholderProps) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn("relative w-full overflow-hidden", ratio, className)}
      style={{ backgroundColor: tone }}
    >
      {/* dış şerit */}
      <div className="absolute inset-[6%] border border-white/70" />
      <div
        className="absolute inset-[9%] opacity-25"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, #fff 0 1px, transparent 1px 10px)",
        }}
      />
      <div className="absolute inset-[14%] border-2 border-white/50" />
      {/* ana alan dokusu */}
      <div
        className="absolute inset-[18%] opacity-20"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, #fff 0 1px, transparent 1px 12px), repeating-linear-gradient(-45deg, #fff 0 1px, transparent 1px 12px)",
        }}
      />
      {/* madalyon */}
      <div className="absolute top-1/2 left-1/2 size-[38%] -translate-x-1/2 -translate-y-1/2 rotate-45 border-2 border-white/70" />
      <div className="absolute top-1/2 left-1/2 size-[24%] -translate-x-1/2 -translate-y-1/2 rotate-45 border border-white/70 bg-black/10" />
      <span className="absolute bottom-3 left-3 bg-ink/70 px-2 py-0.5 text-[10px] tracking-wider text-white uppercase">
        {label}
      </span>
    </div>
  );
}
