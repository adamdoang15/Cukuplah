"use client";

import { useState, useTransition } from "react";
import { ToastBanner } from "@/components/ui/ToastBanner";
import type { CategoryRow, SavingsGoalRow } from "@/types/database.types";
import { copyPreviousMonthBudgetsAction } from "@/features/budgets/actions";
import type { BudgetWithSpent } from "@/features/budgets/queries";
import { BudgetSummaryCard } from "@/features/budgets/components/BudgetSummaryCard";
import { BudgetCategoryCard } from "@/features/budgets/components/BudgetCategoryCard";
import { BudgetModal } from "@/features/budgets/components/BudgetModal";
import { deleteRecurringAction, skipRecurringAction } from "@/features/recurring/actions";
import type { RecurringWithRelations } from "@/features/recurring/queries";
import { RecurringList } from "@/features/recurring/components/RecurringList";
import { NewRecurringModal } from "@/features/recurring/components/NewRecurringModal";
import { ConfirmReminderModal } from "@/features/recurring/components/ConfirmReminderModal";

interface BudgetsPageClientProps {
  activeSubTab: "monthly" | "recurring";
  budgets: BudgetWithSpent[];
  expenseCategories: CategoryRow[];
  allCategories: CategoryRow[];
  goals: SavingsGoalRow[];
  recurringItems: RecurringWithRelations[];
  month: number;
  year: number;
  remainingDays: number;
  todayIso: string;
}

export function BudgetsPageClient({
  activeSubTab,
  budgets,
  expenseCategories,
  allCategories,
  goals,
  recurringItems,
  month,
  year,
  remainingDays,
  todayIso,
}: BudgetsPageClientProps) {
  const [tab, setTab] = useState<"monthly" | "recurring">(activeSubTab);
  const [budgetModal, setBudgetModal] = useState<{ open: boolean; catId?: string }>({ open: false });
  const [newRecOpen, setNewRecOpen] = useState(false);
  const [confirmRec, setConfirmRec] = useState<RecurringWithRelations | null>(null);
  const [toast, setToast] = useState<{ msg: string; variant: "success" | "error" } | null>(null);
  const [isPending, startTransition] = useTransition();

  function switchTab(next: "monthly" | "recurring") {
    setTab(next);
    window.history.replaceState(null, "", `/budgets?tab=${next}`);
  }

  function showToast(msg: string, variant: "success" | "error" = "success") {
    setToast({ msg, variant });
    setTimeout(() => setToast(null), 3200);
  }

  const totalBudget = budgets.reduce((s, b) => s + b.limitAmount, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);

  return (
    <div className="space-y-4">
      {toast && <ToastBanner message={toast.msg} variant={toast.variant} />}

      <div className="bg-slate-200/70 p-1 rounded-2xl grid grid-cols-2 gap-1">
        <button
          type="button"
          onClick={() => switchTab("monthly")}
          className={`min-h-[44px] rounded-xl text-xs font-bold transition active:scale-95 ${
            tab === "monthly" ? "bg-white text-[#0F2854] shadow-sm" : "text-slate-600"
          }`}
        >
          Anggaran Bulanan
        </button>
        <button
          type="button"
          onClick={() => switchTab("recurring")}
          className={`min-h-[44px] rounded-xl text-xs font-bold transition active:scale-95 ${
            tab === "recurring" ? "bg-white text-[#0F2854] shadow-sm" : "text-slate-600"
          }`}
        >
          Transaksi Rutin
        </button>
      </div>

      {tab === "monthly" ? (
        <>
          <BudgetSummaryCard
            totalBudget={totalBudget}
            totalSpent={totalSpent}
            copyPending={isPending}
            onCopyLastMonth={() =>
              startTransition(async () => {
                const res = await copyPreviousMonthBudgetsAction(month, year);
                if (res.error) showToast(res.error, "error");
                else if (res.success) showToast(res.success, "success");
              })
            }
            onOpenModal={() => setBudgetModal({ open: true })}
          />
          <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {budgets.length > 0 ? (
              budgets.map((b) => (
                <BudgetCategoryCard
                  key={b.id}
                  budget={b}
                  remainingDays={remainingDays}
                  onEdit={(catId) => setBudgetModal({ open: true, catId })}
                />
              ))
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-xs text-slate-500">
                Belum ada batas belanja bulan ini. Klik &ldquo;Atur Batas&rdquo; atau &ldquo;Salin Bulan Lalu&rdquo;.
              </div>
            )}
          </section>
        </>
      ) : (
        <RecurringList
          items={recurringItems}
          todayIso={todayIso}
          skipPending={isPending}
          onNew={() => setNewRecOpen(true)}
          onConfirm={(item) => setConfirmRec(item)}
          onSkip={(id) =>
            startTransition(async () => {
              const res = await skipRecurringAction(id);
              if (res.error) showToast(res.error, "error");
              else if (res.success) showToast(res.success, "success");
            })
          }
          onDelete={(id) =>
            startTransition(async () => {
              const res = await deleteRecurringAction(id);
              if (res.error) showToast(res.error, "error");
              else if (res.success) showToast(res.success, "success");
            })
          }
        />
      )}

      <BudgetModal
        open={budgetModal.open}
        onClose={() => setBudgetModal({ open: false })}
        presetCatId={budgetModal.catId}
        categories={expenseCategories}
        existingBudgets={budgets}
        month={month}
        year={year}
        onSuccess={(m) => showToast(m, "success")}
      />
      <NewRecurringModal
        open={newRecOpen}
        onClose={() => setNewRecOpen(false)}
        categories={allCategories}
        goals={goals}
        todayIso={todayIso}
        onSuccess={(m) => showToast(m, "success")}
      />
      <ConfirmReminderModal
        reminder={confirmRec}
        todayIso={todayIso}
        onClose={() => setConfirmRec(null)}
        onSuccess={(m) => showToast(m, "success")}
      />
    </div>
  );
}
