"use client";

import { useActionState } from "react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { formatDateIndo } from "@/lib/formatters";
import { confirmRecurringAction, type RecurringActionResult } from "../actions";
import type { RecurringWithRelations } from "../queries";

interface ConfirmReminderModalProps {
  reminder: RecurringWithRelations | null;
  todayIso: string;
  onClose: () => void;
  onSuccess: (msg: string) => void;
}

const initialResult: RecurringActionResult = {};

export function ConfirmReminderModal({
  reminder,
  todayIso,
  onClose,
  onSuccess,
}: ConfirmReminderModalProps) {
  const [state, formAction, pending] = useActionState(
    async (prev: RecurringActionResult, formData: FormData) => {
      const res = await confirmRecurringAction(prev, formData);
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
      open={Boolean(reminder)}
      onClose={onClose}
      title="Konfirmasi Transaksi Rutin"
      subtitle="Sesuaikan nominal aktual jika berbeda dari estimasi."
    >
      {reminder && (
        <>
          {state.error && (
            <div className="mb-3 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700">
              {state.error}
            </div>
          )}

          <form action={formAction} className="space-y-3.5">
            <input type="hidden" name="recurringId" value={reminder.id} />

            <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200">
              <p className="text-xs font-bold text-slate-900">{reminder.title}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {reminder.category?.name ?? reminder.savings_goal?.name ?? "Rutin"} • Jadwal:{" "}
                {formatDateIndo(reminder.next_run_date, todayIso)}
              </p>
            </div>

            <div>
              <label htmlFor="rem-amount" className="text-[11px] font-bold text-slate-600">
                Nominal Aktual (IDR)
              </label>
              <div className="mt-1">
                <CurrencyInput
                  key={reminder.id}
                  id="rem-amount"
                  name="actualAmount"
                  defaultValue={reminder.amount}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={pending}
              className="w-full min-h-[48px] rounded-2xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold shadow-md active:scale-[0.98] transition disabled:opacity-60"
            >
              {pending ? "Mencatat..." : "Konfirmasi & Catat Sekarang"}
            </button>
          </form>
        </>
      )}
    </BottomSheet>
  );
}
