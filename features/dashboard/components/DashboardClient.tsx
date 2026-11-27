"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ToastBanner } from "@/components/ui/ToastBanner";
import type { CategoryRow, SavingsGoalRow } from "@/types/database.types";
import type { FamilyMemberInfo } from "@/features/family/queries";
import type { TransactionWithRelations } from "@/features/transactions/queries";
import { TransactionDrawer } from "@/features/transactions/components/TransactionDrawer";
import { SavingsActionDrawer } from "@/features/savings/components/SavingsActionDrawer";
import { skipRecurringAction } from "@/features/recurring/actions";
import type { RecurringWithRelations } from "@/features/recurring/queries";
import { ConfirmReminderModal } from "@/features/recurring/components/ConfirmReminderModal";
import { DueRemindersBanner } from "./DueRemindersBanner";
import { HeroBalanceCard } from "./HeroBalanceCard";
import { QuickActionsRow } from "./QuickActionsRow";
import { RecentTransactionsCard } from "./RecentTransactionsCard";

interface DashboardClientProps {
  mainBalance: number;
  totalSavings: number;
  cashIn: number;
  cashOut: number;
  netCashflow: number;
  recentTransactions: TransactionWithRelations[];
  dueReminders: RecurringWithRelations[];
  goals: SavingsGoalRow[];
  categories: CategoryRow[];
  members: FamilyMemberInfo[];
  activeUserName: string;
  todayIso: string;
}

export function DashboardClient(props: DashboardClientProps) {
  const router = useRouter();
  const [txDrawer, setTxDrawer] = useState<{ open: boolean; type: "CASH_IN" | "CASH_OUT" }>({
    open: false,
    type: "CASH_OUT",
  });
  const [savDrawerOpen, setSavDrawerOpen] = useState(false);
  const [confirmRem, setConfirmRem] = useState<RecurringWithRelations | null>(null);
  const [toast, setToast] = useState<{ msg: string; variant: "success" | "error" } | null>(null);
  const [isPending, startTransition] = useTransition();

  function showToast(msg: string, variant: "success" | "error" = "success") {
    setToast({ msg, variant });
    setTimeout(() => setToast(null), 3200);
  }

  return (
    <div className="space-y-4">
      {toast && <ToastBanner message={toast.msg} variant={toast.variant} />}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          <HeroBalanceCard
            mainBalance={props.mainBalance}
            totalSavings={props.totalSavings}
            cashIn={props.cashIn}
            cashOut={props.cashOut}
            netCashflow={props.netCashflow}
          />

          <DueRemindersBanner
            reminders={props.dueReminders}
            skipPending={isPending}
            onConfirm={(item) => setConfirmRem(item)}
            onSkip={(id) =>
              startTransition(async () => {
                const res = await skipRecurringAction(id);
                if (res.error) showToast(res.error, "error");
                else if (res.success) showToast(res.success, "success");
              })
            }
          />

          <QuickActionsRow
            onCashIn={() => setTxDrawer({ open: true, type: "CASH_IN" })}
            onCashOut={() => setTxDrawer({ open: true, type: "CASH_OUT" })}
            onSavingsDeposit={() => {
              if (props.goals.length === 0) router.push("/savings");
              else setSavDrawerOpen(true);
            }}
          />
        </div>

        <div className="lg:col-span-5">
          <RecentTransactionsCard
            transactions={props.recentTransactions}
            members={props.members}
            todayIso={props.todayIso}
          />
        </div>
      </div>

      <TransactionDrawer
        open={txDrawer.open}
        onClose={() => setTxDrawer((p) => ({ ...p, open: false }))}
        initialType={txDrawer.type}
        categories={props.categories}
        mainBalance={props.mainBalance}
        activeUserName={props.activeUserName}
        todayIso={props.todayIso}
        onSuccess={(m) => showToast(m, "success")}
      />

      <SavingsActionDrawer
        open={savDrawerOpen}
        onClose={() => setSavDrawerOpen(false)}
        actionType="SAVINGS_DEPOSIT"
        initialGoalId={props.goals[0]?.id ?? ""}
        goals={props.goals}
        mainBalance={props.mainBalance}
        todayIso={props.todayIso}
        onSuccess={(m) => showToast(m, "success")}
      />

      <ConfirmReminderModal
        reminder={confirmRem}
        todayIso={props.todayIso}
        onClose={() => setConfirmRem(null)}
        onSuccess={(m) => showToast(m, "success")}
      />
    </div>
  );
}
