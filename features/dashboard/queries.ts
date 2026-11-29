import { createClient } from "@/lib/supabase/server";
import { getActiveCategories, getTransactions } from "@/features/transactions/queries";
import { getDueReminders } from "@/features/recurring/queries";
import { getSavingsGoals } from "@/features/savings/queries";
import { getCurrentPeriodWIB } from "@/lib/formatters";

export async function getDashboardData(familyId: string) {
  const period = getCurrentPeriodWIB();
  const start = `${period.year}-${String(period.month).padStart(2, "0")}-01`;
  const end = `${period.year}-${String(period.month).padStart(2, "0")}-${String(period.daysInMonth).padStart(2, "0")}`;

  const supabase = await createClient();
  const [recentTransactions, dueReminders, goals, { data: cashflowRows }, categories] =
    await Promise.all([
      getTransactions(familyId, { limit: 5 }),
      getDueReminders(familyId, period.today),
      getSavingsGoals(familyId),
      supabase
        .rpc("get_dashboard_cashflow", {
          p_family_id: familyId,
          p_start: start,
          p_end: end,
        })
        .maybeSingle<{ cash_in: number; cash_out: number }>(),
      getActiveCategories(familyId),
    ]);

  const cashIn = Number(cashflowRows?.cash_in ?? 0);
  const cashOut = Number(cashflowRows?.cash_out ?? 0);

  const totalSavings = goals.reduce((s, g) => s + g.current_amount, 0);

  return {
    period,
    totalSavings,
    cashIn,
    cashOut,
    netCashflow: cashIn - cashOut,
    recentTransactions,
    dueReminders,
    goals,
    categories,
  };
}
