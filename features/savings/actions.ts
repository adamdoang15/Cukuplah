"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentWorkspace } from "@/features/family/queries";
import { formatIDR } from "@/lib/formatters";
import { logError } from "@/lib/logger";
import { notifyFamilyMembers } from "@/lib/push";
import { invalidateDashboardCache, invalidateFamilyDataCaches } from "@/lib/redis";
import { savingsGoalSchema, savingsTransferSchema } from "./schemas";

export interface SavingsActionResult {
  error?: string;
  success?: string;
}

export async function createSavingsGoalAction(
  _: SavingsActionResult,
  formData: FormData,
): Promise<SavingsActionResult> {
  const iconColor = String(formData.get("iconColor") || "piggy-bank|#1C4D8D");
  const [icon, color] = iconColor.split("|");

  const parsed = savingsGoalSchema.safeParse({
    name: formData.get("name"),
    targetAmount: formData.get("targetAmount"),
    targetDate: formData.get("targetDate") || "",
    icon: icon || "piggy-bank",
    color: color || "#1C4D8D",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Input tidak valid" };

  const workspace = await getCurrentWorkspace();
  if (!workspace) return { error: "Sesi berakhir." };

  const supabase = await createClient();
  const { error } = await supabase.from("savings_goals").insert({
    family_id: workspace.family.id,
    name: parsed.data.name,
    target_amount: parsed.data.targetAmount,
    target_date: parsed.data.targetDate || null,
    icon: parsed.data.icon,
    color: parsed.data.color,
    created_by: workspace.user.id,
  });

  if (error) return { error: error.message };
  await invalidateDashboardCache(workspace.family.id);
  revalidatePath("/", "layout");
  return { success: `Target tabungan "${parsed.data.name}" berhasil dibuat!` };
}

export async function updateSavingsGoalAction(
  _: SavingsActionResult,
  formData: FormData,
): Promise<SavingsActionResult> {
  const iconColor = String(formData.get("iconColor") || "piggy-bank|#1C4D8D");
  const [icon, color] = iconColor.split("|");

  const parsed = savingsGoalSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    targetAmount: formData.get("targetAmount"),
    targetDate: formData.get("targetDate") || "",
    icon: icon || "piggy-bank",
    color: color || "#1C4D8D",
  });
  if (!parsed.success || !parsed.data.id) {
    return { error: parsed.error?.issues[0]?.message ?? "Data tidak valid" };
  }

  const workspace = await getCurrentWorkspace();
  if (!workspace) return { error: "Sesi berakhir." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("savings_goals")
    .update({
      name: parsed.data.name,
      target_amount: parsed.data.targetAmount,
      target_date: parsed.data.targetDate || null,
      icon: parsed.data.icon,
      color: parsed.data.color,
      updated_at: new Date().toISOString(),
    })
    .eq("id", parsed.data.id)
    .eq("family_id", workspace.family.id);

  if (error) return { error: error.message };
  await invalidateDashboardCache(workspace.family.id);
  revalidatePath("/", "layout");
  return { success: `Target "${parsed.data.name}" diperbarui.` };
}

export async function transferSavingsAction(
  _: SavingsActionResult,
  formData: FormData,
): Promise<SavingsActionResult> {
  const parsed = savingsTransferSchema.safeParse({
    type: formData.get("type"),
    savingsGoalId: formData.get("savingsGoalId"),
    amount: formData.get("amount"),
    transactionDate: formData.get("transactionDate"),
    note: formData.get("note"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Input tidak valid" };

  const workspace = await getCurrentWorkspace();
  if (!workspace) return { error: "Sesi berakhir." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("create_ledger_transaction", {
    p_family_id: workspace.family.id,
    p_type: parsed.data.type,
    p_amount: parsed.data.amount,
    p_category_id: null,
    p_savings_goal_id: parsed.data.savingsGoalId,
    p_transaction_date: parsed.data.transactionDate,
    p_note: parsed.data.note || null,
  });

  if (error) return { error: error.message };
  await invalidateFamilyDataCaches(workspace.family.id);
  revalidatePath("/", "layout");

  const actionVerb =
    parsed.data.type === "SAVINGS_DEPOSIT"
      ? "Setor tabungan"
      : parsed.data.type === "SAVINGS_WITHDRAW"
        ? "Tarik tabungan"
        : "Pakai tabungan";
  notifyFamilyMembers({
    familyId: workspace.family.id,
    actorUserId: workspace.user.id,
    title: `${workspace.profile.full_name} • ${actionVerb}`,
    body: `${formatIDR(parsed.data.amount)}${parsed.data.note ? ` • ${parsed.data.note}` : ""}`,
    url: "/savings",
  });

  const label =
    parsed.data.type === "SAVINGS_DEPOSIT"
      ? "Setoran tabungan berhasil dicatat!"
      : parsed.data.type === "SAVINGS_WITHDRAW"
        ? "Penarikan ke Saldo Utama berhasil."
        : "Pemakaian dana tabungan tercatat.";
  return { success: label };
}

export async function deleteSavingsGoalAction(goalId: string): Promise<SavingsActionResult> {
  if (!z.string().uuid().safeParse(goalId).success) {
    return { error: "ID target tabungan tidak valid." };
  }

  const workspace = await getCurrentWorkspace();
  if (!workspace) return { error: "Sesi berakhir." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_savings_goal", { p_goal_id: goalId });
  if (error) {
    logError("savings.delete_failed", { familyId: workspace.family.id, message: error.message });
    return { error: error.message };
  }

  await invalidateFamilyDataCaches(workspace.family.id);
  revalidatePath("/", "layout");
  return { success: "Target tabungan dihapus." };
}
