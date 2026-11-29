import { createClient } from "@/lib/supabase/server";
import type { SavingsGoalRow } from "@/types/database.types";
import type { TransactionWithRelations } from "@/features/transactions/queries";

export async function getSavingsGoals(familyId: string): Promise<SavingsGoalRow[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("savings_goals")
    .select("*")
    .eq("family_id", familyId)
    .neq("status", "ARCHIVED")
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function getSavingsGoalDetail(
  familyId: string,
  goalId: string,
  limit = 30,
): Promise<{ goal: SavingsGoalRow | null; transactions: TransactionWithRelations[]; hasMore: boolean }> {
  const supabase = await createClient();
  const [{ data: goal }, { data: txRows }] = await Promise.all([
    supabase
      .from("savings_goals")
      .select("*")
      .eq("family_id", familyId)
      .eq("id", goalId)
      .maybeSingle(),
    supabase
      .from("transactions")
      .select(
        `
        id, family_id, type, amount, category_id, savings_goal_id, transaction_date, note, created_by,
        category:categories(name, icon, color),
        savings_goal:savings_goals(name),
        author:profiles!transactions_created_by_fkey(full_name)
      `,
      )
      .eq("family_id", familyId)
      .eq("savings_goal_id", goalId)
      .order("transaction_date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(limit + 1),
  ]);

  const rawRows = txRows ?? [];
  const hasMore = rawRows.length > limit;
  const sliced = hasMore ? rawRows.slice(0, limit) : rawRows;

  const transactions: TransactionWithRelations[] = sliced.map((row) => ({
    ...row,
    category: Array.isArray(row.category) ? (row.category[0] ?? null) : row.category,
    savings_goal: Array.isArray(row.savings_goal) ? (row.savings_goal[0] ?? null) : row.savings_goal,
    author: Array.isArray(row.author) ? (row.author[0] ?? null) : row.author,
  }));

  return { goal: goal ?? null, transactions, hasMore };
}
