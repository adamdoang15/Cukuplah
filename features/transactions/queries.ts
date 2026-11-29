import { createClient } from "@/lib/supabase/server";
import { redisGet, redisSet } from "@/lib/redis";
import type { CategoryRow, TransactionType } from "@/types/database.types";

export interface TransactionWithRelations {
  id: string;
  family_id: string;
  type: TransactionType;
  amount: number;
  category_id: string | null;
  savings_goal_id: string | null;
  transaction_date: string;
  note: string | null;
  created_by: string;
  category: { name: string; icon: string; color: string } | null;
  savings_goal: { name: string } | null;
  author: { full_name: string } | null;
}

export interface TransactionFilters {
  month?: number;
  year?: number;
  type?: string;
  categoryId?: string;
  createdBy?: string;
  search?: string;
  limit?: number;
}

export async function getActiveCategories(familyId: string): Promise<CategoryRow[]> {
  const cacheKey = `categories:${familyId}`;
  const cached = await redisGet<CategoryRow[]>(cacheKey);
  if (cached) return cached;

  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("*")
    .eq("family_id", familyId)
    .eq("is_archived", false)
    .order("name", { ascending: true });
  const rows = data ?? [];
  await redisSet(cacheKey, rows, 3600);
  return rows;
}

export async function getTransactions(
  familyId: string,
  filters: TransactionFilters = {},
): Promise<TransactionWithRelations[]> {
  const supabase = await createClient();
  let query = supabase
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
    .order("transaction_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (filters.year && filters.month) {
    const start = `${filters.year}-${String(filters.month).padStart(2, "0")}-01`;
    const endDay = new Date(filters.year, filters.month, 0).getDate();
    const end = `${filters.year}-${String(filters.month).padStart(2, "0")}-${String(endDay).padStart(2, "0")}`;
    query = query.gte("transaction_date", start).lte("transaction_date", end);
  }

  if (filters.type === "CASH_IN" || filters.type === "CASH_OUT") {
    query = query.eq("type", filters.type);
  } else if (filters.type === "SAVINGS") {
    query = query.in("type", ["SAVINGS_DEPOSIT", "SAVINGS_WITHDRAW", "SAVINGS_EXPENSE"]);
  }

  if (filters.categoryId && filters.categoryId !== "ALL") {
    query = query.eq("category_id", filters.categoryId);
  }

  if (filters.createdBy && filters.createdBy !== "ALL") {
    query = query.eq("created_by", filters.createdBy);
  }

  if (filters.search?.trim()) {
    const q = filters.search.trim().replace(/[%_]/g, "\\$&");
    query = query.ilike("note", `%${q}%`);
  }

  if (filters.limit) {
    query = query.limit(filters.limit);
  }

  const { data } = await query;
  return (data ?? []).map((row) => ({
    ...row,
    category: Array.isArray(row.category) ? (row.category[0] ?? null) : row.category,
    savings_goal: Array.isArray(row.savings_goal) ? (row.savings_goal[0] ?? null) : row.savings_goal,
    author: Array.isArray(row.author) ? (row.author[0] ?? null) : row.author,
  }));
}
