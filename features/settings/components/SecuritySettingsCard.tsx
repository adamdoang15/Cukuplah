"use client";

import { useActionState, useRef, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { ToastBanner } from "@/components/ui/ToastBanner";
import { changePasswordAction } from "../accountActions";
import type { SettingsActionResult } from "../actions";

const initialResult: SettingsActionResult = {};

export function SecuritySettingsCard() {
  const [toast, setToast] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const [state, formAction, pending] = useActionState(
    async (prev: SettingsActionResult, formData: FormData) => {
      const res = await changePasswordAction(prev, formData);
      if (res.success) {
        formRef.current?.reset();
        setToast(res.success);
        setTimeout(() => setToast(null), 3200);
      }
      return res;
    },
    initialResult,
  );

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-4 md:p-5 shadow-sm space-y-4">
      {toast && <ToastBanner message={toast} variant="success" />}

      <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
        <span className="w-9 h-9 rounded-xl bg-sky-50 text-[#1C4D8D] flex items-center justify-center shrink-0">
          <ShieldCheck className="w-4 h-4" />
        </span>
        <div>
          <h2 className="text-sm font-bold text-slate-900">Kata Sandi &amp; Keamanan</h2>
          <p className="text-[11px] text-slate-500">Perbarui kata sandi akun Anda secara berkala</p>
        </div>
      </div>

      {state.error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
          {state.error}
        </div>
      )}

      <form ref={formRef} action={formAction} className="space-y-3.5">
        <div>
          <label htmlFor="cur-pass" className="text-xs font-bold text-slate-700">
            Kata Sandi Saat Ini
          </label>
          <input
            id="cur-pass"
            name="currentPassword"
            type="password"
            required
            minLength={6}
            className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4988C4]/40 focus:border-[#1C4D8D]"
          />
        </div>

        <div>
          <label htmlFor="new-pass" className="text-xs font-bold text-slate-700">
            Kata Sandi Baru
          </label>
          <input
            id="new-pass"
            name="newPassword"
            type="password"
            required
            minLength={6}
            placeholder="Minimal 6 karakter"
            className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4988C4]/40 focus:border-[#1C4D8D]"
          />
        </div>

        <div>
          <label htmlFor="conf-pass" className="text-xs font-bold text-slate-700">
            Ulangi Kata Sandi Baru
          </label>
          <input
            id="conf-pass"
            name="confirmPassword"
            type="password"
            required
            minLength={6}
            className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4988C4]/40 focus:border-[#1C4D8D]"
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="min-h-[46px] px-5 rounded-2xl hero-gradient text-white text-xs font-bold shadow-sm active:scale-[0.98] transition disabled:opacity-60"
        >
          {pending ? "Memperbarui..." : "Ubah Kata Sandi"}
        </button>
      </form>
    </section>
  );
}
