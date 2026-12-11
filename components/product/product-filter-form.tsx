import Link from "next/link";
import { Search } from "lucide-react";
import type { Category, ProductFilters } from "@/types/product";

interface Props {
  categories: Category[];
  colors: string[];
  values: ProductFilters;
}

const fieldClass =
  "w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm";

/** Sunucu tarafında çalışan GET formu: JavaScript gerektirmez, URL paylaşılabilir. */
export function ProductFilterForm({ categories, colors, values }: Props) {
  return (
    <form method="get" action="/urunler" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      <div className="lg:col-span-2">
        <label htmlFor="q" className="mb-1 block text-xs font-medium text-stone-600">
          Ara (ad, kod, renk)
        </label>
        <input
          id="q"
          name="q"
          type="search"
          maxLength={80}
          defaultValue={values.q ?? ""}
          className={fieldClass}
        />
      </div>
      <div>
        <label htmlFor="kategori" className="mb-1 block text-xs font-medium text-stone-600">
          Kategori
        </label>
        <select id="kategori" name="kategori" defaultValue={values.kategori ?? ""} className={fieldClass}>
          <option value="">Tümü</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="renk" className="mb-1 block text-xs font-medium text-stone-600">
          Renk
        </label>
        <select id="renk" name="renk" defaultValue={values.renk ?? ""} className={fieldClass}>
          <option value="">Tümü</option>
          {colors.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="sirala" className="mb-1 block text-xs font-medium text-stone-600">
          Sıralama
        </label>
        <select id="sirala" name="sirala" defaultValue={values.sirala ?? ""} className={fieldClass}>
          <option value="">Varsayılan</option>
          <option value="fiyat-artan">Fiyat: düşükten yükseğe</option>
          <option value="fiyat-azalan">Fiyat: yüksekten düşüğe</option>
        </select>
      </div>
      <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-5">
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-md bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800"
        >
          <Search aria-hidden className="size-4" />
          Filtrele
        </button>
        <Link href="/urunler" className="px-3 py-2 text-sm text-stone-600 hover:text-brand-700">
          Temizle
        </Link>
      </div>
    </form>
  );
}
