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
}: {
  params: Promise<{ id: string }>;
}) {
  const workspace = await getCurrentWorkspace();
  if (!workspace) redirect("/onboarding");

  const { id } = await params;
  const { goal, transactions } = await getSavingsGoalDetail(workspace.family.id, id);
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
          transactions.map((tx) => (
            <TransactionItem key={tx.id} tx={tx} members={workspace.members} todayIso={todayIso} />
          ))
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-xs text-slate-500">
            Belum ada mutasi pada pos tabungan ini.
          </div>
        )}
      </section>
    </div>
  );
}
