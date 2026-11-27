"use client";

import { useActionState, useState } from "react";
import { ToastBanner } from "@/components/ui/ToastBanner";
import { updateProfileAction } from "../accountActions";
import type { SettingsActionResult } from "../actions";

interface ProfileSettingsCardProps {
  fullName: string;
  email: string;
  initial: string;
  color: string;
  isHead: boolean;
}

const initialResult: SettingsActionResult = {};

export function ProfileSettingsCard({
  fullName,
  email,
  initial,
  color,
  isHead,
}: ProfileSettingsCardProps) {
  const [toast, setToast] = useState<string | null>(null);

  const [state, formAction, pending] = useActionState(
    async (prev: SettingsActionResult, formData: FormData) => {
      const res = await updateProfileAction(prev, formData);
      if (res.success) {
        setToast(res.success);
        setTimeout(() => setToast(null), 3000);
      }
      return res;
    },
    initialResult,
  );

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-4 md:p-5 shadow-sm space-y-4">
      {toast && <ToastBanner message={toast} variant="success" />}

      <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
        <span
          className="w-12 h-12 rounded-full text-white text-base font-bold flex items-center justify-center shrink-0"
          style={{ backgroundColor: color }}
        >
          {initial}
        </span>
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-slate-900 truncate">{fullName}</h2>
          <p className="text-xs text-slate-500">
            {isHead ? "Kepala Keluarga" : "Anggota Keluarga"}
          </p>
        </div>
      </div>

      {state.error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
          {state.error}
        </div>
      )}

      <form action={formAction} className="space-y-3.5">
        <div>
          <label htmlFor="prof-name" className="text-xs font-bold text-slate-700">
            Nama Lengkap / Panggilan
          </label>
          <input
            id="prof-name"
            name="fullName"
            type="text"
            required
            defaultValue={fullName}
            className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4988C4]/40 focus:border-[#1C4D8D]"
          />
        </div>

        <div>
          <label htmlFor="prof-email" className="text-xs font-bold text-slate-700">
            Email Akun
          </label>
          <input
            id="prof-email"
            type="email"
            value={email}
            disabled
            className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-100 border border-slate-200 text-sm text-slate-500 cursor-not-allowed"
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="min-h-[46px] px-5 rounded-2xl hero-gradient text-white text-xs font-bold shadow-sm active:scale-[0.98] transition disabled:opacity-60"
        >
          {pending ? "Menyimpan..." : "Simpan Profil"}
        </button>
      </form>
    </section>
  );
}
