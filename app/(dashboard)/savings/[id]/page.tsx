import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCurrentWorkspace } from "@/features/family/queries";
import { getSavingsGoalDetail } from "@/features/savings/queries";
import { TransactionItem } from "@/features/transactions/components/TransactionItem";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { formatDateIndo, formatIDR, getTodayWIB } from "@/lib/formatters";

export default async function SavingsDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ limit?: string }>;
}) {
  const workspace = await getCurrentWorkspace();
  if (!workspace) redirect("/onboarding");

  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const limit = Math.min(Math.max(Number(sp.limit) || 30, 30), 300);
  const { goal, transactions, hasMore } = await getSavingsGoalDetail(workspace.family.id, id, limit);
  if (!goal) notFound();

  const todayIso = getTodayWIB();
  const pct = Math.min(100, Math.round((goal.current_amount / goal.target_amount) * 100));

  return (
    <div className="space-y-4">
      <Link
        href="/savings"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1C4D8D] min-h-[44px]"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali ke Tabungan
      </Link>

      <section className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm space-y-3">
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${goal.color}18`, color: goal.color }}
          >
            <CategoryIcon name={goal.icon} className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">{goal.name}</h2>
            <p className="text-[11px] text-slate-500">
              Target: {goal.target_date ? formatDateIndo(goal.target_date, todayIso) : "Fleksibel"} •{" "}
              {goal.status === "COMPLETED" ? "Tercapai" : "Berjalan"}
            </p>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="font-extrabold text-slate-900">{formatIDR(goal.current_amount)}</span>
            <span className="text-slate-500">
              {formatIDR(goal.target_amount)} ({pct}%)
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: goal.color }} />
          </div>
        </div>
      </section>

      <section className="space-y-2">
        <h3 className="text-xs font-bold text-slate-700">Riwayat Tabungan ({transactions.length})</h3>
        {transactions.length > 0 ? (
          <>
            {transactions.map((tx) => (
              <TransactionItem key={tx.id} tx={tx} members={workspace.members} todayIso={todayIso} />
            ))}
            {hasMore && (
              <Link
                href={`/savings/${id}?limit=${limit + 30}`}
                className="flex items-center justify-center w-full min-h-[44px] rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#1C4D8D] hover:bg-slate-50 transition"
              >
                Muat lebih banyak
              </Link>
            )}
          </>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-xs text-slate-500">
            Belum ada mutasi pada pos tabungan ini.
          </div>
        )}
      </section>
    </div>
  );
}
