import Link from "next/link";
import type { FamilyMemberInfo } from "@/features/family/queries";
import type { TransactionWithRelations } from "@/features/transactions/queries";
import { TransactionItem } from "@/features/transactions/components/TransactionItem";

interface RecentTransactionsCardProps {
  transactions: TransactionWithRelations[];
  members: FamilyMemberInfo[];
  todayIso: string;
}

export function RecentTransactionsCard({
  transactions,
  members,
  todayIso,
}: RecentTransactionsCardProps) {
  return (
    <section className="space-y-2.5">
      <div className="flex items-center justify-between px-0.5">
        <h2 className="text-sm font-bold text-slate-900">5 Transaksi Terakhir</h2>
        <Link href="/transactions" className="text-xs font-semibold text-[#1C4D8D] hover:underline py-1">
          Lihat Semua
        </Link>
      </div>

      <div className="space-y-2">
        {transactions.length > 0 ? (
          transactions.map((tx) => (
            <TransactionItem key={tx.id} tx={tx} members={members} todayIso={todayIso} />
          ))
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-xs text-slate-500">
            Belum ada transaksi tercatat. Gunakan tombol cepat di atas untuk mulai mencatat.
          </div>
        )}
      </div>
    </section>
  );
}
