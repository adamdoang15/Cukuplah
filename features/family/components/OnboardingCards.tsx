"use client";

import { useActionState } from "react";
import { Home } from "lucide-react";
import { createFamilyAction, type ActionState } from "../actions";

const initialState: ActionState = {};

export function OnboardingCards() {
  const [state, formAction, pending] = useActionState(createFamilyAction, initialState);

  return (
    <div className="w-full max-w-[400px] bg-white rounded-[28px] border border-slate-200/80 p-6 shadow-[0_20px_50px_-15px_rgba(15,40,84,0.2)] space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl hero-gradient flex items-center justify-center shadow-sm">
          <Home className="w-5 h-5 text-[#BDE8F5]" />
        </div>
        <div>
          <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
            Siapkan Kas Keluarga
          </h1>
          <p className="text-xs text-slate-500">Buat dompet kas keluarga Anda</p>
        </div>
      </div>

      {state.error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
          {state.error}
        </div>
      )}

      <form action={formAction} className="space-y-3.5">
        <div>
          <label htmlFor="familyName" className="text-xs font-bold text-slate-700">
            Nama Keluarga
          </label>
          <input
            id="familyName"
            name="familyName"
            type="text"
            required
            placeholder="Misal: Keluarga Harmoni"
            className="w-full min-h-[46px] mt-1 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4988C4]/40 focus:border-[#1C4D8D]"
          />
        </div>
        <p className="text-[11px] text-slate-500">
          Kategori pemasukan &amp; pengeluaran default akan disiapkan otomatis. Setelah ini Anda bisa menambahkan akun anggota di menu Pengaturan.
        </p>
        <button
          type="submit"
          disabled={pending}
          className="w-full min-h-[48px] rounded-2xl hero-gradient text-white text-sm font-bold shadow-md active:scale-[0.98] transition disabled:opacity-60"
        >
          {pending ? "Menyiapkan..." : "Buat Kas Keluarga"}
        </button>
      </form>
    </div>
  );
}
