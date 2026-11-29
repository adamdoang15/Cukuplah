"use client";

import { Suspense, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Inbox, Plus } from "lucide-react";
import { ToastBanner } from "@/components/ui/ToastBanner";
import type { CategoryRow } from "@/types/database.types";
import type { FamilyMemberInfo } from "@/features/family/queries";
import { deleteTransactionAction } from "../actions";
import type { TransactionWithRelations } from "../queries";
import { DeleteTransactionModal } from "./DeleteTransactionModal";
import { TransactionDrawer } from "./TransactionDrawer";
import { TransactionFilterBar } from "./TransactionFilterBar";
import { TransactionItem } from "./TransactionItem";

interface TransactionsClientProps {
  transactions: TransactionWithRelations[];
  hasMore: boolean;
  currentLimit: number;
  categories: CategoryRow[];
  members: FamilyMemberInfo[];
  mainBalance: number;
  activeUserName: string;
  todayIso: string;
  currentMonth: number;
  currentYear: number;
  periodLabel: string;
}

export function TransactionsClient({
  transactions,
  hasMore,
  currentLimit,
  categories,
  members,
  mainBalance,
  activeUserName,
  todayIso,
  currentMonth,
  currentYear,
  periodLabel,
}: TransactionsClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editTx, setEditTx] = useState<TransactionWithRelations | null>(null);
  const [deleteTx, setDeleteTx] = useState<TransactionWithRelations | null>(null);
  const [toast, setToast] = useState<{ msg: string; variant: "success" | "error" } | null>(null);
  const [isPending, startTransition] = useTransition();

  function showToast(msg: string, variant: "success" | "error" = "success") {
    setToast({ msg, variant });
    setTimeout(() => setToast(null), 3200);
  }

  function handleDelete(txId: string) {
    startTransition(async () => {
      const res = await deleteTransactionAction(txId);
      setDeleteTx(null);
      if (res.error) showToast(res.error, "error");
      else if (res.success) showToast(res.success, "success");
    });
  }

  return (
    <div className="space-y-4">
      {toast && <ToastBanner message={toast.msg} variant={toast.variant} />}

      <section className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">Riwayat Transaksi</h2>
          <p className="text-xs text-slate-500">
            {transactions.length} transaksi • {periodLabel}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditTx(null);
            setDrawerOpen(true);
          }}
          className="min-h-[44px] px-3.5 rounded-xl hero-gradient text-white text-xs font-semibold shadow-sm active:scale-95 transition flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Catat
        </button>
      </section>

      <Suspense fallback={null}>
        <TransactionFilterBar
          categories={categories}
          members={members}
          currentMonth={currentMonth}
          currentYear={currentYear}
          onTransition={startTransition}
        />
      </Suspense>

      <section className={`space-y-2 transition-opacity ${isPending ? "opacity-60" : ""}`}>
        {isPending && (
          <div className="rounded-xl bg-slate-100 px-3 py-2 text-center text-[11px] font-semibold text-slate-500 animate-pulse">
            Memuat transaksi...
          </div>
        )}
        {transactions.length > 0 ? (
          <>
            {transactions.map((tx) => (
              <TransactionItem
                key={tx.id}
                tx={tx}
                members={members}
                todayIso={todayIso}
                onEdit={(item) => {
                  setEditTx(item);
                  setDrawerOpen(true);
                }}
                onDelete={(item) => setDeleteTx(item)}
              />
            ))}
            {hasMore && (
              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  startTransition(() => {
                    const params = new URLSearchParams(searchParams.toString());
                    params.set("limit", String(currentLimit + 30));
                    router.replace(`/transactions?${params.toString()}`, { scroll: false });
                  });
                }}
                className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#1C4D8D] hover:bg-slate-50 active:scale-[0.98] disabled:opacity-60 transition"
              >
                {isPending ? "Memuat..." : "Muat lebih banyak"}
              </button>
            )}
          </>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2">
            <div className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
              <Inbox className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold text-slate-700">Tidak ada transaksi cocok</p>
            <p className="text-[11px] text-slate-500">
              Coba ubah filter atau catat transaksi baru.
            </p>
          </div>
        )}
      </section>

      <TransactionDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        editTx={editTx}
        categories={categories}
        mainBalance={mainBalance}
        activeUserName={activeUserName}
        todayIso={todayIso}
        onSuccess={(msg) => showToast(msg, "success")}
      />

      <DeleteTransactionModal
        tx={deleteTx}
        pending={isPending}
        onClose={() => setDeleteTx(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
