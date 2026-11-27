import { redirect } from "next/navigation";
import { getCurrentWorkspace } from "@/features/family/queries";
import { getMonthlyBudgets } from "@/features/budgets/queries";
import { getActiveCategories } from "@/features/transactions/queries";
import { getSavingsGoals } from "@/features/savings/queries";
import { getRecurringList } from "@/features/recurring/queries";
import { BudgetsPageClient } from "@/features/budgets/components/BudgetsPageClient";
import { getCurrentPeriodWIB } from "@/lib/formatters";

export default async function BudgetsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const workspace = await getCurrentWorkspace();
  if (!workspace) redirect("/onboarding");

  const sp = await searchParams;
  const activeSubTab = sp.tab === "recurring" ? "recurring" : "monthly";
  const period = getCurrentPeriodWIB();

  const [{ budgets, expenseCategories }, allCategories, goals, recurringItems] = await Promise.all([
    getMonthlyBudgets(workspace.family.id, period.year, period.month),
    getActiveCategories(workspace.family.id),
    getSavingsGoals(workspace.family.id),
    getRecurringList(workspace.family.id),
  ]);

  return (
    <BudgetsPageClient
      activeSubTab={activeSubTab}
      budgets={budgets}
      expenseCategories={expenseCategories}
      allCategories={allCategories}
      goals={goals}
      recurringItems={recurringItems}
      month={period.month}
      year={period.year}
      remainingDays={period.remainingDays}
      todayIso={period.today}
    />
  );
}
