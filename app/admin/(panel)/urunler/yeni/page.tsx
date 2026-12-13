import { AdminProductForm } from "@/components/admin/product-form";
import { requireAdminUser } from "@/features/auth/session";
import { getAdminCategories } from "@/features/products/admin-queries";
import { getAdminSuppliers } from "@/features/suppliers/actions";

export default async function AdminNewProductPage() {
  const [user, categories, suppliers] = await Promise.all([
    requireAdminUser(),
    getAdminCategories(),
    getAdminSuppliers(),
  ]);

  return (
    <div className="space-y-6">
      <div className="border-b border-white/10 pb-4">
        <p className="text-[11px] font-medium tracking-[0.2em] text-brand-500 uppercase">
          Yeni Halı Kartı
        </p>
        <h1 className="mt-1 font-serif text-3xl text-white">
          Yeni Halı / Ürün Ekle
        </h1>
      </div>

      <AdminProductForm
        categories={categories}
        supplierNames={suppliers.map((s) => s.name)}
        isOwner={user.role === "owner"}
      />
    </div>
  );
}
