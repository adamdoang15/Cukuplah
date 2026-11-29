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

const RECURRING_SELECT = `
  id, family_id, title, type, amount, category_id, savings_goal_id,
  frequency, execution_mode, next_run_date, last_run_date, is_active,
  category:categories(name, icon, color),
  savings_goal:savings_goals(name)
`;

function mapRecurringRows(rows: Record<string, unknown>[] | null): RecurringWithRelations[] {
  return (rows ?? []).map((row) => ({
    ...(row as unknown as Omit<RecurringWithRelations, "category" | "savings_goal">),
    category: Array.isArray(row.category)
      ? ((row.category[0] as RecurringWithRelations["category"]) ?? null)
      : (row.category as RecurringWithRelations["category"]),
    savings_goal: Array.isArray(row.savings_goal)
      ? ((row.savings_goal[0] as RecurringWithRelations["savings_goal"]) ?? null)
      : (row.savings_goal as RecurringWithRelations["savings_goal"]),
  }));
}

export async function getRecurringList(familyId: string): Promise<RecurringWithRelations[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("recurring_transactions")
    .select(RECURRING_SELECT)
    .eq("family_id", familyId)
    .eq("is_active", true)
    .order("next_run_date", { ascending: true });

  return mapRecurringRows(data as Record<string, unknown>[] | null);
}

export async function getDueReminders(
  familyId: string,
  todayIso: string,
): Promise<RecurringWithRelations[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("recurring_transactions")
    .select(RECURRING_SELECT)
    .eq("family_id", familyId)
    .eq("is_active", true)
    .eq("execution_mode", "REMINDER")
    .lte("next_run_date", todayIso)
    .order("next_run_date", { ascending: true });

  return mapRecurringRows(data as Record<string, unknown>[] | null);
}
