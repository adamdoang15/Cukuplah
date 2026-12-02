"use client";

import Link from "next/link";
import { ArrowDownToLine, Calendar, ChevronRight, CornerUpLeft, Pencil, ShoppingBag, Trash2 } from "lucide-react";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { getMonthsRemaining, getRecommendedMonthly } from "@/lib/calculations";
import { formatDateIndo, formatIDR } from "@/lib/formatters";
import type { SavingsGoalRow } from "@/types/database.types";

interface SavingsGoalCardProps {
  goal: SavingsGoalRow;
  currentYear: number;
  currentMonth: number;
  todayIso: string;
  onEdit: (goal: SavingsGoalRow) => void;
  onDelete: (goal: SavingsGoalRow) => void;
  onAction: (action: "SAVINGS_DEPOSIT" | "SAVINGS_WITHDRAW" | "SAVINGS_EXPENSE", goalId: string) => void;
}

export function SavingsGoalCard({
  goal,
  currentYear,
  currentMonth,
  todayIso,
  onEdit,
  onDelete,
  onAction,
}: SavingsGoalCardProps) {
  const pct = Math.min(100, Math.round((goal.current_amount / goal.target_amount) * 100));
  const remaining = Math.max(0, goal.target_amount - goal.current_amount);
  const monthsLeft = getMonthsRemaining(goal.target_date, currentYear, currentMonth);
  const recommended = getRecommendedMonthly(
    goal.target_amount,
    goal.current_amount,
    goal.target_date,
    currentYear,
    currentMonth,
  );
  const isCompleted = goal.status === "COMPLETED" || goal.current_amount >= goal.target_amount;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm space-y-3">
      <div className="flex items-start justify-between gap-2">
        <Link href={`/savings/${goal.id}`} className="flex items-center gap-3 min-w-0 flex-1 group active:opacity-75 transition">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${goal.color}18`, color: goal.color }}
          >
            <CategoryIcon name={goal.icon} className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <h3 className="text-sm font-bold text-slate-900 truncate group-hover:text-[#1C4D8D]">
                {goal.name}
              </h3>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              Target: {goal.target_date ? formatDateIndo(goal.target_date, todayIso) : "Fleksibel"}
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-1 shrink-0">
          <span
            className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
              isCompleted
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-sky-50 text-[#1C4D8D] border-sky-200"
            }`}
          >
            {isCompleted ? "Tercapai" : "Berjalan"}
          </span>
          <button
            type="button"
            onClick={() => onEdit(goal)}
            aria-label={`Edit target ${goal.name}`}
            className="w-11 h-11 md:w-8 md:h-8 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 flex items-center justify-center"
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(goal)}
            aria-label={`Hapus target ${goal.name}`}
            className="w-11 h-11 md:w-8 md:h-8 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div>
        <div className="flex items-baseline justify-between text-xs mb-1.5">
          <span className="font-extrabold text-slate-900">{formatIDR(goal.current_amount)}</span>
          <span className="text-[11px] text-slate-500">
            dari {formatIDR(goal.target_amount)} (<b className="text-slate-800">{pct}%</b>)
          </span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${pct}%`, backgroundColor: isCompleted ? "#059669" : goal.color }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 bg-slate-50 rounded-xl p-2.5 border border-slate-100">
        <div>
          <p className="text-[10px] text-slate-500">Sisa Kekurangan</p>
          <p className={`text-xs font-bold mt-0.5 ${remaining === 0 ? "text-emerald-600" : "text-slate-800"}`}>
            {remaining === 0 ? "Target Tercapai!" : formatIDR(remaining)}
          </p>
        </div>
        <div>
          <p className="text-[10px] text-slate-500">Rekomendasi / Bulan</p>
          <p className="text-xs font-bold text-[#1C4D8D] mt-0.5">
            {remaining === 0
              ? "Rp 0"
              : recommended && monthsLeft
                ? `${formatIDR(recommended)} (${monthsLeft} bln)`
                : "Fleksibel"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 pt-0.5">
        <button
          type="button"
          onClick={() => onAction("SAVINGS_DEPOSIT", goal.id)}
          className="min-h-[44px] rounded-xl bg-[#0F2854] hover:bg-[#1C4D8D] text-white text-xs font-semibold active:scale-95 transition flex items-center justify-center gap-1"
        >
          <ArrowDownToLine className="w-3.5 h-3.5" />
          Setor
        </button>
        <button
          type="button"
          onClick={() => onAction("SAVINGS_WITHDRAW", goal.id)}
          className="min-h-[44px] rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold active:scale-95 transition flex items-center justify-center gap-1"
        >
          <CornerUpLeft className="w-3.5 h-3.5" />
          Tarik
        </button>
        <button
          type="button"
          onClick={() => onAction("SAVINGS_EXPENSE", goal.id)}
          className="min-h-[44px] rounded-xl bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-800 text-xs font-semibold active:scale-95 transition flex items-center justify-center gap-1"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          Belanjakan
        </button>
      </div>
    </div>
  );
}
