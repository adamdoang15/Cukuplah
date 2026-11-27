"use client";

import { useActionState, useState } from "react";
import { ToastBanner } from "@/components/ui/ToastBanner";
import type { FamilyMemberInfo } from "@/features/family/queries";
import { updateFamilyNameAction } from "../accountActions";
import type { SettingsActionResult } from "../actions";

interface FamilyMembersCardProps {
  familyName: string;
  members: FamilyMemberInfo[];
  currentUserId: string;
  headUserId: string | null;
  isHead: boolean;
}

const initialResult: SettingsActionResult = {};

export function FamilyMembersCard({
  familyName,
  members,
  currentUserId,
  headUserId,
  isHead,
}: FamilyMembersCardProps) {
  const [toast, setToast] = useState<string | null>(null);
  const [state, formAction, pending] = useActionState(
    async (prev: SettingsActionResult, formData: FormData) => {
      const res = await updateFamilyNameAction(prev, formData);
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

      {isHead && (
        <form action={formAction} className="pb-4 border-b border-slate-100 space-y-2">
          <label htmlFor="fam-name" className="text-xs font-bold text-slate-700">
            Nama Keluarga
          </label>
          {state.error && <p className="text-xs text-rose-600">{state.error}</p>}
          <div className="flex gap-2">
            <input
              id="fam-name"
              name="familyName"
              type="text"
              required
              defaultValue={familyName}
              className="flex-1 min-h-[44px] px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900"
            />
            <button
              type="submit"
              disabled={pending}
              className="min-h-[44px] px-4 rounded-xl hero-gradient text-white text-xs font-bold shrink-0 disabled:opacity-60"
            >
              {pending ? "..." : "Simpan"}
            </button>
          </div>
        </form>
      )}

      <div>
        <h2 className="text-xs font-bold text-slate-900 truncate">
          {familyName} ({members.length} Anggota)
        </h2>
        <p className="text-[11px] text-slate-500">Daftar anggota yang terhubung ke kas keluarga</p>
      </div>

      <div className="space-y-2">
        {members.map((m) => (
          <div
            key={m.userId}
            className="flex items-center justify-between p-3 rounded-2xl border border-slate-200 bg-slate-50/70"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="w-9 h-9 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
                style={{ backgroundColor: m.color }}
              >
                {m.initial}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">{m.fullName}</p>
                <p className="text-[11px] text-slate-500">
                  {m.userId === headUserId ? "Kepala Keluarga" : "Anggota Keluarga"}
                </p>
              </div>
            </div>
            {m.userId === currentUserId && (
              <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Anda
              </span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
