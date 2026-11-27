import { createClient } from "@/lib/supabase/server";
import type { CategoryRow } from "@/types/database.types";

export interface BudgetWithSpent {
  id: string;
  categoryId: string;
  limitAmount: number;
  spent: number;
  category: CategoryRow;
}

export async function getMonthlyBudgets(
  familyId: string,
  year: number,
  month: number,
): Promise<{ budgets: BudgetWithSpent[]; expenseCategories: CategoryRow[] }> {
  const supabase = await createClient();
  const start = `${year}-${String(month).padStart(2, "0")}-01`;
  const endDay = new Date(year, month, 0).getDate();
  const end = `${year}-${String(month).padStart(2, "0")}-${String(endDay).padStart(2, "0")}`;

  const [{ data: categories }, { data: budgetRows }, { data: txRows }] = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .eq("family_id", familyId)
      .eq("type", "EXPENSE")
      .eq("is_archived", false)
      .order("name", { ascending: true }),
    supabase
      .from("budgets")
      .select("*")
      .eq("family_id", familyId)
      .eq("year", year)
      .eq("month", month),
    supabase
      .from("transactions")
      .select("category_id, amount")
      .eq("family_id", familyId)
      .eq("type", "CASH_OUT")
      .gte("transaction_date", start)
      .lte("transaction_date", end),
  ]);

  const spentMap = new Map<string, number>();
  for (const tx of txRows ?? []) {
    if (tx.category_id) {
      spentMap.set(tx.category_id, (spentMap.get(tx.category_id) ?? 0) + tx.amount);
    }
  }

  const catMap = new Map((categories ?? []).map((c) => [c.id, c]));
  const budgets: BudgetWithSpent[] = (budgetRows ?? [])
    .map((b) => {
      const cat = catMap.get(b.category_id);
      if (!cat) return null;
      return {
        id: b.id,
        categoryId: b.category_id,
        limitAmount: b.limit_amount,
        spent: spentMap.get(b.category_id) ?? 0,
        category: cat,
      };
    })
    .filter((x): x is BudgetWithSpent => x !== null);

  return { budgets, expenseCategories: categories ?? [] };
}
