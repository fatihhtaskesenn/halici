import Link from "next/link";
import { CategoryIcon } from "@/components/product/category-icon";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/product";

interface CategoryPillsProps {
  categories: Category[];
  activeSlug?: string;
  mode: "catalog" | "category";
}

export function CategoryPills({
  categories,
  activeSlug,
  mode,
}: CategoryPillsProps) {
  const allActive = mode === "catalog" && !activeSlug;

  return (
    <nav
      aria-label="Kategori filtreleri"
      className="flex flex-wrap items-center gap-1.5 sm:gap-2"
    >
      <Link
        href="/urunler"
        prefetch
        className={cn(
          "inline-flex items-center rounded-full border px-3 py-1.5 text-[11px] font-medium tracking-[0.04em] transition-colors sm:px-3.5 sm:text-xs",
          allActive
            ? "border-chalk bg-chalk text-ink"
            : "border-white/15 bg-white/[0.03] text-fog hover:border-white/45 hover:bg-white/[0.07] hover:text-white"
        )}
      >
        {mode === "catalog" ? "Tümü" : "Tüm Halılar"}
      </Link>

      {categories.map((cat) => {
        const active = activeSlug === cat.slug;
        const href =
          mode === "catalog"
            ? `/urunler?kategori=${encodeURIComponent(cat.slug)}`
            : `/kategori/${cat.slug}`;

        return (
          <Link
            key={cat.slug}
            href={href}
            prefetch
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium tracking-[0.04em] transition-colors sm:px-3.5 sm:text-xs",
              active
                ? "border-chalk bg-chalk text-ink"
                : "border-white/15 bg-white/[0.03] text-fog hover:border-white/45 hover:bg-white/[0.07] hover:text-white"
            )}
          >
            <CategoryIcon slug={cat.slug} className="size-3 opacity-85 sm:size-3.5" />
            <span>{cat.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
