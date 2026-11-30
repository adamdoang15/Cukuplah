"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getCurrentWorkspace } from "@/features/family/queries";
import { logInfo, logWarn } from "@/lib/logger";
import { invalidateFamilyWorkspaceCache, rateLimit } from "@/lib/redis";
import {
  changePasswordSchema,
  updateFamilyNameSchema,
  updateProfileSchema,
} from "./schemas";
import type { SettingsActionResult } from "./actions";

export async function updateProfileAction(
  _: SettingsActionResult,
  formData: FormData,
): Promise<SettingsActionResult> {
  const parsed = updateProfileSchema.safeParse({ fullName: formData.get("fullName") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Input tidak valid" };

  const workspace = await getCurrentWorkspace();
  if (!workspace) return { error: "Sesi berakhir." };

  const supabase = await createClient();
  const { error: profErr } = await supabase
    .from("profiles")
    .update({ full_name: parsed.data.fullName })
    .eq("id", workspace.user.id);
  if (profErr) return { error: profErr.message };

  await supabase.auth.updateUser({ data: { full_name: parsed.data.fullName } });
  await invalidateFamilyWorkspaceCache(workspace.family.id);
  revalidatePath("/", "layout");
  return { success: "Profil berhasil diperbarui." };
}

export async function changePasswordAction(
  _: SettingsActionResult,
  formData: FormData,
): Promise<SettingsActionResult> {
  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Input tidak valid" };

  const workspace = await getCurrentWorkspace();
  if (!workspace || !workspace.user.email) return { error: "Sesi berakhir." };

  const allowed = await rateLimit(`rl:pw:${workspace.user.id}`, 5, 900);
  if (!allowed) {
    logWarn("auth.password_rate_limited", { userId: workspace.user.id });
    return { error: "Terlalu banyak percobaan ubah sandi. Coba lagi nanti." };
  }

  const supabase = await createClient();
  const { error: verifyErr } = await supabase.auth.signInWithPassword({
    email: workspace.user.email,
    password: parsed.data.currentPassword,
  });
  if (verifyErr) {
    logWarn("auth.password_verify_failed", { userId: workspace.user.id });
    return { error: "Kata sandi saat ini salah." };
  }

  const { error: updErr } = await supabase.auth.updateUser({
    password: parsed.data.newPassword,
  });
  if (updErr) return { error: updErr.message };

  logInfo("auth.password_changed", { userId: workspace.user.id });
  return { success: "Kata sandi berhasil diubah." };
}

export async function updateFamilyNameAction(
  _: SettingsActionResult,
  formData: FormData,
): Promise<SettingsActionResult> {
  const parsed = updateFamilyNameSchema.safeParse({ familyName: formData.get("familyName") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Input tidak valid" };

  const workspace = await getCurrentWorkspace();
  if (!workspace) return { error: "Sesi berakhir." };
  if (!workspace.isHead) {
    return { error: "Hanya Kepala Keluarga yang dapat mengubah nama keluarga." };
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("families")
    .update({ name: parsed.data.familyName })
    .eq("id", workspace.family.id);
  if (error) return { error: error.message };

  await invalidateFamilyWorkspaceCache(workspace.family.id);
  revalidatePath("/", "layout");
  return { success: "Nama keluarga berhasil diperbarui." };
}
