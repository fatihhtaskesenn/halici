import { StaffManager } from "@/components/admin/staff-manager";
import { requireOwnerUser } from "@/features/auth/session";
import { getSanitizedStaffMembers } from "@/features/staff/actions";

export default async function AdminStaffPage() {
  const [owner, staffMembers] = await Promise.all([
    requireOwnerUser(),
    getSanitizedStaffMembers(),
  ]);

  const activeSellers = staffMembers.filter(
    (s) => s.isActive && s.role === "staff"
  ).length;
  const activeOwners = staffMembers.filter(
    (s) => s.isActive && s.role === "owner"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium tracking-[0.2em] text-brand-500 uppercase">
            Yalnızca Mağaza Sahibi · Ekip & Yetki Yönetimi
          </p>
          <h1 className="mt-1 font-serif text-3xl text-white">
            Satıcı ve Personel Yönetimi
          </h1>
          <p className="mt-1 text-xs text-fog">
            Dükkanda satış yapan personeller için giriş hesabı açın, şifre ve
            yetkilerini belirleyin, personel bazlı kasa satış performansını
            izleyin.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="border border-white/15 bg-[#1b2028] px-3 py-1.5 text-fog">
            Aktif Satıcı:{" "}
            <strong className="text-white">{activeSellers}</strong>
          </span>
          <span className="border border-brand-500/35 bg-brand-700/20 px-3 py-1.5 text-brand-100">
            Yönetici: <strong>{activeOwners}</strong>
          </span>
        </div>
      </div>

      <StaffManager
        staffMembers={staffMembers}
        currentUserEmail={owner.email}
      />
    </div>
  );
}
