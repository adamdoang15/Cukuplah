"use client";

import { Pencil } from "lucide-react";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { formatIDR } from "@/lib/formatters";
import type { BudgetWithSpent } from "../queries";

interface BudgetCategoryCardProps {
  budget: BudgetWithSpent;
  remainingDays: number;
  onEdit: (categoryId: string) => void;
}

export function BudgetCategoryCard({ budget, remainingDays, onEdit }: BudgetCategoryCardProps) {
  const { category: cat, spent, limitAmount } = budget;
  const pct = Math.round((spent / limitAmount) * 100);
  const diff = limitAmount - spent;

  let statusLabel = "Aman";
  let statusClass = "bg-emerald-50 text-emerald-700 border-emerald-200";
  let barColor = "bg-emerald-500";
  let noteClass = "text-slate-500";
  let detailNote = `Sisa batas belanja ${formatIDR(diff)}`;

  if (pct >= 100) {
    statusLabel = "Melebihi Batas";
    statusClass = "bg-rose-50 text-rose-700 border-rose-200";
    barColor = "bg-rose-500";
    noteClass = "text-rose-600";
    detailNote = `Melebihi batas ${formatIDR(Math.abs(diff))}`;
  } else if (pct >= 75) {
    const dailyQuota = Math.floor(diff / Math.max(1, remainingDays));
    statusLabel = "Waspada";
    statusClass = "bg-amber-50 text-amber-700 border-amber-200";
    barColor = "bg-amber-500";
    noteClass = "text-amber-700";
    detailNote = `Batas aman harian: ${formatIDR(dailyQuota)}/hari (${remainingDays} hari tersisa)`;
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-sm space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${cat.color}18`, color: cat.color }}
          >
            <CategoryIcon name={cat.icon} className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-900 truncate">{cat.name}</p>
            <p className="text-[11px] text-slate-500">
              {formatIDR(spent)} / {formatIDR(limitAmount)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusClass}`}>
            {statusLabel} {pct}%
          </span>
          <button
            type="button"
            onClick={() => onEdit(cat.id)}
            aria-label={`Edit batas belanja ${cat.name}`}
            className="w-11 h-11 md:w-9 md:h-9 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 flex items-center justify-center"
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
        <div
          className={`h-full rounded-full ${barColor} transition-all duration-500`}
          style={{ width: `${Math.min(100, pct)}%` }}
        />
      </div>

      <p className={`text-[11px] font-medium ${noteClass}`}>{detailNote}</p>
    </div>
  );
}
