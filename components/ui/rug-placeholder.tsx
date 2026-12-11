import { cn } from "@/lib/utils";

interface RugPlaceholderProps {
  tone: string;
  label?: string;
  className?: string;
}

/**
 * Gerçek ürün fotoğrafı yokken gösterilen, açıkça "demo görsel" olarak işaretli yer tutucu.
 * Gerçek fotoğraflar Aşama 3'te Supabase Storage'dan gelecektir.
 */
export function RugPlaceholder({
  tone,
  label = "Demo görsel",
  className,
}: RugPlaceholderProps) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn("relative aspect-[4/5] w-full overflow-hidden", className)}
      style={{ backgroundColor: tone }}
    >
      <div className="absolute inset-[8%] border-2 border-white/60" />
      <div className="absolute inset-[16%] border border-white/40" />
      <div
        className="absolute inset-[24%] opacity-30"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, #fff 0 2px, transparent 2px 14px)",
        }}
      />
      <span className="absolute bottom-2 left-2 rounded bg-black/55 px-2 py-0.5 text-[11px] text-white">
        {label}
      </span>
    </div>
  );
}
