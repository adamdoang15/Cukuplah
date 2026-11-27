"use client";

import { Copy, Plus } from "lucide-react";
import { formatCompactIDR, formatIDR } from "@/lib/formatters";

interface BudgetSummaryCardProps {
  totalBudget: number;
  totalSpent: number;
  copyPending: boolean;
  onCopyLastMonth: () => void;
  onOpenModal: () => void;
}

export function BudgetSummaryCard({
  totalBudget,
  totalSpent,
  copyPending,
  onCopyLastMonth,
  onOpenModal,
}: BudgetSummaryCardProps) {
  const totalPct = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;
  const remaining = totalBudget - totalSpent;

  let barColor = "bg-emerald-500";
  if (totalPct >= 100) barColor = "bg-rose-500";
  else if (totalPct >= 75) barColor = "bg-amber-500";

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold text-slate-500">
            Total Belanja vs Batas Anggaran
          </p>
          <p className="text-lg font-extrabold text-slate-900 mt-0.5">{formatIDR(totalSpent)}</p>
          <p className="text-[11px] text-slate-500">
            dari batas anggaran <b>{formatIDR(totalBudget)}</b> ({totalPct}%)
          </p>
        </div>
        <span
          className={`text-xs font-bold px-2.5 py-1 rounded-xl ${
            remaining >= 0 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
          }`}
        >
          {remaining >= 0
            ? `Sisa ${formatCompactIDR(remaining)}`
            : `Lebih ${formatCompactIDR(Math.abs(remaining))}`}
        </span>
      </div>

      <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
        <div
          className={`h-full rounded-full ${barColor} transition-all duration-500`}
          style={{ width: `${Math.min(100, totalPct)}%` }}
        />
      </div>

      <div className="grid grid-cols-2 gap-2 pt-1">
        <button
          type="button"
          disabled={copyPending}
          onClick={onCopyLastMonth}
          className="min-h-[44px] rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-semibold active:scale-95 transition flex items-center justify-center gap-1.5 disabled:opacity-60"
        >
          <Copy className="w-3.5 h-3.5" />
          {copyPending ? "Menyalin..." : "Salin Bulan Lalu"}
        </button>
        <button
          type="button"
          onClick={onOpenModal}
          className="min-h-[44px] rounded-xl hero-gradient text-white text-xs font-semibold shadow-sm active:scale-95 transition flex items-center justify-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Atur Batas
        </button>
      </div>
    </section>
  );
}
