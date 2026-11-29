"use client";

import { useActionState, useState } from "react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { CurrencyInput } from "@/components/ui/CurrencyInput";
import { formatIDR } from "@/lib/formatters";
import type { CategoryRow } from "@/types/database.types";
import {
  createTransactionAction,
  updateTransactionAction,
  type TxActionResult,
} from "../actions";
import type { TransactionWithRelations } from "../queries";
import { CategoryGridPicker } from "./CategoryGridPicker";

interface TransactionDrawerProps {
  open: boolean;
  onClose: () => void;
  initialType?: "CASH_IN" | "CASH_OUT";
  editTx?: TransactionWithRelations | null;
  categories: CategoryRow[];
  mainBalance: number;
  activeUserName: string;
  todayIso: string;
  onSuccess: (msg: string) => void;
}

const initialResult: TxActionResult = {};

function TransactionDrawerForm({
  onClose,
  initialType = "CASH_OUT",
  editTx,
  categories,
  todayIso,
  onSuccess,
}: Omit<TransactionDrawerProps, "open" | "mainBalance" | "activeUserName">) {
  const isEdit = Boolean(editTx);
  const [txType, setTxType] = useState<"CASH_IN" | "CASH_OUT">(
    editTx?.type === "CASH_IN" ? "CASH_IN" : initialType,
  );
  const matchingCats = categories.filter((c) => c.type === (txType === "CASH_IN" ? "INCOME" : "EXPENSE"));
  const [selectedCatId, setSelectedCatId] = useState<string>(
    editTx?.category_id ?? matchingCats[0]?.id ?? "",
  );

  const [state, formAction, pending] = useActionState(
    async (prev: TxActionResult, formData: FormData) => {
      const action = isEdit ? updateTransactionAction : createTransactionAction;
      const res = await action(prev, formData);
      if (res.success) {
        onClose();
        onSuccess(res.success);
      }
      return res;
    },
    initialResult,
  );

  const activeCatId = matchingCats.some((c) => c.id === selectedCatId)
    ? selectedCatId
    : (matchingCats[0]?.id ?? "");
  const isIn = txType === "CASH_IN";

  return (
    <>
      <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-2xl mb-4">
        <button
          type="button"
          onClick={() => setTxType("CASH_OUT")}
          className={`min-h-[42px] rounded-xl text-xs font-bold transition ${!isIn ? "bg-rose-600 text-white shadow-sm" : "text-slate-600"
            }`}
        >
          Pengeluaran
        </button>
        <button
          type="button"
          onClick={() => setTxType("CASH_IN")}
          className={`min-h-[42px] rounded-xl text-xs font-bold transition ${isIn ? "bg-emerald-600 text-white shadow-sm" : "text-slate-600"
            }`}
        >
          Pemasukan
        </button>
      </div>

      {state.error && (
        <div className="mb-3 rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700">
          {state.error}
        </div>
      )}

      <form action={formAction} className="space-y-3.5">
        {editTx && <input type="hidden" name="id" value={editTx.id} />}
        <input type="hidden" name="type" value={txType} />
        <input type="hidden" name="categoryId" value={activeCatId} />

        <div>
          <label htmlFor="tx-amount" className="text-[11px] font-bold text-slate-600">
            Nominal (IDR)
          </label>
          <div className="mt-1">
            <CurrencyInput
              id="tx-amount"
              name="amount"
              defaultValue={editTx?.amount ?? 0}
              quickAmounts={[50_000, 100_000, 250_000, 500_000]}
            />
          </div>
        </div>

        <CategoryGridPicker
          categories={matchingCats}
          selectedId={activeCatId}
          onSelect={setSelectedCatId}
        />

        <div className="grid grid-cols-5 gap-2">
          <div className="col-span-2">
            <label htmlFor="tx-date" className="text-[11px] font-bold text-slate-600">
              Tanggal
            </label>
            <input
              id="tx-date"
              name="transactionDate"
              type="date"
              defaultValue={editTx?.transaction_date ?? todayIso}
              className="w-full min-h-[44px] mt-1 px-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800"
            />
          </div>
          <div className="col-span-3">
            <label htmlFor="tx-note" className="text-[11px] font-bold text-slate-600">
              Catatan (Opsional)
            </label>
            <input
              id="tx-note"
              name="note"
              type="text"
              defaultValue={editTx?.note ?? ""}
              placeholder={isIn ? "Misal: Gaji bulanan, THR" : "Misal: Belanja lauk"}
              className="w-full min-h-[44px] mt-1 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={pending}
          className={`w-full min-h-[48px] rounded-2xl text-white text-sm font-bold shadow-md active:scale-[0.98] transition disabled:opacity-60 ${isIn ? "bg-emerald-600 hover:bg-emerald-700" : "bg-[#0F2854] hover:bg-[#1C4D8D]"
            }`}
        >
          {pending ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : `Simpan ${isIn ? "Pemasukan" : "Pengeluaran"}`}
        </button>
      </form>
    </>
  );
}

export function TransactionDrawer(props: TransactionDrawerProps) {
  return (
    <BottomSheet
      open={props.open}
      onClose={props.onClose}
      title={props.editTx ? "Edit Transaksi" : "Catat Transaksi Cepat"}
      subtitle={`Penginput: ${props.activeUserName} • Saldo: ${formatIDR(props.mainBalance)}`}
    >
      {props.open && (
        <TransactionDrawerForm
          key={`${props.editTx?.id ?? "new"}-${props.initialType ?? "CASH_OUT"}`}
          onClose={props.onClose}
          initialType={props.initialType}
          editTx={props.editTx}
          categories={props.categories}
          todayIso={props.todayIso}
          onSuccess={props.onSuccess}
        />
      )}
    </BottomSheet>
  );
}
