"use client";

import { KeyRound, Trash2 } from "lucide-react";
import { useActionState, useState, useTransition } from "react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { ToastBanner } from "@/components/ui/ToastBanner";
import type { FamilyMemberInfo } from "@/features/family/queries";
import { updateFamilyNameAction } from "../accountActions";
import {
  removeFamilyMemberAction,
  resetMemberPasswordAction,
  type SettingsActionResult,
} from "../actions";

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
  const [toast, setToast] = useState<{ msg: string; variant: "success" | "error" } | null>(null);
  const [resetTarget, setResetTarget] = useState<FamilyMemberInfo | null>(null);
  const [removeTarget, setRemoveTarget] = useState<FamilyMemberInfo | null>(null);
  const [isRemoving, startRemoveTransition] = useTransition();

  function showToast(msg: string, variant: "success" | "error" = "success") {
    setToast({ msg, variant });
    setTimeout(() => setToast(null), 3000);
  }

  const [state, formAction, pending] = useActionState(
    async (prev: SettingsActionResult, formData: FormData) => {
      const res = await updateFamilyNameAction(prev, formData);
      if (res.success) showToast(res.success);
      return res;
    },
    initialResult,
  );

  const [resetState, resetFormAction, resetPending] = useActionState(
    async (prev: SettingsActionResult, formData: FormData) => {
      const res = await resetMemberPasswordAction(prev, formData);
      if (res.success) {
        setResetTarget(null);
        showToast(res.success);
      }
      return res;
    },
    initialResult,
  );

  function handleConfirmRemove() {
    if (!removeTarget) return;
    startRemoveTransition(async () => {
      const res = await removeFamilyMemberAction(removeTarget.userId);
      setRemoveTarget(null);
      if (res.success) showToast(res.success);
      else if (res.error) showToast(res.error, "error");
    });
  }

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-4 md:p-5 shadow-sm space-y-4">
      {toast && <ToastBanner message={toast.msg} variant={toast.variant} />}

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
            {m.userId === currentUserId ? (
              <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Anda
              </span>
            ) : (
              isHead && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setResetTarget(m)}
                    aria-label={`Reset sandi ${m.fullName}`}
                    title={`Reset sandi ${m.fullName}`}
                    className="inline-flex items-center justify-center gap-1 min-w-[44px] min-h-[44px] px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-[11px] font-semibold text-slate-700 transition"
                  >
                    <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Reset Sandi</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRemoveTarget(m)}
                    aria-label={`Hapus ${m.fullName}`}
                    title={`Hapus ${m.fullName}`}
                    className="inline-flex items-center justify-center gap-1 min-w-[44px] min-h-[44px] px-2.5 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-[11px] font-semibold text-rose-700 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Hapus</span>
                  </button>
                </div>
              )
            )}
          </div>
        ))}
      </div>

      <BottomSheet
        open={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        title="Reset Sandi Anggota"
        subtitle={resetTarget ? `Atur ulang kata sandi untuk ${resetTarget.fullName}` : undefined}
      >
        {resetTarget && (
          <form key={resetTarget.userId} action={resetFormAction} className="space-y-3">
            <input type="hidden" name="memberId" value={resetTarget.userId} />
            <div>
              <label
                htmlFor="reset-member-password"
                className="block text-xs font-semibold text-slate-600 mb-1"
              >
                Password Baru
              </label>
              <input
                id="reset-member-password"
                name="newPassword"
                type="password"
                autoComplete="new-password"
                minLength={6}
                required
                placeholder="Minimal 6 karakter"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:border-indigo-500"
              />
            </div>
            {resetState.error && (
              <p className="text-xs text-rose-600 font-semibold">{resetState.error}</p>
            )}
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={resetPending}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold transition"
              >
                {resetPending ? "Menyimpan..." : "Simpan Password"}
              </button>
            </div>
          </form>
        )}
      </BottomSheet>

      <BottomSheet
        open={Boolean(removeTarget)}
        onClose={() => !isRemoving && setRemoveTarget(null)}
        title="Hapus Anggota?"
        subtitle={removeTarget ? `${removeTarget.fullName} akan kehilangan akses ke keluarga ini.` : undefined}
      >
        {removeTarget && (
          <div className="space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed">
              Akses login dan notifikasi <strong>{removeTarget.fullName}</strong> akan dicabut.
              Riwayat transaksi yang pernah dicatat tetap tersimpan rapi di laporan keluarga.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={isRemoving}
                onClick={() => setRemoveTarget(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isRemoving}
                onClick={handleConfirmRemove}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold transition"
              >
                {isRemoving ? "Menghapus..." : "Hapus Anggota"}
              </button>
            </div>
          </div>
        )}
      </BottomSheet>
    </section>
  );
}
