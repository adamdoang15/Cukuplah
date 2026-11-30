"use client";

import { MinusCircle, PiggyBank, PlusCircle } from "lucide-react";

interface QuickActionsRowProps {
  onCashIn: () => void;
  onCashOut: () => void;
  onSavingsDeposit: () => void;
}

export function QuickActionsRow({
  onCashIn,
  onCashOut,
  onSavingsDeposit,
}: QuickActionsRowProps) {
  return (
    <section className="grid grid-cols-3 gap-2.5">
      <button
        type="button"
        onClick={onCashIn}
        className="min-h-[76px] bg-white rounded-2xl border border-slate-200/80 p-3 flex flex-col items-center justify-center gap-1.5 shadow-sm hover:border-emerald-300 hover:bg-emerald-50/40 active:scale-95 transition-transform"
      >
        <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
          <PlusCircle className="w-5 h-5" />
        </span>
        <span className="text-[11px] font-bold text-slate-800">Pemasukan</span>
      </button>

      <button
        type="button"
        onClick={onCashOut}
        className="min-h-[76px] bg-white rounded-2xl border border-slate-200/80 p-3 flex flex-col items-center justify-center gap-1.5 shadow-sm hover:border-rose-300 hover:bg-rose-50/40 active:scale-95 transition-transform"
      >
        <span className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
          <MinusCircle className="w-5 h-5" />
        </span>
        <span className="text-[11px] font-bold text-slate-800">Pengeluaran</span>
      </button>

      <button
        type="button"
        onClick={onSavingsDeposit}
        className="min-h-[76px] bg-white rounded-2xl border border-slate-200/80 p-3 flex flex-col items-center justify-center gap-1.5 shadow-sm hover:border-sky-300 hover:bg-sky-50/50 active:scale-95 transition-transform"
      >
        <span className="w-9 h-9 rounded-xl bg-sky-50 text-[#1C4D8D] flex items-center justify-center">
          <PiggyBank className="w-5 h-5" />
        </span>
        <span className="text-[11px] font-bold text-slate-800">Tabungan</span>
      </button>
    </section>
  );
}
