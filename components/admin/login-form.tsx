"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock, ShieldCheck, UserCheck } from "lucide-react";

interface LoginFormProps {
  devPreviewEnabled: boolean;
  defaultOwnerEmail: string;
  defaultStaffEmail: string;
  defaultPreviewPassword: string;
}

function RoleLoginCard({
  role,
  title,
  subtitle,
  defaultEmail,
  defaultPassword,
  isSelected,
  onSelect,
}: {
  role: "owner" | "staff";
  title: string;
  subtitle: string;
  defaultEmail: string;
  defaultPassword: string;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState(defaultPassword);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const Icon = role === "owner" ? ShieldCheck : UserCheck;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsPending(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setError(data.error ?? "Giriş yapılamadı. Lütfen tekrar deneyin.");
        setIsPending(false);
        return;
      }

      // Çerezin tüm sonraki rota geçişlerinde tarayıcı tarafından gönderilmesi
      // ve istemci router önbelleğinin temizlenmesi için tam sayfa yönlendirmesi
      window.location.assign("/admin");
    } catch {
      setError("Sunucuya bağlanılamadı. Lütfen tekrar deneyin.");
      setIsPending(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      onClick={onSelect}
      className={`flex flex-col justify-between space-y-3 border p-4 transition-all sm:space-y-4 sm:p-5 ${
        isSelected
          ? "border-brand-500 bg-[#171c24] ring-1 ring-brand-500/30"
          : "border-white/12 bg-[#151920] hover:border-white/30"
      }`}
    >
      <div className="space-y-3 sm:space-y-4">
        <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-2.5 sm:pb-3">
          <div className="flex items-center gap-2.5">
            <span
              className={`flex size-8 shrink-0 items-center justify-center border sm:size-9 ${
                role === "owner"
                  ? "border-brand-500/40 bg-brand-700/20 text-brand-500"
                  : "border-white/15 bg-white/[0.04] text-fog"
              }`}
            >
              <Icon aria-hidden className="size-4" />
            </span>
            <div>
              <h2 className="font-serif text-base text-white sm:text-lg">
                {title}
              </h2>
              <p className="text-[10px] leading-snug text-fog sm:text-[11px]">
                {subtitle}
              </p>
            </div>
          </div>
          {isSelected && (
            <span className="hidden shrink-0 border border-brand-500/40 bg-brand-700/20 px-2 py-0.5 text-[10px] font-medium tracking-wider text-brand-100 uppercase md:inline-block">
              Seçili
            </span>
          )}
        </div>

        <div>
          <label
            htmlFor={`email-${role}`}
            className="mb-1 block text-[10px] font-medium tracking-wider text-fog uppercase sm:mb-1.5 sm:text-[11px]"
          >
            Kullanıcı E-Posta
          </label>
          <input
            id={`email-${role}`}
            name="email"
            type="email"
            required
            autoComplete="username"
            value={email}
            onFocus={onSelect}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={
              role === "owner" ? "yonetici@magaza.com" : "personel@magaza.com"
            }
            className="w-full border border-white/20 bg-[#10141a] px-3 py-2 text-sm text-white placeholder:text-muted focus:border-brand-500 focus:outline-none sm:py-2.5"
          />
        </div>

        <div>
          <label
            htmlFor={`password-${role}`}
            className="mb-1 block text-[10px] font-medium tracking-wider text-fog uppercase sm:mb-1.5 sm:text-[11px]"
          >
            Şifre
          </label>
          <div className="relative">
            <input
              id={`password-${role}`}
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onFocus={onSelect}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-white/20 bg-[#10141a] py-2 pr-10 pl-3 text-sm text-white placeholder:text-muted focus:border-brand-500 focus:outline-none sm:py-2.5"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-fog hover:text-white"
            >
              {showPassword ? (
                <EyeOff aria-hidden className="size-4" />
              ) : (
                <Eye aria-hidden className="size-4" />
              )}
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="border border-red-400/40 bg-red-950/40 p-2.5 text-xs leading-5 text-red-200"
          >
            {error}
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className={`inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors disabled:opacity-50 sm:py-3 sm:text-xs sm:tracking-[0.16em] ${
          role === "owner"
            ? "bg-brand-600 text-white hover:bg-brand-700"
            : "border border-white/25 bg-white/[0.08] text-white hover:bg-white/15"
        }`}
      >
        <Lock aria-hidden className="size-3.5" />
        {isPending
          ? "Giriş yapılıyor..."
          : role === "owner"
            ? "Mağaza Sahibi Girişi"
            : "Satış Personeli Girişi"}
      </button>
    </form>
  );
}

export function AdminLoginForm({
  devPreviewEnabled,
  defaultOwnerEmail,
  defaultStaffEmail,
  defaultPreviewPassword,
}: LoginFormProps) {
  const [selectedRole, setSelectedRole] = useState<"owner" | "staff">("owner");

  return (
    <div className="space-y-3">
      {/* Mobil için kibar rol seçici sekme (yalnızca tek form gösterir) */}
      <div
        role="tablist"
        aria-label="Giriş rolü seçimi"
        className="grid grid-cols-2 gap-1.5 border border-white/10 bg-[#12161c] p-1 md:hidden"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedRole === "owner"}
          onClick={() => setSelectedRole("owner")}
          className={`flex items-center justify-center gap-1.5 py-2 text-xs font-medium transition-colors ${
            selectedRole === "owner"
              ? "bg-brand-600 text-white"
              : "text-fog hover:text-white"
          }`}
        >
          <ShieldCheck aria-hidden className="size-3.5" />
          Mağaza Sahibi
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={selectedRole === "staff"}
          onClick={() => setSelectedRole("staff")}
          className={`flex items-center justify-center gap-1.5 py-2 text-xs font-medium transition-colors ${
            selectedRole === "staff"
              ? "bg-white/15 text-white"
              : "text-fog hover:text-white"
          }`}
        >
          <UserCheck aria-hidden className="size-3.5" />
          Satış Personeli
        </button>
      </div>

      {/* Mobilde yalnızca seçili sekme kutusu, masaüstünde iki kutu yan yana */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className={selectedRole === "owner" ? "block" : "hidden md:block"}>
          <RoleLoginCard
            role="owner"
            title="Mağaza Sahibi"
            subtitle="Tam yetki · Maliyet, ciro, personel & ayarlar"
            defaultEmail={devPreviewEnabled ? defaultOwnerEmail : ""}
            defaultPassword={devPreviewEnabled ? defaultPreviewPassword : ""}
            isSelected={selectedRole === "owner"}
            onSelect={() => setSelectedRole("owner")}
          />
        </div>

        <div className={selectedRole === "staff" ? "block" : "hidden md:block"}>
          <RoleLoginCard
            role="staff"
            title="Satış Personeli"
            subtitle="Mağaza içi POS satış, stok & halı kataloğu"
            defaultEmail={devPreviewEnabled ? defaultStaffEmail : ""}
            defaultPassword={devPreviewEnabled ? defaultPreviewPassword : ""}
            isSelected={selectedRole === "staff"}
            onSelect={() => setSelectedRole("staff")}
          />
        </div>
      </div>
    </div>
  );
}
