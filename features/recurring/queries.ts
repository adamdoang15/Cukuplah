import { createClient } from "@/lib/supabase/server";
import type { RecurringFrequency, RecurringMode, TransactionType } from "@/types/database.types";

export interface RecurringWithRelations {
  id: string;
  family_id: string;
  title: string;
  type: TransactionType;
  amount: number;
  category_id: string | null;
  savings_goal_id: string | null;
  frequency: RecurringFrequency;
  execution_mode: RecurringMode;
  next_run_date: string;
  last_run_date: string | null;
  is_active: boolean;
  category: { name: string; icon: string; color: string } | null;
  savings_goal: { name: string } | null;
}

export async function getRecurringList(familyId: string): Promise<RecurringWithRelations[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("recurring_transactions")
    .select(
      `
      id, family_id, title, type, amount, category_id, savings_goal_id,
      frequency, execution_mode, next_run_date, last_run_date, is_active,
      category:categories(name, icon, color),
      savings_goal:savings_goals(name)
    `,
    )
    .eq("family_id", familyId)
    .eq("is_active", true)
    .order("next_run_date", { ascending: true });

  return (data ?? []).map((row) => ({
    ...row,
    category: Array.isArray(row.category) ? (row.category[0] ?? null) : row.category,
    savings_goal: Array.isArray(row.savings_goal) ? (row.savings_goal[0] ?? null) : row.savings_goal,
  }));
}

export async function getDueReminders(
  familyId: string,
  todayIso: string,
): Promise<RecurringWithRelations[]> {
  const list = await getRecurringList(familyId);
  return list.filter((r) => r.execution_mode === "REMINDER" && r.next_run_date <= todayIso);
}
