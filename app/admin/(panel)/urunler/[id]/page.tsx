import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { AdminProductForm } from "@/components/admin/product-form";
import { requireAdminUser } from "@/features/auth/session";
import {
  getAdminCategories,
  getAdminProductById,
} from "@/features/products/admin-queries";
import { getAdminSuppliers } from "@/features/suppliers/actions";

type Params = Promise<{ id: string }>;

export default async function AdminEditProductPage({
  params,
}: {
  params: Params;
}) {
  const { id } = await params;
  const [user, product, categories, suppliers] = await Promise.all([
    requireAdminUser(),
    getAdminProductById(id),
    getAdminCategories(),
    getAdminSuppliers(),
  ]);

  if (!product) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium tracking-[0.2em] text-brand-500 uppercase">
            Halı Kartı Düzenleme · {product.sku}
          </p>
          <h1 className="mt-1 font-serif text-3xl text-white">
            {product.name}
          </h1>
        </div>

        {product.isPublished && (
          <Link
            href={`/urunler/${product.slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 border border-white/20 px-3.5 py-2 text-xs text-white hover:bg-white/10"
          >
            Vitrin Sayfasını Gör
            <ExternalLink aria-hidden className="size-3.5 text-brand-500" />
          </Link>
        )}
      </div>

      <AdminProductForm
        product={product}
        categories={categories}
        supplierNames={suppliers.map((s) => s.name)}
        isOwner={user.role === "owner"}
      />
    </div>
  );
}
