"use client";

import { useActionState, useState } from "react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { formatIDR } from "@/lib/formatters";
import type { SavingsGoalRow } from "@/types/database.types";
import { transferSavingsAction, type SavingsActionResult } from "../actions";

export type SavingsActionType = "SAVINGS_DEPOSIT" | "SAVINGS_WITHDRAW" | "SAVINGS_EXPENSE";

interface SavingsActionDrawerProps {
  open: boolean;
  onClose: () => void;
  actionType: SavingsActionType;
  initialGoalId: string;
  goals: SavingsGoalRow[];
  mainBalance: number;
  todayIso: string;
  onSuccess: (msg: string) => void;
}

const TITLES: Record<SavingsActionType, string> = {
  SAVINGS_DEPOSIT: "Setor ke Target Tabungan",
  SAVINGS_WITHDRAW: "Tarik ke Saldo Utama",
  SAVINGS_EXPENSE: "Pakai Dana Tabungan",
};

const initialResult: SavingsActionResult = {};

function SavingsActionForm({
  onClose,
  actionType,
  initialGoalId,
  goals,
  mainBalance,
  todayIso,
  onSuccess,
}: Omit<SavingsActionDrawerProps, "open">) {
  const [selectedGoalId, setSelectedGoalId] = useState(initialGoalId || goals[0]?.id || "");
  const [state, formAction, pending] = useActionState(
    async (prev: SavingsActionResult, formData: FormData) => {
      const res = await transferSavingsAction(prev, formData);
      if (res.success) {
        onClose();
        onSuccess(res.success);
      }
      return res;
    },
    initialResult,
  );

  const activeGoal = goals.find((g) => g.id === selectedGoalId) ?? goals[0];
  const maxVal = actionType === "SAVINGS_DEPOSIT" ? mainBalance : (activeGoal?.current_amount ?? 0);

  const hint =
    actionType === "SAVINGS_DEPOSIT"
      ? `Memotong Saldo Utama (${formatIDR(mainBalance)}) dan menambah saldo target tabungan.`
      : actionType === "SAVINGS_WITHDRAW"
        ? `Mengembalikan dana dari tabungan (${formatIDR(activeGoal?.current_amount ?? 0)}) ke Saldo Utama.`
        : `Menggunakan dana tabungan (${formatIDR(activeGoal?.current_amount ?? 0)}) langsung untuk tujuannya tanpa memotong Saldo Utama maupun Anggaran.`;

  return (
    <>
      <div className="bg-sky-50 border border-sky-200/80 rounded-2xl p-3 text-[11px] text-[#0F2854] mb-3.5">
        {hint}
      </div>

      {state.error && (
        <div className="mb-3 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700">
          {state.error}
        </div>
      )}

      <form action={formAction} className="space-y-3.5">
        <input type="hidden" name="type" value={actionType} />
        <input type="hidden" name="transactionDate" value={todayIso} />

        <div>
          <label htmlFor="sav-goal" className="text-[11px] font-bold text-slate-600">
            Pilih Target Tabungan
          </label>
          <select
            id="sav-goal"
            name="savingsGoalId"
            value={activeGoal?.id ?? ""}
            onChange={(e) => setSelectedGoalId(e.target.value)}
            className="w-full min-h-[46px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800"
          >
            {goals.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} (Terkumpul: {formatIDR(g.current_amount)})
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label htmlFor="sav-amount" className="text-[11px] font-bold text-slate-600">
              Nominal (IDR)
            </label>
            <span className="text-[11px] font-semibold text-[#1C4D8D]">Maks: {formatIDR(maxVal)}</span>
          </div>
          <CurrencyInput
            id="sav-amount"
            name="amount"
            quickAmounts={[100_000, 250_000, 500_000, 1_000_000]}
          />
        </div>

        <div>
          <label htmlFor="sav-note" className="text-[11px] font-bold text-slate-600">
            Catatan
          </label>
          <input
            id="sav-note"
            name="note"
            type="text"
            placeholder="Catatan opsional..."
            className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
          />
        </div>

        <button
          type="submit"
          disabled={pending || goals.length === 0}
          className="w-full min-h-[48px] rounded-2xl hero-gradient text-white text-sm font-bold shadow-md active:scale-[0.98] transition disabled:opacity-60"
        >
          {pending
            ? "Memproses..."
            : `Konfirmasi ${
                actionType === "SAVINGS_DEPOSIT"
                  ? "Setoran"
                  : actionType === "SAVINGS_WITHDRAW"
                    ? "Penarikan"
                    : "Pemakaian Dana"
              }`}
        </button>
      </form>
    </>
  );
}

export function SavingsActionDrawer(props: SavingsActionDrawerProps) {
  return (
    <BottomSheet open={props.open} onClose={props.onClose} title={TITLES[props.actionType]}>
      {props.open && (
        <SavingsActionForm
          key={`${props.actionType}-${props.initialGoalId}`}
          onClose={props.onClose}
          actionType={props.actionType}
          initialGoalId={props.initialGoalId}
          goals={props.goals}
          mainBalance={props.mainBalance}
          todayIso={props.todayIso}
          onSuccess={props.onSuccess}
        />
      )}
    </BottomSheet>
  );
}
