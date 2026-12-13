"use client";

import { useActionState, useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  PauseCircle,
  Pencil,
  PlayCircle,
  Shield,
  Sparkles,
  Trash2,
  UserCheck,
  UserPlus,
} from "lucide-react";
import {
  createStaffMemberAction,
  deleteStaffMemberAction,
  resetStaffPasswordAction,
  toggleStaffActiveAction,
  updateStaffProfileAction,
  updateStaffRoleAction,
  type StaffActionResult,
} from "@/features/staff/actions";
import { formatCurrencyFromKurus, formatDateTR } from "@/lib/format";
import type { SanitizedStaffMember } from "@/types/admin";

const initialState: StaffActionResult = { ok: false, message: "" };

const TITLE_PRESETS = [
  "Satış Personeli",
  "Kıdemli Satış Danışmanı",
  "Kasa & Satış Sorumlusu",
  "Depo & Sevkiyat Personeli",
  "Mağaza Yöneticisi",
];

const inputCls =
  "w-full border border-white/20 bg-[#14181f] px-3 py-2 text-base text-white placeholder:text-muted focus:border-brand-500 focus:outline-none sm:text-xs";
const labelCls =
  "mb-1 block text-[11px] font-medium tracking-wider text-fog uppercase";

function PasswordResetRow({ staffId }: { staffId: string }) {
  const [open, setOpen] = useState(false);
  const [pwd, setPwd] = useState("");
  const [state, formAction, isPending] = useActionState(
    resetStaffPasswordAction,
    initialState
  );

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 border border-white/15 bg-white/[0.03] px-2.5 py-1 text-[11px] text-fog hover:bg-white/10 hover:text-white"
      >
        <KeyRound aria-hidden className="size-3" />
        Şifre
      </button>
    );
  }

  return (
    <form action={formAction} className="mt-2 flex flex-wrap items-center gap-1.5">
      <input type="hidden" name="staffId" value={staffId} />
      <input
        type="text"
        name="newPassword"
        required
        minLength={6}
        value={pwd}
        onChange={(e) => setPwd(e.target.value)}
        placeholder="Yeni şifre (min 6)"
        className="w-36 border border-white/20 bg-[#13171e] px-2 py-1 text-[11px] text-white placeholder:text-muted focus:border-brand-500 focus:outline-none"
      />
      <button
        type="submit"
        disabled={isPending}
        className="bg-brand-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-brand-700 disabled:opacity-50"
      >
        {isPending ? "..." : "Kaydet"}
      </button>
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="border border-white/15 px-2 py-1 text-[11px] text-muted hover:text-white"
      >
        İptal
      </button>
      {state.message && (
        <span
          className={`block w-full text-[11px] ${
            state.ok ? "text-emerald-300" : "text-red-300"
          }`}
        >
          {state.message}
        </span>
      )}
    </form>
  );
}

function ProfileEditForm({
  member,
  onDone,
}: {
  member: SanitizedStaffMember;
  onDone: () => void;
}) {
  const [state, action, pending] = useActionState(
    async (prev: StaffActionResult, fd: FormData) => {
      const res = await updateStaffProfileAction(prev, fd);
      if (res.ok) onDone();
      return res;
    },
    initialState
  );

  return (
    <form action={action} className="space-y-2 py-4">
      <input type="hidden" name="staffId" value={member.id} />
      <div className="grid gap-2 sm:grid-cols-2">
        <input name="fullName" required defaultValue={member.fullName} placeholder="Ad soyad" className={inputCls} />
        <input name="email" type="email" required defaultValue={member.email} placeholder="E-posta" className={inputCls} />
        <input name="phone" defaultValue={member.phone} placeholder="Telefon" className={inputCls} />
        <input name="title" required defaultValue={member.title} list="staff-title-presets" placeholder="Görev / ünvan" className={inputCls} />
        <input name="notes" defaultValue={member.notes} placeholder="Not" className={`${inputCls} sm:col-span-2`} />
      </div>
      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={pending}
          className="bg-emerald-700 px-3 py-1.5 text-[11px] font-medium text-white hover:bg-emerald-600 disabled:opacity-50"
        >
          {pending ? "Kaydediliyor..." : "Profili Kaydet"}
        </button>
        <button
          type="button"
          onClick={onDone}
          className="border border-white/15 px-2.5 py-1.5 text-[11px] text-fog hover:text-white"
        >
          İptal
        </button>
        {state.message && !state.ok && (
          <span className="text-[11px] text-red-300">{state.message}</span>
        )}
      </div>
    </form>
  );
}

export function StaffManager({
  staffMembers,
  currentUserEmail,
}: {
  staffMembers: SanitizedStaffMember[];
  currentUserEmail: string;
}) {
  const [state, createAction, isPending] = useActionState(
    createStaffMemberAction,
    initialState
  );
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(true);
  const [selectedRole, setSelectedRole] = useState<"staff" | "owner">("staff");
  const [editingId, setEditingId] = useState<string | null>(null);

  const generateStrongPassword = () => {
    const num = Math.floor(1000 + Math.random() * 9000);
    setPassword(`Halici!${num}`);
    setShowPassword(true);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Sol 5 Sütun: Yeni Satıcı Personel Ekleme Formu */}
      <section className="border border-white/10 bg-[#1b2028] p-5 lg:col-span-5">
        <div className="flex items-center gap-2.5 border-b border-white/10 pb-3.5">
          <UserPlus aria-hidden className="size-4 text-brand-500" />
          <div>
            <h2 className="font-serif text-lg text-white">
              Yeni Satıcı / Personel Ekle
            </h2>
            <p className="text-[11px] text-muted">
              Eklediğiniz personel kendi e-posta ve şifresiyle panele giriş
              yapabilir.
            </p>
          </div>
        </div>

        {state.message && (
          <div
            role="status"
            className={`mt-4 border p-3 text-xs ${
              state.ok
                ? "border-emerald-400/40 bg-emerald-950/40 text-emerald-200"
                : "border-red-400/40 bg-red-950/40 text-red-200"
            }`}
          >
            {state.message}
          </div>
        )}

        <form action={createAction} className="mt-4 space-y-4">
          <div>
            <label htmlFor="staff-fullName" className={labelCls}>
              Ad Soyad *
            </label>
            <input
              id="staff-fullName"
              name="fullName"
              required
              placeholder="Ör: Mehmet Kaya"
              className={inputCls}
            />
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="staff-email" className={labelCls}>
                Giriş E-Posta Adresi *
              </label>
              <input
                id="staff-email"
                name="email"
                type="email"
                required
                placeholder="mehmet@halici.local"
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="staff-phone" className={labelCls}>
                Telefon Numarası
              </label>
              <input
                id="staff-phone"
                name="phone"
                placeholder="0532 000 00 00"
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label htmlFor="staff-password" className={labelCls}>
                Giriş Şifresi *
              </label>
              <button
                type="button"
                onClick={generateStrongPassword}
                className="inline-flex items-center gap-1 text-[11px] text-brand-500 hover:underline"
              >
                <Sparkles aria-hidden className="size-3" />
                Otomatik Şifre Üret
              </button>
            </div>
            <div className="relative">
              <input
                id="staff-password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="En az 6 karakter"
                className={`${inputCls} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-fog hover:text-white"
              >
                {showPassword ? (
                  <EyeOff aria-hidden className="size-3.5" />
                ) : (
                  <Eye aria-hidden className="size-3.5" />
                )}
              </button>
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="staff-title" className={labelCls}>
                Görev / Ünvan *
              </label>
              <input
                id="staff-title"
                name="title"
                required
                defaultValue="Satış Personeli"
                list="staff-title-presets"
                className={inputCls}
              />
              <datalist id="staff-title-presets">
                {TITLE_PRESETS.map((t) => (
                  <option key={t} value={t} />
                ))}
              </datalist>
            </div>

            <div>
              <label htmlFor="staff-role" className={labelCls}>
                Panel Yetki Düzeyi *
              </label>
              <select
                id="staff-role"
                name="role"
                value={selectedRole}
                onChange={(e) =>
                  setSelectedRole(e.target.value as "staff" | "owner")
                }
                className={inputCls}
              >
                <option value="staff" className="bg-[#14181f]">
                  Satış Personeli (Kısıtlı Yetki)
                </option>
                <option value="owner" className="bg-[#14181f]">
                  Mağaza Sahibi (Tam Yetki)
                </option>
              </select>
            </div>
          </div>

          {/* Yetki Özeti Kutusu */}
          <div className="border border-white/10 bg-[#14181f] p-3 text-[11px] leading-5 text-fog">
            {selectedRole === "staff" ? (
              <>
                <strong className="text-white">Satış Personeli Yetkisi:</strong>{" "}
                Kasa/POS satışı yapabilir (fişe kendi adı yazılır), dükkan
                stoklarını ve halı kataloğunu yönetebilir.{" "}
                <span className="text-brand-100">
                  Alış maliyetlerini, mağaza cirosunu, giderleri ve ayarları
                  göremez.
                </span>
              </>
            ) : (
              <>
                <strong className="text-brand-500">Mağaza Sahibi Yetkisi:</strong>{" "}
                Alış maliyetleri, ciro/kâr raporları, pazaryeri API anahtarları
                ve personel yönetimi dahil tüm alanlara tam erişir.
              </>
            )}
          </div>

          <div>
            <label htmlFor="staff-notes" className={labelCls}>
              Kısa Not (Opsiyonel)
            </label>
            <input
              id="staff-notes"
              name="notes"
              placeholder="Ör: Hafta içi gündüz vardiyası — salon halıları bölümü"
              className={inputCls}
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="inline-flex w-full items-center justify-center gap-2 bg-brand-600 px-5 py-3 text-xs font-semibold tracking-[0.16em] text-white uppercase transition-colors hover:bg-brand-700 disabled:opacity-50"
          >
            <UserPlus aria-hidden className="size-4" />
            {isPending ? "Personel Ekleniyor..." : "Satıcı Personeli Kaydet"}
          </button>
        </form>
      </section>

      {/* Sağ 7 Sütun: Kayıtlı Personel Listesi & Satış Performansı */}
      <section className="space-y-4 border border-white/10 bg-[#1b2028] p-5 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
          <div>
            <h2 className="font-serif text-lg text-white">
              Mağaza Ekibi ve Satış Performansı ({staffMembers.length})
            </h2>
            <p className="text-[11px] text-muted">
              Personellerin giriş durumunu, yetki rolünü ve kasada yaptıkları
              satış tutarlarını takip edin.
            </p>
          </div>
        </div>

        <div className="divide-y divide-white/10">
          {staffMembers.map((m) => {
            const isSelf =
              m.email.toLowerCase() === currentUserEmail.toLowerCase();

            if (editingId === m.id) {
              return (
                <ProfileEditForm
                  key={m.id}
                  member={m}
                  onDone={() => setEditingId(null)}
                />
              );
            }

            return (
              <div
                key={m.id}
                className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-start"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-serif text-base font-medium text-white">
                      {m.fullName}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 border px-2 py-0.5 text-[10px] tracking-wider uppercase ${
                        m.role === "owner"
                          ? "border-brand-500/40 bg-brand-700/25 text-brand-100"
                          : "border-white/15 bg-white/[0.04] text-fog"
                      }`}
                    >
                      {m.role === "owner" ? (
                        <>
                          <Shield aria-hidden className="size-3 text-brand-500" />
                          Mağaza Sahibi
                        </>
                      ) : (
                        <>
                          <UserCheck aria-hidden className="size-3" />
                          Satış Personeli
                        </>
                      )}
                    </span>

                    {m.isActive ? (
                      <span className="inline-flex items-center gap-1 border border-emerald-400/35 bg-emerald-950/35 px-2 py-0.5 text-[10px] text-emerald-200">
                        <CheckCircle2 aria-hidden className="size-3" />
                        Aktif
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 border border-red-400/35 bg-red-950/35 px-2 py-0.5 text-[10px] text-red-200">
                        <PauseCircle aria-hidden className="size-3" />
                        Pasif (Giriş Kapalı)
                      </span>
                    )}

                    {isSelf && (
                      <span className="text-[10px] text-brand-500">
                        (Aktif Oturumunuz)
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-fog">
                    <span className="font-medium text-white">{m.title}</span> ·{" "}
                    <code className="font-mono text-[11px] text-fog">
                      {m.email}
                    </code>
                    {m.phone ? ` · ${m.phone}` : ""}
                  </p>

                  {m.notes && (
                    <p className="text-[11px] text-muted">{m.notes}</p>
                  )}

                  <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-muted">
                    <span>
                      Tamamlanan Satış:{" "}
                      <strong className="text-white tabular-nums">
                        {m.completedSalesCount} fiş
                      </strong>{" "}
                      (
                      <strong className="text-emerald-300 tabular-nums">
                        {formatCurrencyFromKurus(m.completedSalesRevenueKurus)}
                      </strong>
                      )
                    </span>
                    <span>Kayıt: {formatDateTR(m.createdAt)}</span>
                    {m.lastLoginAt && (
                      <span>Son Giriş: {formatDateTR(m.lastLoginAt)}</span>
                    )}
                  </div>
                </div>

                {/* Sağ İşlemler */}
                <div className="flex flex-col items-start gap-2 sm:items-end">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditingId(m.id)}
                      className="inline-flex items-center gap-1 border border-white/15 bg-white/[0.03] px-2.5 py-1 text-[11px] text-fog hover:bg-white/10 hover:text-white"
                    >
                      <Pencil aria-hidden className="size-3" />
                      Profil
                    </button>
                    <PasswordResetRow staffId={m.id} />

                    {!isSelf && (
                      <>
                        <form action={updateStaffRoleAction}>
                          <input type="hidden" name="staffId" value={m.id} />
                          <input
                            type="hidden"
                            name="role"
                            value={m.role === "owner" ? "staff" : "owner"}
                          />
                          <button
                            type="submit"
                            className="border border-white/15 bg-white/[0.03] px-2.5 py-1 text-[11px] text-fog hover:bg-white/10 hover:text-white"
                          >
                            {m.role === "owner"
                              ? "Satıcı Rolüne Al"
                              : "Yönetici Yap"}
                          </button>
                        </form>

                        <form action={toggleStaffActiveAction}>
                          <input type="hidden" name="staffId" value={m.id} />
                          <button
                            type="submit"
                            className="inline-flex items-center gap-1 border border-white/15 bg-white/[0.03] px-2.5 py-1 text-[11px] text-fog hover:bg-white/10 hover:text-white"
                          >
                            {m.isActive ? (
                              <>
                                <PauseCircle aria-hidden className="size-3" />
                                Pasife Al
                              </>
                            ) : (
                              <>
                                <PlayCircle aria-hidden className="size-3" />
                                Aktif Et
                              </>
                            )}
                          </button>
                        </form>

                        <form action={deleteStaffMemberAction}>
                          <input type="hidden" name="staffId" value={m.id} />
                          <button
                            type="submit"
                            title="Personel kaydını sil"
                            className="inline-flex items-center border border-red-400/25 bg-red-950/20 p-1.5 text-red-300 hover:bg-red-950/50"
                          >
                            <Trash2 aria-hidden className="size-3.5" />
                          </button>
                        </form>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
