import { createClient } from "@/lib/supabase/server";
import { getTransactions } from "@/features/transactions/queries";
import { getDueReminders } from "@/features/recurring/queries";
import { getSavingsGoals } from "@/features/savings/queries";
import { getCurrentPeriodWIB } from "@/lib/formatters";

export async function getDashboardData(familyId: string) {
  const period = getCurrentPeriodWIB();
  const start = `${period.year}-${String(period.month).padStart(2, "0")}-01`;
  const end = `${period.year}-${String(period.month).padStart(2, "0")}-${String(period.daysInMonth).padStart(2, "0")}`;

  const supabase = await createClient();
  const [recentTransactions, dueReminders, goals, { data: monthTx }, { data: categories }] =
    await Promise.all([
      getTransactions(familyId, { limit: 5 }),
      getDueReminders(familyId, period.today),
      getSavingsGoals(familyId),
      supabase
        .from("transactions")
        .select("type, amount")
        .eq("family_id", familyId)
        .gte("transaction_date", start)
        .lte("transaction_date", end),
      supabase
        .from("categories")
        .select("*")
        .eq("family_id", familyId)
        .eq("is_archived", false)
        .order("name", { ascending: true }),
    ]);

  let cashIn = 0;
  let cashOut = 0;
  for (const tx of monthTx ?? []) {
    if (tx.type === "CASH_IN") cashIn += tx.amount;
    else if (tx.type === "CASH_OUT") cashOut += tx.amount;
  }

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
    categories: categories ?? [],
  };
}
