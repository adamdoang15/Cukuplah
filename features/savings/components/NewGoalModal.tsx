"use client";

import { useActionState } from "react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import type { SavingsGoalRow } from "@/types/database.types";
import { createSavingsGoalAction, updateSavingsGoalAction, type SavingsActionResult } from "../actions";

interface NewGoalModalProps {
  open: boolean;
  onClose: () => void;
  editGoal?: SavingsGoalRow | null;
  onSuccess: (msg: string) => void;
}

const initialResult: SavingsActionResult = {};

function NewGoalForm({
  onClose,
  editGoal,
  onSuccess,
}: Omit<NewGoalModalProps, "open">) {
  const isEdit = Boolean(editGoal);
  const [state, formAction, pending] = useActionState(
    async (prev: SavingsActionResult, formData: FormData) => {
      const action = isEdit ? updateSavingsGoalAction : createSavingsGoalAction;
      const res = await action(prev, formData);
      if (res.success) {
        onClose();
        onSuccess(res.success);
      }
      return res;
    },
    initialResult,
  );

  return (
    <>
      {state.error && (
        <div className="mb-3 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700">
          {state.error}
        </div>
      )}

      <form action={formAction} className="space-y-3.5">
        {editGoal && <input type="hidden" name="id" value={editGoal.id} />}
        <div>
          <label htmlFor="goal-name" className="text-[11px] font-bold text-slate-600">
            Nama Target Tabungan
          </label>
          <input
            id="goal-name"
            name="name"
            type="text"
            required
            defaultValue={editGoal?.name ?? ""}
            placeholder="Misal: Dana Darurat, Masuk Sekolah"
            className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
          />
        </div>

        <div>
          <label htmlFor="goal-target" className="text-[11px] font-bold text-slate-600">
            Target Nominal (IDR)
          </label>
          <div className="mt-1">
            <CurrencyInput
              id="goal-target"
              name="targetAmount"
              defaultValue={editGoal?.target_amount ?? 0}
              placeholder="5.000.000"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="goal-date" className="text-[11px] font-bold text-slate-600">
              Tenggat Waktu
            </label>
            <input
              id="goal-date"
              name="targetDate"
              type="date"
              defaultValue={editGoal?.target_date ?? ""}
              className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
            />
          </div>
          <div>
            <label htmlFor="goal-icon" className="text-[11px] font-bold text-slate-600">
              Ikon &amp; Warna
            </label>
            <select
              id="goal-icon"
              name="iconColor"
              defaultValue={editGoal ? `${editGoal.icon}|${editGoal.color}` : "piggy-bank|#1C4D8D"}
              className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800"
            >
              <option value="piggy-bank|#1C4D8D">Celengan (Biru)</option>
              <option value="home|#0F766E">Rumah (Teal)</option>
              <option value="plane|#7C3AED">Liburan (Ungu)</option>
              <option value="shield-check|#059669">Proteksi (Hijau)</option>
              <option value="graduation-cap|#4F46E5">Pendidikan (Indigo)</option>
              <option value="wrench|#D97706">Kendaraan (Oranye)</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="w-full min-h-[48px] rounded-2xl hero-gradient text-white text-sm font-bold shadow-md active:scale-[0.98] transition disabled:opacity-60"
        >
          {pending ? "Menyimpan..." : "Simpan Target Tabungan"}
        </button>
      </form>
    </>
  );
}

export function NewGoalModal(props: NewGoalModalProps) {
  return (
    <BottomSheet
      open={props.open}
      onClose={props.onClose}
      title={props.editGoal ? "Edit Target Tabungan" : "Buat Target Tabungan Baru"}
    >
      {props.open && (
        <NewGoalForm
          key={props.editGoal?.id ?? "new"}
          onClose={props.onClose}
          editGoal={props.editGoal}
          onSuccess={props.onSuccess}
        />
      )}
    </BottomSheet>
  );
}
