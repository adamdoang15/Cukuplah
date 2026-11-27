"use client";

import { useActionState, useState } from "react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import type { CategoryRow, SavingsGoalRow } from "@/types/database.types";
import { createRecurringAction, type RecurringActionResult } from "../actions";

interface NewRecurringModalProps {
  open: boolean;
  onClose: () => void;
  categories: CategoryRow[];
  goals: SavingsGoalRow[];
  todayIso: string;
  onSuccess: (msg: string) => void;
}
const initialResult: RecurringActionResult = {};

function NewRecurringForm({ onClose, categories, goals, todayIso, onSuccess }: Omit<NewRecurringModalProps, "open">) {
  const [txType, setTxType] = useState<"CASH_OUT" | "CASH_IN" | "SAVINGS_DEPOSIT">("CASH_OUT");
  const [state, formAction, pending] = useActionState(
    async (prev: RecurringActionResult, formData: FormData) => {
      const res = await createRecurringAction(prev, formData);
      if (res.success) {
        onClose();
        onSuccess(res.success);
      }
      return res;
    },
    initialResult,
  );

  const filteredCats = categories.filter((c) =>
    txType === "CASH_IN" ? c.type === "INCOME" : c.type === "EXPENSE",
  );

  return (
    <>
      {state.error && (
        <div className="mb-3 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700">
          {state.error}
        </div>
      )}

      <form action={formAction} className="space-y-3">
        <div>
          <label htmlFor="rec-title" className="text-[11px] font-bold text-slate-600">
            Nama Tagihan / Pemasukan
          </label>
          <input
            id="rec-title"
            name="title"
            type="text"
            required
            placeholder="Misal: Token Listrik, WiFi Rumah, Gaji"
            className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="rec-type" className="text-[11px] font-bold text-slate-600">
              Tipe
            </label>
            <select
              id="rec-type"
              name="type"
              value={txType}
              onChange={(e) => setTxType(e.target.value as typeof txType)}
              className="w-full min-h-[44px] mt-1 px-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800"
            >
              <option value="CASH_OUT">Pengeluaran</option>
              <option value="CASH_IN">Pemasukan</option>
              <option value="SAVINGS_DEPOSIT">Setor Tabungan</option>
            </select>
          </div>
          <div>
            <label htmlFor="rec-mode" className="text-[11px] font-bold text-slate-600">
              Mode Eksekusi
            </label>
            <select
              id="rec-mode"
              name="executionMode"
              className="w-full min-h-[44px] mt-1 px-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800"
            >
              <option value="REMINDER">Pengingat (Konfirmasi 1-Klik)</option>
              <option value="AUTO">Otomatis</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="rec-amount" className="text-[11px] font-bold text-slate-600">
            Estimasi Nominal (IDR)
          </label>
          <div className="mt-1">
            <CurrencyInput id="rec-amount" name="amount" placeholder="250.000" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {txType === "SAVINGS_DEPOSIT" ? (
            <div>
              <label htmlFor="rec-goal" className="text-[11px] font-bold text-slate-600">
                Target Tabungan
              </label>
              {goals.length > 0 ? (
                <select
                  id="rec-goal"
                  name="savingsGoalId"
                  className="w-full min-h-[44px] mt-1 px-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800"
                >
                  {goals.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              ) : (
                <p className="mt-1 text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-2">
                  Belum ada target tabungan. Buat di menu Tabungan dulu.
                </p>
              )}
            </div>
          ) : (
            <div>
              <label htmlFor="rec-cat" className="text-[11px] font-bold text-slate-600">
                Kategori
              </label>
              <select
                id="rec-cat"
                name="categoryId"
                className="w-full min-h-[44px] mt-1 px-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800"
              >
                {filteredCats.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="rec-freq" className="text-[11px] font-bold text-slate-600">
              Frekuensi
            </label>
            <select
              id="rec-freq"
              name="frequency"
              className="w-full min-h-[44px] mt-1 px-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800"
            >
              <option value="MONTHLY">Bulanan</option>
              <option value="WEEKLY">Mingguan</option>
              <option value="YEARLY">Tahunan</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="rec-date" className="text-[11px] font-bold text-slate-600">
            Tanggal Eksekusi Berikutnya
          </label>
          <input
            id="rec-date"
            name="nextRunDate"
            type="date"
            defaultValue={todayIso}
            className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
          />
        </div>

        <button
          type="submit"
          disabled={pending || (txType === "SAVINGS_DEPOSIT" && goals.length === 0)}
          className="w-full min-h-[48px] rounded-2xl hero-gradient text-white text-sm font-bold shadow-md active:scale-[0.98] transition disabled:opacity-60"
        >
          {pending ? "Menyimpan..." : "Simpan Jadwal Rutin"}
        </button>
      </form>
    </>
  );
}

export function NewRecurringModal(props: NewRecurringModalProps) {
  return (
    <BottomSheet open={props.open} onClose={props.onClose} title="Tambah Jadwal Rutin">
      {props.open && <NewRecurringForm {...props} />}
    </BottomSheet>
  );
}
