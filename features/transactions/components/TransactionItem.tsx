"use client";

import { Pencil, Trash2 } from "lucide-react";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { formatDateIndo, formatIDR } from "@/lib/formatters";
import type { FamilyMemberInfo } from "@/features/family/queries";
import type { TransactionWithRelations } from "../queries";

interface TransactionItemProps {
  tx: TransactionWithRelations;
  members: FamilyMemberInfo[];
  todayIso: string;
  onEdit?: (tx: TransactionWithRelations) => void;
  onDelete?: (tx: TransactionWithRelations) => void;
}

export function TransactionItem({ tx, members, todayIso, onEdit, onDelete }: TransactionItemProps) {
  const member = members.find((m) => m.userId === tx.created_by);
  const authorName = (member?.fullName ?? tx.author?.full_name ?? "Anggota").split(" ")[0];
  const authorInitial = member?.initial ?? authorName.charAt(0).toUpperCase();
  const authorColor = member?.color ?? "#1C4D8D";

  let icon = tx.category?.icon ?? "tag";
  let iconColor = tx.category?.color ?? "#64748B";
  let iconBg = `${iconColor}18`;
  let subtitle = tx.category?.name ?? "Lainnya";
  let amountClass = "text-slate-900";
  let sign = "";
  let pill: { label: string; cls: string } | null = null;

  if (tx.type === "CASH_IN") {
    iconColor = "#059669";
    iconBg = "#ECFDF5";
    amountClass = "text-emerald-600";
    sign = "+";
  } else if (tx.type === "CASH_OUT") {
    amountClass = "text-rose-600";
    sign = "-";
  } else if (tx.type === "SAVINGS_DEPOSIT") {
    icon = "piggy-bank";
    iconColor = "#1C4D8D";
    iconBg = "#E0F2FE";
    subtitle = `Setor • ${tx.savings_goal?.name ?? "Tabungan"}`;
    amountClass = "text-[#1C4D8D]";
    sign = "→ ";
    pill = { label: "Tabungan", cls: "bg-sky-50 text-[#1C4D8D] border-sky-200/70" };
  } else if (tx.type === "SAVINGS_WITHDRAW") {
    icon = "corner-up-left";
    iconColor = "#0284C7";
    iconBg = "#F0F9FF";
    subtitle = `Tarik • ${tx.savings_goal?.name ?? "Tabungan"}`;
    amountClass = "text-sky-700";
    sign = "← ";
    pill = { label: "Tarik", cls: "bg-sky-50 text-sky-700 border-sky-200/70" };
  } else if (tx.type === "SAVINGS_EXPENSE") {
    icon = "shopping-bag";
    iconColor = "#D97706";
    iconBg = "#FFFBEB";
    subtitle = `Dipakai • ${tx.savings_goal?.name ?? "Tabungan"}`;
    amountClass = "text-amber-700";
    sign = "-";
    pill = { label: "Pakai Tabungan", cls: "bg-amber-50 text-amber-700 border-amber-200/70" };
  }

  const canEdit = (tx.type === "CASH_IN" || tx.type === "CASH_OUT") && Boolean(onEdit);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-3 flex items-center gap-3 shadow-[0_1px_2px_rgba(15,40,84,0.03)]">
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
        style={{ backgroundColor: iconBg, color: iconColor }}
      >
        <CategoryIcon name={icon} className="w-4 h-4" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-xs font-semibold text-slate-900 truncate">{tx.note || subtitle}</p>
          {pill && (
            <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md border ${pill.cls}`}>
              {pill.label}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
          <span className="text-[11px] text-slate-500 truncate">{subtitle}</span>
          <span className="text-slate-300">•</span>
          <span className="text-[11px] text-slate-400">{formatDateIndo(tx.transaction_date, todayIso)}</span>
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
            <span
              className="w-3.5 h-3.5 rounded-full text-white text-[9px] flex items-center justify-center font-bold"
              style={{ backgroundColor: authorColor }}
            >
              {authorInitial}
            </span>
            {authorName}
          </span>
        </div>
      </div>

      <div className="text-right shrink-0 flex items-center gap-1">
        <p className={`text-xs font-bold ${amountClass} whitespace-nowrap`}>
          {sign}
          {formatIDR(tx.amount)}
        </p>
        {canEdit && (
          <button
            type="button"
            onClick={() => onEdit?.(tx)}
            aria-label="Edit transaksi"
            className="w-11 h-11 md:w-8 md:h-8 rounded-xl text-slate-400 hover:text-[#1C4D8D] hover:bg-sky-50 active:scale-95 transition flex items-center justify-center"
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(tx)}
            aria-label="Hapus transaksi"
            className="w-11 h-11 md:w-8 md:h-8 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 active:scale-95 transition flex items-center justify-center"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
