"use client";

import { useActionState, useState } from "react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import type { CategoryRow } from "@/types/database.types";
import { upsertBudgetAction, type BudgetActionResult } from "../actions";
import type { BudgetWithSpent } from "../queries";

interface BudgetModalProps {
  open: boolean;
  onClose: () => void;
  presetCatId?: string;
  categories: CategoryRow[];
  existingBudgets: BudgetWithSpent[];
  month: number;
  year: number;
  onSuccess: (msg: string) => void;
}

const initialResult: BudgetActionResult = {};

function BudgetModalForm({
  onClose,
  presetCatId,
  categories,
  existingBudgets,
  month,
  year,
  onSuccess,
}: Omit<BudgetModalProps, "open">) {
  const [catId, setCatId] = useState(presetCatId || categories[0]?.id || "");
  const [state, formAction, pending] = useActionState(
    async (prev: BudgetActionResult, formData: FormData) => {
      const res = await upsertBudgetAction(prev, formData);
      if (res.success) {
        onClose();
        onSuccess(res.success);
      }
      return res;
    },
    initialResult,
  );

  const existing = existingBudgets.find((b) => b.categoryId === catId);

  return (
    <>
      {state.error && (
        <div className="mb-3 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700">
          {state.error}
        </div>
      )}

      <form action={formAction} className="space-y-3.5">
        <input type="hidden" name="month" value={month} />
        <input type="hidden" name="year" value={year} />

        <div>
          <label htmlFor="bdg-cat" className="text-[11px] font-bold text-slate-600">
            Kategori Pengeluaran
          </label>
          <select
            id="bdg-cat"
            name="categoryId"
            value={catId}
            onChange={(e) => setCatId(e.target.value)}
            className="w-full min-h-[46px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="bdg-limit" className="text-[11px] font-bold text-slate-600">
            Batas Maksimal Bulan Ini (IDR)
          </label>
          <div className="mt-1">
            <CurrencyInput
              key={catId}
              id="bdg-limit"
              name="limitAmount"
              defaultValue={existing?.limitAmount ?? 0}
              placeholder="1.500.000"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="w-full min-h-[48px] rounded-2xl hero-gradient text-white text-sm font-bold shadow-md active:scale-[0.98] transition disabled:opacity-60"
        >
          {pending ? "Menyimpan..." : "Simpan Batas Belanja"}
        </button>
      </form>
    </>
  );
}

export function BudgetModal(props: BudgetModalProps) {
  return (
    <BottomSheet open={props.open} onClose={props.onClose} title="Atur Batas Belanja Bulanan">
      {props.open && (
        <BudgetModalForm
          key={props.presetCatId ?? "default"}
          onClose={props.onClose}
          presetCatId={props.presetCatId}
          categories={props.categories}
          existingBudgets={props.existingBudgets}
          month={props.month}
          year={props.year}
          onSuccess={props.onSuccess}
        />
      )}
    </BottomSheet>
  );
}
