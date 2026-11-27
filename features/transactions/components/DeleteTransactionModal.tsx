"use client";

import { Trash2 } from "lucide-react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { formatIDR } from "@/lib/formatters";
import type { TransactionWithRelations } from "../queries";

interface DeleteTransactionModalProps {
  tx: TransactionWithRelations | null;
  pending: boolean;
  onClose: () => void;
  onConfirm: (txId: string) => void;
}

export function DeleteTransactionModal({
  tx,
  pending,
  onClose,
  onConfirm,
}: DeleteTransactionModalProps) {
  return (
    <BottomSheet open={Boolean(tx)} onClose={onClose}>
      {tx && (
        <div className="text-center space-y-3 py-1">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 mx-auto flex items-center justify-center">
            <Trash2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Hapus Transaksi Ini?</h3>
            <p className="text-xs text-slate-500 mt-1">
              &ldquo;{tx.note || tx.category?.name || "Transaksi"}&rdquo; sebesar{" "}
              <b>{formatIDR(tx.amount)}</b> akan dihapus dan saldo otomatis dikembalikan.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => onConfirm(tx.id)}
              className="min-h-[46px] rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold disabled:opacity-60"
            >
              {pending ? "Menghapus..." : "Ya, Hapus"}
            </button>
          </div>
        </div>
      )}
    </BottomSheet>
  );
}
