"use client";

import { Plus, Trash2 } from "lucide-react";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { formatDateIndo, formatIDR } from "@/lib/formatters";
import type { RecurringWithRelations } from "../queries";

interface RecurringListProps {
  items: RecurringWithRelations[];
  todayIso: string;
  skipPending: boolean;
  onNew: () => void;
  onConfirm: (item: RecurringWithRelations) => void;
  onSkip: (id: string) => void;
  onDelete: (id: string) => void;
}

const FREQ_LABEL = { WEEKLY: "Mingguan", MONTHLY: "Bulanan", YEARLY: "Tahunan" };

export function RecurringList({
  items,
  todayIso,
  skipPending,
  onNew,
  onConfirm,
  onSkip,
  onDelete,
}: RecurringListProps) {
  return (
    <div className="space-y-3">
      <section className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Jadwal Transaksi Rutin</h2>
          <p className="text-[11px] text-slate-500">{items.length} jadwal aktif (Otomatis &amp; Pengingat)</p>
        </div>
        <button
          type="button"
          onClick={onNew}
          className="min-h-[44px] px-3.5 rounded-xl hero-gradient text-white text-xs font-semibold shadow-sm active:scale-95 transition flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Jadwal Baru
        </button>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-xs text-slate-500">
            Belum ada jadwal rutin. Tambahkan gaji, listrik, atau setoran tabungan rutin.
          </div>
        ) : (
          items.map((r) => {
            const isIncome = r.type === "CASH_IN";
            const isSavings = r.type === "SAVINGS_DEPOSIT";
            const isDue = r.execution_mode === "REMINDER" && r.next_run_date <= todayIso;

            return (
              <div
                key={r.id}
                className={`bg-white rounded-2xl border p-3.5 shadow-sm space-y-2.5 ${
                  isDue ? "border-amber-300 ring-2 ring-amber-100" : "border-slate-200/80"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isIncome
                          ? "bg-emerald-50 text-emerald-600"
                          : isSavings
                            ? "bg-sky-50 text-[#1C4D8D]"
                            : "bg-rose-50 text-rose-600"
                      }`}
                    >
                      <CategoryIcon
                        name={isSavings ? "piggy-bank" : (r.category?.icon ?? "repeat")}
                        className="w-4 h-4"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="text-xs font-bold text-slate-900 truncate">{r.title}</h3>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                            r.execution_mode === "AUTO"
                              ? "bg-sky-50 text-[#1C4D8D] border-sky-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          }`}
                        >
                          {r.execution_mode === "AUTO" ? "Otomatis" : "Pengingat"}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {FREQ_LABEL[r.frequency]} • Berikutnya:{" "}
                        <b className={isDue ? "text-amber-700" : "text-slate-700"}>
                          {formatDateIndo(r.next_run_date, todayIso)}
                        </b>
                      </p>
                      {r.savings_goal && (
                        <p className="text-[10px] text-[#1C4D8D] mt-0.5">
                          Tujuan: {r.savings_goal.name}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <p
                      className={`text-xs font-extrabold whitespace-nowrap ${
                        isIncome ? "text-emerald-600" : isSavings ? "text-[#1C4D8D]" : "text-slate-900"
                      }`}
                    >
                      {isIncome ? "+" : ""}
                      {formatIDR(r.amount)}
                    </p>
                    <button
                      type="button"
                      disabled={skipPending}
                      onClick={() => onDelete(r.id)}
                      aria-label={`Hapus jadwal ${r.title}`}
                      className="w-8 h-8 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {isDue && (
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => onConfirm(r)}
                      className="flex-1 min-h-[40px] rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold active:scale-95 transition"
                    >
                      Konfirmasi &amp; Catat
                    </button>
                    <button
                      type="button"
                      disabled={skipPending}
                      onClick={() => onSkip(r.id)}
                      className="min-h-[40px] px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold active:scale-95 transition disabled:opacity-60"
                    >
                      Lewati
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
