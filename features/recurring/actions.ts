"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentWorkspace } from "@/features/family/queries";
import { advanceDate } from "@/lib/calculations";
import { getTodayWIB } from "@/lib/formatters";
import { invalidateDashboardCache, invalidateFamilyDataCaches } from "@/lib/redis";
import { confirmRecurringSchema, createRecurringSchema } from "./schemas";

export interface RecurringActionResult {
  error?: string;
  success?: string;
}

export async function createRecurringAction(
  _: RecurringActionResult,
  formData: FormData,
): Promise<RecurringActionResult> {
  const parsed = createRecurringSchema.safeParse({
    title: formData.get("title"),
    type: formData.get("type"),
    amount: formData.get("amount"),
    categoryId: formData.get("categoryId") || "",
    savingsGoalId: formData.get("savingsGoalId") || "",
    frequency: formData.get("frequency"),
    executionMode: formData.get("executionMode"),
    nextRunDate: formData.get("nextRunDate"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Input tidak valid" };

  if (parsed.data.type === "SAVINGS_DEPOSIT" && !parsed.data.savingsGoalId) {
    return { error: "Pilih target tabungan tujuan untuk setoran rutin." };
  }

  const workspace = await getCurrentWorkspace();
  if (!workspace) return { error: "Sesi berakhir." };

  const dayOfMonth = Number(parsed.data.nextRunDate.split("-")[2]) || 1;
  const supabase = await createClient();

  if (parsed.data.type === "SAVINGS_DEPOSIT" && parsed.data.savingsGoalId) {
    const { data: ownedGoal } = await supabase
      .from("savings_goals")
      .select("id")
      .eq("id", parsed.data.savingsGoalId)
      .eq("family_id", workspace.family.id)
      .maybeSingle();
    if (!ownedGoal) return { error: "Target tabungan tidak valid." };
  } else if (parsed.data.categoryId) {
    const { data: ownedCat } = await supabase
      .from("categories")
      .select("id")
      .eq("id", parsed.data.categoryId)
      .eq("family_id", workspace.family.id)
      .maybeSingle();
    if (!ownedCat) return { error: "Kategori tidak valid." };
  }

  const { error } = await supabase.from("recurring_transactions").insert({
    family_id: workspace.family.id,
    title: parsed.data.title,
    type: parsed.data.type,
    amount: parsed.data.amount,
    category_id: parsed.data.type === "SAVINGS_DEPOSIT" ? null : parsed.data.categoryId || null,
    savings_goal_id: parsed.data.type === "SAVINGS_DEPOSIT" ? parsed.data.savingsGoalId : null,
    frequency: parsed.data.frequency,
    execution_mode: parsed.data.executionMode,
    day_of_month: dayOfMonth,
    next_run_date: parsed.data.nextRunDate,
    created_by: workspace.user.id,
  });

  if (error) return { error: error.message };
  await invalidateDashboardCache(workspace.family.id);
  revalidatePath("/", "layout");
  return { success: `Jadwal "${parsed.data.title}" berhasil ditambahkan.` };
}

export async function confirmRecurringAction(
  _: RecurringActionResult,
  formData: FormData,
): Promise<RecurringActionResult> {
  const parsed = confirmRecurringSchema.safeParse({
    recurringId: formData.get("recurringId"),
    actualAmount: formData.get("actualAmount"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Nominal tidak valid" };

  const workspace = await getCurrentWorkspace();
  if (!workspace) return { error: "Sesi berakhir." };

  const supabase = await createClient();
  const { data: rec } = await supabase
    .from("recurring_transactions")
    .select("*")
    .eq("id", parsed.data.recurringId)
    .eq("family_id", workspace.family.id)
    .single();

  if (!rec) return { error: "Jadwal rutin tidak ditemukan." };

  const todayIso = getTodayWIB();
  const { error: rpcErr } = await supabase.rpc("create_ledger_transaction", {
    p_family_id: workspace.family.id,
    p_type: rec.type,
    p_amount: parsed.data.actualAmount,
    p_category_id: rec.category_id,
    p_savings_goal_id: rec.savings_goal_id,
    p_transaction_date: todayIso,
    p_note: `${rec.title} (Rutin)`,
    p_recurring_id: rec.id,
  });

  if (rpcErr) return { error: rpcErr.message };

  const nextDate = advanceDate(rec.next_run_date, rec.frequency);
  await supabase
    .from("recurring_transactions")
    .update({ next_run_date: nextDate, last_run_date: todayIso })
    .eq("id", rec.id)
    .eq("family_id", workspace.family.id);

  await invalidateFamilyDataCaches(workspace.family.id);
  revalidatePath("/", "layout");
  return { success: `${rec.title} berhasil dicatat!` };
}

export async function skipRecurringAction(recurringId: string): Promise<RecurringActionResult> {
  if (!z.string().uuid().safeParse(recurringId).success) {
    return { error: "ID jadwal tidak valid." };
  }

  const workspace = await getCurrentWorkspace();
  if (!workspace) return { error: "Sesi berakhir." };

  const supabase = await createClient();
  const { data: rec } = await supabase
    .from("recurring_transactions")
    .select("id, title, next_run_date, frequency")
    .eq("id", recurringId)
    .eq("family_id", workspace.family.id)
    .single();

  if (!rec) return { error: "Jadwal tidak ditemukan." };

  const nextDate = advanceDate(rec.next_run_date, rec.frequency);
  const { error } = await supabase
    .from("recurring_transactions")
    .update({ next_run_date: nextDate })
    .eq("id", rec.id)
    .eq("family_id", workspace.family.id);

  if (error) return { error: error.message };
  await invalidateDashboardCache(workspace.family.id);
  revalidatePath("/", "layout");
  return { success: `Jadwal "${rec.title}" dilewati ke periode berikutnya.` };
}

export async function deleteRecurringAction(recurringId: string): Promise<RecurringActionResult> {
  if (!z.string().uuid().safeParse(recurringId).success) {
    return { error: "ID jadwal tidak valid." };
  }

  const workspace = await getCurrentWorkspace();
  if (!workspace) return { error: "Sesi berakhir." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("recurring_transactions")
    .update({ is_active: false })
    .eq("id", recurringId)
    .eq("family_id", workspace.family.id);

  if (error) return { error: error.message };
  await invalidateDashboardCache(workspace.family.id);
  revalidatePath("/", "layout");
  return { success: "Jadwal rutin dihapus." };
}
