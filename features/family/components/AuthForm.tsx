"use client";

import { useActionState } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { loginAction, type ActionState } from "../actions";

const initialState: ActionState = {};

export function AuthForm() {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <div className="w-full max-w-[400px] bg-white rounded-[28px] border border-slate-200/80 p-6 shadow-[0_20px_50px_-15px_rgba(15,40,84,0.2)] space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200/80 text-[#0F2854] flex items-center justify-center shadow-sm shrink-0">
          <BrandLogo className="w-9 h-9" />
        </div>
        <div>
          <h1 className="text-lg font-extrabold tracking-tight text-[#0F2854]">Cukuplah</h1>
          <p className="text-xs font-medium text-slate-500">cukup hari ini, tenang masa depan</p>
        </div>
      </div>

      {state.error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
          {state.error}
        </div>
      )}

      <form action={formAction} className="space-y-3.5">
        <div>
          <label htmlFor="email" className="text-xs font-bold text-slate-700">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            placeholder="nama@email.com"
            className="w-full min-h-[46px] mt-1 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4988C4]/40 focus:border-[#1C4D8D]"
          />
        </div>

        <div>
          <label htmlFor="password" className="text-xs font-bold text-slate-700">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            placeholder="Minimal 6 karakter"
            className="w-full min-h-[46px] mt-1 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4988C4]/40 focus:border-[#1C4D8D]"
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="w-full min-h-[48px] rounded-2xl hero-gradient text-white text-sm font-bold shadow-md active:scale-[0.98] transition disabled:opacity-60"
        >
          {pending ? "Memproses..." : "Masuk"}
        </button>
      </form>

      <p className="text-center text-[11px] text-slate-400">
        Akun anggota keluarga dibuat oleh Kepala Keluarga di menu Pengaturan.
      </p>
    </div>
  );
}
