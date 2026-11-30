"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentWorkspace } from "@/features/family/queries";
import { upsertBudgetSchema } from "./schemas";

export interface BudgetActionResult {
  error?: string;
  success?: string;
}

export async function upsertBudgetAction(
  _: BudgetActionResult,
  formData: FormData,
): Promise<BudgetActionResult> {
  const parsed = upsertBudgetSchema.safeParse({
    categoryId: formData.get("categoryId"),
    month: formData.get("month"),
    year: formData.get("year"),
    limitAmount: formData.get("limitAmount"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Input tidak valid" };

  const workspace = await getCurrentWorkspace();
  if (!workspace) return { error: "Sesi berakhir." };

  const supabase = await createClient();
  const { data: ownedCat } = await supabase
    .from("categories")
    .select("id")
    .eq("id", parsed.data.categoryId)
    .eq("family_id", workspace.family.id)
    .maybeSingle();
  if (!ownedCat) return { error: "Kategori tidak valid." };

  const { error } = await supabase.from("budgets").upsert(
    {
      family_id: workspace.family.id,
      category_id: parsed.data.categoryId,
      month: parsed.data.month,
      year: parsed.data.year,
      limit_amount: parsed.data.limitAmount,
      created_by: workspace.user.id,
    },
    { onConflict: "family_id,category_id,month,year" },
  );

  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  return { success: "Batas belanja berhasil disimpan." };
}

export async function copyPreviousMonthBudgetsAction(
  month: number,
  year: number,
): Promise<BudgetActionResult> {
  const periodParsed = z
    .object({
      month: z.coerce.number().int().min(1).max(12),
      year: z.coerce.number().int().min(2024).max(2100),
    })
    .safeParse({ month, year });
  if (!periodParsed.success) return { error: "Periode anggaran tidak valid." };

  const workspace = await getCurrentWorkspace();
  if (!workspace) return { error: "Sesi berakhir." };

  const prevMonth = periodParsed.data.month === 1 ? 12 : periodParsed.data.month - 1;
  const prevYear = periodParsed.data.month === 1 ? periodParsed.data.year - 1 : periodParsed.data.year;

  const supabase = await createClient();
  const { data: prevRows, error: fetchErr } = await supabase
    .from("budgets")
    .select("category_id, limit_amount")
    .eq("family_id", workspace.family.id)
    .eq("month", prevMonth)
    .eq("year", prevYear);

  if (fetchErr) return { error: fetchErr.message };
  if (!prevRows || prevRows.length === 0) {
    return { error: "Tidak ada data anggaran pada bulan sebelumnya." };
  }

  const payload = prevRows.map((row) => ({
    family_id: workspace.family.id,
    category_id: row.category_id,
    month,
    year,
    limit_amount: row.limit_amount,
    created_by: workspace.user.id,
  }));

  const { error: upsertErr } = await supabase
    .from("budgets")
    .upsert(payload, { onConflict: "family_id,category_id,month,year", ignoreDuplicates: true });

  if (upsertErr) return { error: upsertErr.message };
  revalidatePath("/", "layout");
  return { success: `${prevRows.length} batas belanja bulan lalu berhasil disalin.` };
}
