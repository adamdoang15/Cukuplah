"use client";

import { Info, Plus } from "lucide-react";
import { formatIDR } from "@/lib/formatters";

interface SavingsSummaryCardProps {
  totalSavings: number;
  totalTarget: number;
  mainBalance: number;
  onNewGoal: () => void;
}

export function SavingsSummaryCard({
  totalSavings,
  totalTarget,
  mainBalance,
  onNewGoal,
}: SavingsSummaryCardProps) {
  const overallPct = totalTarget > 0 ? Math.min(100, Math.round((totalSavings / totalTarget) * 100)) : 0;

  return (
    <>
      <section className="hero-gradient rounded-[24px] p-4 text-white relative overflow-hidden shadow-md">
        <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-[#BDE8F5]/20 blur-2xl pointer-events-none" />
        <div className="relative z-10 flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-medium text-[#BDE8F5]">Total Target Tabungan</p>
            <p className="text-2xl font-extrabold mt-0.5">{formatIDR(totalSavings)}</p>
            <p className="text-[11px] text-[#BDE8F5]/90 mt-1">
              {overallPct}% dari total target {formatIDR(totalTarget)}
            </p>
          </div>
          <button
            type="button"
            onClick={onNewGoal}
            className="min-h-[44px] px-3.5 rounded-xl bg-white text-[#0F2854] text-xs font-bold shadow-sm hover:bg-[#BDE8F5] active:scale-95 transition flex items-center gap-1 shrink-0"
          >
            <Plus className="w-4 h-4" />
            Target Baru
          </button>
        </div>
        <div className="relative z-10 mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between text-[11px]">
          <span className="text-[#BDE8F5]/90">Saldo Utama Tersedia untuk Setor:</span>
          <span className="font-bold text-white">{formatIDR(mainBalance)}</span>
        </div>
      </section>

      <div className="bg-sky-50 border border-sky-200/80 rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5 text-[11px] text-[#0F2854]">
        <Info className="w-4 h-4 text-[#1C4D8D] shrink-0" />
        <span>
          Setor tabungan memotong <b>Saldo Utama</b> &amp; tidak memotong batas Anggaran Bulanan.
        </span>
      </div>
    </>
  );
}
