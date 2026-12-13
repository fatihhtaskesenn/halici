"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import {
  loginAdminAction,
  type AuthActionState,
} from "@/features/auth/actions";

interface LoginFormProps {
  devPreviewEnabled: boolean;
  defaultOwnerEmail: string;
  defaultStaffEmail: string;
  defaultPreviewPassword: string;
}

const initialState: AuthActionState = {};

export function AdminLoginForm({
  devPreviewEnabled,
  defaultOwnerEmail,
  defaultStaffEmail,
  defaultPreviewPassword,
}: LoginFormProps) {
  const [role, setRole] = useState<"owner" | "staff">("owner");
  const [email, setEmail] = useState(
    devPreviewEnabled ? defaultOwnerEmail : ""
  );
  const [password, setPassword] = useState(
    devPreviewEnabled ? defaultPreviewPassword : ""
  );
  const [showPassword, setShowPassword] = useState(false);

  const [state, formAction, isPending] = useActionState(
    loginAdminAction,
    initialState
  );

  const handleRoleSwitch = (nextRole: "owner" | "staff") => {
    setRole(nextRole);
    if (devPreviewEnabled) {
      setEmail(nextRole === "owner" ? defaultOwnerEmail : defaultStaffEmail);
      setPassword(defaultPreviewPassword);
    }
  };

  return (
    <form action={formAction} className="space-y-5">
      {devPreviewEnabled && (
        <div className="space-y-2.5 border border-brand-500/30 bg-brand-700/10 p-3.5 text-xs">
          <div className="flex items-center gap-2 font-medium text-brand-100">
            <ShieldCheck aria-hidden className="size-4 text-brand-500" />
            <span>Hızlı Giriş Rolü (Yerel Önizleme)</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleRoleSwitch("owner")}
              className={`border px-3 py-2 text-left text-xs transition-colors ${
                role === "owner"
                  ? "border-brand-500 bg-brand-700/30 font-medium text-white"
                  : "border-white/15 bg-white/[0.02] text-fog hover:text-white"
              }`}
            >
              Mağaza Sahibi
              <span className="block text-[10px] text-fog">
                Tam yetki (maliyet & ciro açık)
              </span>
            </button>
            <button
              type="button"
              onClick={() => handleRoleSwitch("staff")}
              className={`border px-3 py-2 text-left text-xs transition-colors ${
                role === "staff"
                  ? "border-brand-500 bg-brand-700/30 font-medium text-white"
                  : "border-white/15 bg-white/[0.02] text-fog hover:text-white"
              }`}
            >
              Satış Personeli
              <span className="block text-[10px] text-fog">
                Stok & satış (finans kısıtlı)
              </span>
            </button>
          </div>
          <input type="hidden" name="previewRole" value={role} />
        </div>
      )}

      <div>
        <label
          htmlFor="email"
          className="mb-1.5 block text-xs font-medium tracking-wider text-fog uppercase"
        >
          Kullanıcı E-Posta
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="ornek@magaza.com"
          className="w-full border border-white/20 bg-[#14181f] px-3.5 py-2.5 text-base text-white placeholder:text-muted focus:border-brand-500 focus:outline-none sm:text-sm"
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-1.5 block text-xs font-medium tracking-wider text-fog uppercase"
        >
          Şifre
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-white/20 bg-[#14181f] py-2.5 pr-11 pl-3.5 text-base text-white placeholder:text-muted focus:border-brand-500 focus:outline-none sm:text-sm"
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

      {state.error && (
        <div
          role="alert"
          className="border border-red-400/40 bg-red-950/40 p-3 text-xs leading-5 text-red-200"
        >
          {state.error}
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex w-full items-center justify-center gap-2 bg-brand-600 px-5 py-3 text-xs font-semibold tracking-[0.18em] text-white uppercase transition-colors hover:bg-brand-700 disabled:opacity-50"
      >
        <Lock aria-hidden className="size-4" />
        {isPending ? "Giriş yapılıyor..." : "Yönetim Paneline Giriş Yap"}
      </button>
    </form>
  );
}
