import { createClient } from "@/lib/supabase/server";
import { getActiveCategories, getTransactions } from "@/features/transactions/queries";
import { getDueReminders } from "@/features/recurring/queries";
import { getSavingsGoals } from "@/features/savings/queries";
import { getCurrentPeriodWIB } from "@/lib/formatters";
import { redisGet, redisSet } from "@/lib/redis";

export async function getDashboardData(familyId: string) {
  const period = getCurrentPeriodWIB();
  const cacheKey = `dashboard:${familyId}`;

  type DashboardPayload = {
    period: typeof period;
    totalSavings: number;
    cashIn: number;
    cashOut: number;
    netCashflow: number;
    recentTransactions: Awaited<ReturnType<typeof getTransactions>>;
    dueReminders: Awaited<ReturnType<typeof getDueReminders>>;
    goals: Awaited<ReturnType<typeof getSavingsGoals>>;
    categories: Awaited<ReturnType<typeof getActiveCategories>>;
  };

  const cached = await redisGet<DashboardPayload>(cacheKey);
  if (cached && cached.period?.today === period.today) {
    return cached;
  }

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

  const payload: DashboardPayload = {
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

  redisSet(cacheKey, payload, 180);
  return payload;
}
