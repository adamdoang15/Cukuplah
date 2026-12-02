"use client";

import { useActionState } from "react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { createFamilyMemberAction, type SettingsActionResult } from "../actions";

interface AddMemberModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (msg: string) => void;
}

const initialResult: SettingsActionResult = {};

export function AddMemberModal({ open, onClose, onSuccess }: AddMemberModalProps) {
  const [state, formAction, pending] = useActionState(
    async (prev: SettingsActionResult, formData: FormData) => {
      const res = await createFamilyMemberAction(prev, formData);
      if (res.success) {
        onClose();
        onSuccess(res.success);
      }
      return res;
    },
    initialResult,
  );

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Tambah Akun Anggota"
      subtitle="Anggota baru bisa langsung login menggunakan email & password ini."
    >
      {state.error && (
        <div className="mb-3 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
          {state.error}
        </div>
      )}
      <form action={formAction} className="space-y-3">
        <div>
          <label htmlFor="mem-name" className="text-[11px] font-bold text-slate-600">
            Nama Lengkap / Panggilan
          </label>
          <input
            id="mem-name"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            placeholder="Misal: Siti Rahma (Ibu)"
            className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
          />
        </div>
        <div>
          <label htmlFor="mem-email" className="text-[11px] font-bold text-slate-600">
            Email Login
          </label>
          <input
            id="mem-email"
            name="email"
            type="email"
            autoComplete="email"
            spellCheck={false}
            required
            placeholder="ibu@keluarga.id"
            className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
          />
        </div>
        <div>
          <label htmlFor="mem-pass" className="text-[11px] font-bold text-slate-600">
            Password Awal
          </label>
          <input
            id="mem-pass"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            placeholder="Minimal 6 karakter"
            className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
          />
        </div>
        <button
          type="submit"
          disabled={pending}
          className="w-full min-h-[48px] rounded-2xl hero-gradient text-white text-sm font-bold shadow-md disabled:opacity-60"
        >
          {pending ? "Membuat Akun..." : "Buat Akun Anggota"}
        </button>
      </form>
    </BottomSheet>
  );
}
