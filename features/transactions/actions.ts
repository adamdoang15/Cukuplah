"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentWorkspace } from "@/features/family/queries";
import { formatIDR } from "@/lib/formatters";
import { logError, logWarn } from "@/lib/logger";
import { notifyFamilyMembers } from "@/lib/push";
import { invalidateFamilyDataCaches, rateLimit } from "@/lib/redis";
import { transactionSchema } from "./schemas";

export interface TxActionResult {
  error?: string;
  success?: string;
}

export async function createTransactionAction(
  _: TxActionResult,
  formData: FormData,
): Promise<TxActionResult> {
  const parsed = transactionSchema.safeParse({
    type: formData.get("type"),
    amount: formData.get("amount"),
    categoryId: formData.get("categoryId"),
    transactionDate: formData.get("transactionDate"),
    note: formData.get("note"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Input tidak valid" };

  const workspace = await getCurrentWorkspace();
  if (!workspace) return { error: "Sesi atau workspace tidak ditemukan." };

  const allowed = await rateLimit(`rl:tx:${workspace.user.id}`, 30, 60);
  if (!allowed) {
    logWarn("tx.rate_limited", { userId: workspace.user.id });
    return { error: "Terlalu banyak transaksi dicatat berurutan. Tunggu sebentar." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("create_ledger_transaction", {
    p_family_id: workspace.family.id,
    p_type: parsed.data.type,
    p_amount: parsed.data.amount,
    p_category_id: parsed.data.categoryId,
    p_savings_goal_id: null,
    p_transaction_date: parsed.data.transactionDate,
    p_note: parsed.data.note || null,
  });

  if (error) {
    logError("tx.create_failed", { familyId: workspace.family.id, message: error.message });
    return { error: error.message };
  }

  await invalidateFamilyDataCaches(workspace.family.id);
  revalidatePath("/", "layout");
  notifyFamilyMembers({
    familyId: workspace.family.id,
    actorUserId: workspace.user.id,
    title: `${workspace.profile.full_name} mencatat ${parsed.data.type === "CASH_IN" ? "Pemasukan" : "Pengeluaran"}`,
    body: `${formatIDR(parsed.data.amount)}${parsed.data.note ? ` • ${parsed.data.note}` : ""}`,
    url: "/transactions",
  });
  return {
    success: `${parsed.data.type === "CASH_IN" ? "Pemasukan" : "Pengeluaran"} berhasil dicatat.`,
  };
}

export async function updateTransactionAction(
  _: TxActionResult,
  formData: FormData,
): Promise<TxActionResult> {
  const parsed = transactionSchema.safeParse({
    id: formData.get("id"),
    type: formData.get("type"),
    amount: formData.get("amount"),
    categoryId: formData.get("categoryId"),
    transactionDate: formData.get("transactionDate"),
    note: formData.get("note"),
  });
  if (!parsed.success || !parsed.data.id) {
    return { error: parsed.error?.issues[0]?.message ?? "Data transaksi tidak valid" };
  }

  const workspace = await getCurrentWorkspace();
  if (!workspace) return { error: "Sesi berakhir." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("update_ledger_transaction", {
    p_tx_id: parsed.data.id,
    p_type: parsed.data.type,
    p_amount: parsed.data.amount,
    p_category_id: parsed.data.categoryId,
    p_savings_goal_id: null,
    p_transaction_date: parsed.data.transactionDate,
    p_note: parsed.data.note || null,
  });

  if (error) {
    logError("tx.update_failed", { familyId: workspace.family.id, message: error.message });
    return { error: error.message };
  }

  await invalidateFamilyDataCaches(workspace.family.id);
  revalidatePath("/", "layout");
  notifyFamilyMembers({
    familyId: workspace.family.id,
    actorUserId: workspace.user.id,
    title: `${workspace.profile.full_name} mengubah transaksi`,
    body: `${parsed.data.type === "CASH_IN" ? "Pemasukan" : "Pengeluaran"} ${formatIDR(parsed.data.amount)}${parsed.data.note ? ` • ${parsed.data.note}` : ""}`,
    url: "/transactions",
  });
  return { success: "Transaksi berhasil diperbarui." };
}

export async function deleteTransactionAction(txId: string): Promise<TxActionResult> {
  if (!z.string().uuid().safeParse(txId).success) {
    return { error: "ID transaksi tidak valid." };
  }

  const workspace = await getCurrentWorkspace();
  if (!workspace) return { error: "Sesi berakhir." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_ledger_transaction", { p_tx_id: txId });
  if (error) {
    logError("tx.delete_failed", { familyId: workspace.family.id, message: error.message });
    return { error: error.message };
  }

  await invalidateFamilyDataCaches(workspace.family.id);
  revalidatePath("/", "layout");
  return { success: "Transaksi dihapus & saldo otomatis dihitung ulang." };
}
